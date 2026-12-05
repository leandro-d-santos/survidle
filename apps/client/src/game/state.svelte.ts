/**
 * Reactive game state for the UI (Svelte 5 runes). The battle itself is NOT
 * reactive (it mutates thousands of fields per second); the UI reads a HUD
 * snapshot refreshed 4x per second.
 */
import { buildSurvivor, CONTENT, normalizeAbilities, stageIdOf } from '@survidle/sim';
import type { AttachmentSlot, BattleInput, BattleResult, Chest, GearSlot, MapBonus } from '@survidle/sim';
import { BattleScene } from '../render/scene.ts';
import { openBar, pipSupported } from './pip.ts';
import {
  applyLoadout,
  applyResult,
  autoLoadout,
  bestSquad,
  equipBest,
  equipBestSquad,
  removeAll,
  linkBonus,
  openChests,
  saveLoadout,
  findCopy,
  findItem,
  holderOf,
  sellPrice,
  testItems,
  toLoadout,
  loadSave,
  newSave,
  offlineGain,
  SQUAD_MAX,
  squadMembers,
  squadPower,
  testRadio,
  trainCost,
  writeSave,
  passBaton as passBatonFn,
} from './progress.ts';
import type { CopyData, Kit, NewCopy, Reward, SaveData, ShownItem } from './progress.ts';

/** One reveal of the chest opening (doc 10: each opening has its animation). */
export interface Reveal {
  chest: Chest;
  item?: ShownItem;
  radio?: NewCopy;
}

/** Chest opening pace (doc 10): each box shakes, then shows what came out for a moment. */
const REVEAL_SHAKE_MS = 1200;
const REVEAL_HOLD_MS = 900;
/** Policial or better, and survivors from the radio, stay on screen longer */
const REVEAL_HOLD_RARE_MS = 1800;

export function revealTier(rv: Reveal): number {
  return rv.radio ? rv.radio.rarity : (rv.item?.rarity ?? 1);
}

function isRareReveal(rv: Reveal): boolean {
  return !!rv.radio || revealTier(rv) >= 4;
}

/** Removes an item uid from wherever it sits in a kit (a primary weapon is left alone). */
function unequip(kit: Kit, itemUid: string): void {
  if (kit.secondary === itemUid) {
    delete kit.secondary;
    kit.secondaryAtt = [];
  }
  if (kit.melee === itemUid) {
    delete kit.melee;
    delete kit.meleeMod;
  }
  if (kit.meleeMod === itemUid) delete kit.meleeMod;
  if (kit.throwable === itemUid) delete kit.throwable;
  kit.primaryAtt = kit.primaryAtt.filter((u) => u !== itemUid);
  kit.secondaryAtt = kit.secondaryAtt.filter((u) => u !== itemUid);
  kit.gear = kit.gear.filter((u) => u !== itemUid);
}
import { BattleRunner } from './runner.ts';
import type { Hud } from './runner.ts';
import { gameDateNow, getSpeed, setSpeed } from './clock.ts';
import type { Speed } from './clock.ts';

export type ViewMode = 'anim' | 'numbers';
export type Tab = 'battle' | 'squad' | 'inventory' | 'settings';

const HUD_MS = 250;
const SAVE_MS = 10_000;

function randomSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0]!;
}

export class GameState {
  data: SaveData = $state(newSave(Date.now()));
  hud: Hud | null = $state(null);
  mode: ViewMode = $state('anim');
  tab: Tab = $state('battle');
  barOpen = $state(false);
  lastReward: Reward | null = $state(null);
  offline: { minutes: number; gold: number } | null = $state(null);
  error: string | null = $state(null);
  /** survivors that answered a radio and were not seen yet (shown as a card) */
  arrivals: NewCopy[] = $state([]);
  /** chest opening in progress: what comes out, one at a time */
  reveals: Reveal[] = $state([]);
  revealAt = $state(0);
  /** the current box already opened (its item is showing) */
  revealShown = $state(false);
  /** the opening modal is on screen; closed with X, the opening goes on in the background */
  revealOpen = $state(false);
  private revealTimer: ReturnType<typeof setTimeout> | undefined;
  /** test speed (prototype only, not saved): see clock.ts */
  speed: Speed = $state(getSpeed());
  /** set when the squad switched on its own to the loadout linked to the map bonus */
  switched: string | null = $state(null);

  readonly scene = new BattleScene();
  readonly runner: BattleRunner;
  private closeBar: (() => void) | null = null;
  private started = false;

  constructor() {
    this.runner = new BattleRunner({
      nextInput: () => this.nextInput(),
      onEnd: (r) => this.onEnd(r),
      onBattleStart: (b) => this.scene.setBattle(b),
      onEvents: (evs, b, live) => {
        if (this.mode === 'anim' && document.visibilityState === 'visible') this.scene.handleEvents(evs, b, live);
      },
      onLongGap: (ms) => this.grantOffline(ms),
    });
  }

  get power(): number {
    return squadPower(this.data);
  }

  get barSupported(): boolean {
    return pipSupported();
  }

  start(): void {
    if (this.started) return;
    this.started = true;
    const now = Date.now();
    this.data = loadSave(now);
    this.grantOffline(now - this.data.lastSeen);
    this.runner.start();

    setInterval(() => (this.hud = this.runner.hud()), HUD_MS);
    setInterval(() => this.save(), SAVE_MS);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.save();
      else this.runner.pump();
    });
    window.addEventListener('pagehide', () => this.save());
  }

  save(): void {
    this.data.lastSeen = Date.now();
    writeSave($state.snapshot(this.data) as SaveData);
  }

  /** Test only: runs the game clock faster (fights, intermissions, chest timers). */
  setSpeed(next: Speed): void {
    setSpeed(next);
    this.speed = next;
  }

  // ----------------------------------------------------------- view modes

  setMode(mode: ViewMode): void {
    this.mode = mode;
    this.scene.setActive(mode === 'anim');
  }

  async toggleBar(): Promise<void> {
    if (this.closeBar) {
      this.closeBar();
      return;
    }
    try {
      this.closeBar = await openBar(
        () => ({ hud: this.hud, gold: this.data.gold }),
        () => {
          this.closeBar = null;
          this.barOpen = false;
        },
      );
      this.barOpen = true;
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    }
  }

  // ------------------------------------------------------------- stages

  goToStage(n: number): void {
    if (n < 1 || n > this.data.frontier) return;
    this.data.stage = n;
    this.runner.restart();
  }

  /** Apply loadout/stage changes right away (current fight is abandoned, no reward). */
  restartBattle(): void {
    this.runner.restart();
  }

  // ------------------------------------------------------------ loadout

  private copy(uid: string): CopyData {
    const c = findCopy(this.data, uid);
    if (!c) throw new Error(`no copy ${uid}`);
    return c;
  }

  /**
   * Applies a kit change only if the result is a valid loadout. An item taken
   * from another copy leaves that copy (but never its primary weapon).
   */
  private edit(uid: string, change: (kit: Kit) => void, takes: string | null = null): void {
    const c = this.copy(uid);
    const holder = takes ? holderOf(this.data, takes) : undefined;
    if (holder && holder.uid !== uid && holder.kit.primary === takes) {
      this.error = `É a arma principal de ${CONTENT.survivors[holder.survivorId]?.name}: troque a dele antes.`;
      return;
    }
    const kit = structuredClone($state.snapshot(c.kit)) as Kit;
    change(kit);
    try {
      const snap = $state.snapshot(this.data) as SaveData;
      buildSurvivor(CONTENT, { survivorId: c.survivorId, level: c.level, rarity: c.rarity, attrs: c.attrs, loadout: toLoadout(snap, kit) });
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
      return;
    }
    if (holder && holder.uid !== uid && takes) unequip(holder.kit, takes);
    c.kit = kit;
    this.error = null;
  }

  /** Drops attachments that do not fit the weapon now in that hand. */
  private fitAttachments(kit: Kit, which: 'primary' | 'secondary'): void {
    const weapon = findItem(this.data, which === 'primary' ? kit.primary : kit.secondary);
    const slots = weapon ? (CONTENT.weapons[weapon.defId]?.slots ?? []) : [];
    const key = which === 'primary' ? 'primaryAtt' : 'secondaryAtt';
    kit[key] = kit[key].filter((u) => {
      const a = findItem(this.data, u);
      const att = a ? CONTENT.attachments[a.defId] : undefined;
      return att !== undefined && slots.includes(att.slot);
    });
  }

  setWeapon(uid: string, which: 'primary' | 'secondary', itemUid: string): void {
    this.edit(
      uid,
      (kit) => {
        if (which === 'secondary' && itemUid === '') {
          delete kit.secondary;
          kit.secondaryAtt = [];
          return;
        }
        unequip(kit, itemUid);
        if (which === 'primary') kit.primary = itemUid;
        else kit.secondary = itemUid;
        this.fitAttachments(kit, which);
      },
      itemUid || null,
    );
  }

  setAttachment(uid: string, which: 'primary' | 'secondary', slot: AttachmentSlot, itemUid: string): void {
    this.edit(
      uid,
      (kit) => {
        const key = which === 'primary' ? 'primaryAtt' : 'secondaryAtt';
        if (itemUid) unequip(kit, itemUid);
        kit[key] = kit[key].filter((u) => CONTENT.attachments[findItem(this.data, u)?.defId ?? '']?.slot !== slot);
        if (itemUid) kit[key].push(itemUid);
      },
      itemUid || null,
    );
  }

  setOptional(uid: string, field: 'melee' | 'meleeMod' | 'throwable', itemUid: string): void {
    this.edit(
      uid,
      (kit) => {
        if (itemUid) {
          unequip(kit, itemUid);
          kit[field] = itemUid;
        } else {
          delete kit[field];
          if (field === 'melee') delete kit.meleeMod;
        }
      },
      itemUid || null,
    );
  }

  setAmmo(uid: string, ammoId: string): void {
    this.edit(uid, (kit) => {
      if (ammoId) kit.ammo = ammoId;
      else delete kit.ammo;
    });
  }

  setGear(uid: string, slot: GearSlot, itemUid: string): void {
    this.edit(
      uid,
      (kit) => {
        if (itemUid) unequip(kit, itemUid);
        kit.gear = kit.gear.filter((u) => CONTENT.gear[findItem(this.data, u)?.defId ?? '']?.slot !== slot);
        if (itemUid) kit.gear.push(itemUid);
      },
      itemUid || null,
    );
  }

  // ---------------------------------------------------------------- items

  toggleItemLock(itemUid: string): void {
    const it = findItem(this.data, itemUid);
    if (it) it.locked = !it.locked;
  }

  /** Sells an item to the shop. Locked or equipped items are never sold. */
  sellItem(itemUid: string): void {
    const it = findItem(this.data, itemUid);
    if (!it || it.locked || holderOf(this.data, itemUid)) return;
    this.data.gold += sellPrice(it);
    this.data.stats.sold++;
    this.data.items = this.data.items.filter((i) => i.uid !== itemUid);
  }

  /** Prototype-only shortcut: open item chests without farming. */
  callTestItems(chest: Chest): void {
    const found = testItems(this.data, chest, 10, Date.now(), Math.random);
    this.lastReward = { outcome: 'victory', stage: this.data.stage, gold: 0, xp: 0, items: found, radios: [], levelUps: [], newFrontier: false, chests: [] };
  }

  train(uid: string): void {
    const c = this.copy(uid);
    const cost = trainCost(c.level);
    if (this.data.gold < cost) return;
    this.data.gold -= cost;
    c.level++;
  }

  /** "Passar o bastão": the donor retires; returns false if it was not allowed. */
  passBaton(donorUid: string, receiverUid: string, tier: number): boolean {
    return passBatonFn(this.data, donorUid, receiverUid, tier, Date.now());
  }

  /** Equips a kit ability; with both slots taken, it replaces the one equipped first. */
  equipAbility(uid: string, abilityId: string): void {
    const c = this.copy(uid);
    const cur = normalizeAbilities(c.survivorId, c.abilities);
    if (cur.includes(abilityId)) return;
    c.abilities = normalizeAbilities(c.survivorId, [...cur.slice(1), abilityId]);
  }

  toggleLock(uid: string): void {
    const c = this.copy(uid);
    c.locked = !c.locked;
  }

  // ------------------------------------------------------------ formation

  move(pos: number, dir: -1 | 1): void {
    const j = pos + dir;
    const sq = this.data.squad;
    if (j < 0 || j >= sq.length) return;
    [sq[pos], sq[j]] = [sq[j]!, sq[pos]!];
  }

  /** Puts a copy in the squad: in the free spot, or in place of `replacePos` when full. */
  enlist(uid: string, replacePos: number | null): void {
    const sq = this.data.squad;
    if (sq.includes(uid)) return;
    if (sq.length < SQUAD_MAX) sq.push(uid);
    else if (replacePos !== null && replacePos >= 0 && replacePos < sq.length) sq[replacePos] = uid;
  }

  dismiss(uid: string): void {
    if (this.data.squad.length <= 1) return;
    this.data.squad = this.data.squad.filter((u) => u !== uid);
  }

  autoSquad(): void {
    this.data.squad = bestSquad(this.data);
  }

  equipBest(uid: string): void {
    equipBest(this.data, this.copy(uid));
  }

  equipBestSquad(): void {
    equipBestSquad(this.data);
  }

  removeAll(uid: string): void {
    removeAll(this.data, this.copy(uid));
  }

  togglePin(uid: string): void {
    const c = this.copy(uid);
    c.pinned = !c.pinned;
  }

  // ------------------------------------------------------------- chests

  /**
   * Opens `count` chests of a kind. Everything goes to the save right away;
   * the reveal then plays by itself, one by one, at real-time pace (not the
   * test speed). Opening more while a reveal plays queues them after it.
   * `summary`: no animation, straight to the list of everything that came out
   * ("Todos": test now, VIP at launch).
   */
  openChests(chest: Chest, count: number, summary = false): void {
    const got = openChests(this.data, chest, count, Math.random);
    this.save();
    const next: Reveal[] = [...got.items.map((item) => ({ chest, item })), ...got.radios.map((radio) => ({ chest, radio }))];
    if (!next.length) return;

    if (summary) {
      clearTimeout(this.revealTimer);
      this.reveals = this.revealDone || !this.reveals.length ? next : [...this.reveals, ...next];
      this.skipReveals();
      this.revealOpen = true;
      return;
    }

    const idle = this.reveals.length === 0 || this.revealDone;
    if (idle) {
      this.reveals = next;
      this.revealAt = 0;
    } else {
      this.reveals = [...this.reveals, ...next];
    }
    this.revealOpen = true;
    if (idle) this.playReveal();
  }

  /** The last reveal is on screen: nothing left to play. */
  get revealDone(): boolean {
    return this.reveals.length > 0 && this.revealShown && this.revealAt === this.reveals.length - 1;
  }

  /** X on the modal: hides it; the opening goes on in the background. */
  hideReveals(): void {
    if (this.revealDone) this.closeReveals();
    else this.revealOpen = false;
  }

  showReveals(): void {
    this.revealOpen = true;
  }

  /** Jumps to the end of the opening (everything was already received). */
  skipReveals(): void {
    clearTimeout(this.revealTimer);
    this.revealAt = this.reveals.length - 1;
    this.revealShown = true;
  }

  closeReveals(): void {
    clearTimeout(this.revealTimer);
    this.reveals = [];
    this.revealAt = 0;
    this.revealShown = false;
    this.revealOpen = false;
  }

  /** Shakes the current box, shows what came out, holds it, then goes to the next one. */
  private playReveal(): void {
    clearTimeout(this.revealTimer);
    this.revealShown = false;
    this.revealTimer = setTimeout(() => {
      this.revealShown = true;
      const rv = this.reveals[this.revealAt];
      if (this.revealAt < this.reveals.length - 1) {
        this.revealTimer = setTimeout(
          () => {
            this.revealAt++;
            this.playReveal();
          },
          rv && isRareReveal(rv) ? REVEAL_HOLD_RARE_MS : REVEAL_HOLD_MS,
        );
      } else if (!this.revealOpen) {
        // played to the end in the background: nothing to show
        this.closeReveals();
      }
    }, REVEAL_SHAKE_MS);
  }

  // ----------------------------------------------------------- loadouts

  saveLoadout(slot: number, name: string): void {
    saveLoadout(this.data, slot, name);
    this.save();
  }

  useLoadout(slot: number): void {
    if (applyLoadout(this.data, slot)) this.runner.restart();
  }

  linkBonus(bonus: MapBonus | 'none', slot: number | null): void {
    linkBonus(this.data, bonus, slot);
    this.save();
  }

  /** Prototype-only shortcut: open a radio without farming. */
  callTestRadio(chest: Chest): void {
    this.arrivals = [...this.arrivals, testRadio(this.data, chest, Date.now(), Math.random)];
  }

  resetSave(): void {
    this.data = newSave(Date.now());
    this.save();
    this.runner.restart();
  }

  // ------------------------------------------------------------ internals

  private nextInput(): BattleInput {
    // doc 13, section 6: the loadout linked to the map bonus comes in on its own (also when advancing alone)
    if (autoLoadout(this.data, this.data.stage)) {
      const slot = this.data.bonusLink?.[CONTENT.stageGen?.(stageIdOf(this.data.stage))?.bonus ?? 'none'];
      this.switched = slot !== undefined ? (this.data.loadouts?.[slot]?.name ?? null) : null;
    }
    return {
      seed: randomSeed(),
      stageId: stageIdOf(this.data.stage),
      squad: squadMembers($state.snapshot(this.data) as SaveData),
    };
  }

  private onEnd(result: BattleResult): void {
    this.lastReward = applyResult(this.data, result, Math.random, gameDateNow());
    if (this.lastReward.radios.length) this.arrivals = [...this.arrivals, ...this.lastReward.radios];
  }

  private grantOffline(ms: number): void {
    const gain = offlineGain(this.data, ms);
    if (gain.minutes < 1) return;
    this.data.gold += gain.gold;
    this.offline = gain;
  }
}

export const game = new GameState();
