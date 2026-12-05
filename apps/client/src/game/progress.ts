/**
 * Prototype progression, kept on the device (localStorage).
 * In production this moves to the server: drops, gold, XP, copies and items are
 * decided there, and the client only renders them. Kept free of UI code so it
 * can move as-is.
 */
import {
  buildSurvivor,
  CHEST_DEFS,
  CONTENT,
  itemBaseName,
  NEUTRAL_ATTRS,
  potential,
  powerScore,
  rarityDef,
  Rng,
  recommendedPower,
  rollChestItem,
  rollRadio,
  stageDef,
  stagePos,
  difficultyName,
  MAPS,
} from '@survidle/sim';
import type {
  Attrs,
  BattleResult,
  Chest,
  CopyRoll,
  GearSlot,
  ItemInstance,
  ItemKind,
  Loadout,
  MapBonus,
  Mod,
  Role,
  SquadMember,
} from '@survidle/sim';

export const SAVE_KEY = 'survidle.save.v1';
/** "Normal · Centro 3" */
export function stageLabel(global: number): string {
  const p = stagePos(global);
  return `${difficultyName(p.difficulty)} · ${MAPS[p.map - 1]!.name} ${p.stage}`;
}
export const isBossStage = (global: number): boolean => stagePos(global).stage === 10;
export const SQUAD_MAX = 5;
const OFFLINE_CAP_MIN = 8 * 60;
const OFFLINE_RATE = 0.5;

export type { ItemKind };

/** One item the player owns (doc 11: an exemplar). Rarity, level and lines never change. */
export interface ItemData {
  uid: string;
  kind: ItemKind;
  defId: string;
  rarity: number;
  level: number;
  lines: Mod[];
  /** locked items are never sold */
  locked: boolean;
  found: number;
}

/** What a copy has equipped: item uids (each item is on at most one copy). */
export interface Kit {
  primary: string;
  primaryAtt: string[];
  secondary?: string;
  secondaryAtt: string[];
  melee?: string;
  /** modification on the melee weapon (doc 11, section 8) */
  meleeMod?: string;
  throwable?: string;
  /** ammo type id (unlocked, not an item) */
  ammo?: string;
  gear: string[];
}

/** One survivor the player owns (doc 09: a "cópia"). */
export interface CopyData {
  uid: string;
  survivorId: string;
  /** 1 Civil .. 7 Mito; never changes */
  rarity: number;
  /** never change */
  attrs: Attrs;
  level: number;
  xp: number;
  kit: Kit;
  /** the 2 kit abilities it takes into battle (default: the first two of the kit) */
  abilities?: string[];
  /** locked copies are never sold or consumed (future: market, "passar o bastão") */
  locked: boolean;
  /** pinned: the automatic buttons ("Equipar melhores") never change its items (doc 10, section 3) */
  pinned?: boolean;
  /** where it came from: 'start' or a chest id */
  origin: 'start' | Chest | 'test';
  found: number;
}

export interface SaveData {
  v: 3;
  gold: number;
  frontier: number;
  stage: number;
  autoAdvance: boolean;
  roster: CopyData[];
  /** copy uids in formation order (first = front line) */
  squad: string[];
  items: ItemData[];
  /** ammo types unlocked (ammo has no rarity: doc 11, section 10) */
  ammo: string[];
  nextUid: number;
  nextItem: number;
  /** last time each chest dropped (ms), for the "at most one every N" rule */
  chestAt: Partial<Record<Chest, number>>;
  lastSeen: number;
  goldPerMin: number;
  stats: { victories: number; defeats: number; kills: number; drops: number; radios: number; bossWins: number; sold: number };
  /** "Passar o bastão" uses today (UTC day), per tier */
  baton?: { day: string; used: number[] };
  /** boss stages (global numbers) already beaten once: the 1st win has better chest odds */
  bossBeaten?: number[];
  /** chests found and not opened yet, oldest first (doc 10: opened one by one or 10 at a time) */
  bag?: StoredChest[];
  /** saved squads (doc 13, section 6): 2 free slots */
  loadouts?: (SavedLoadout | null)[];
  /** map bonus → loadout slot, switched in on its own when a stage has that bonus */
  bonusLink?: Partial<Record<MapBonus | 'none', number>>;
}

export interface StoredChest {
  chest: Chest;
  /** global stage where it dropped: the item level follows it */
  stage: number;
}

/** A whole squad: who, in what order, with which items and abilities. */
export interface SavedLoadout {
  name: string;
  squad: string[];
  kits: Record<string, Kit>;
  abilities: Record<string, string[]>;
}
export const LOADOUT_SLOTS = 2;

export interface ShownItem {
  uid: string;
  kind: ItemKind | 'ammo';
  name: string;
  rarity: number;
  level: number;
}

export interface NewCopy {
  uid: string;
  name: string;
  rarity: number;
  potential: number;
  chest: string;
}

export interface Reward {
  outcome: BattleResult['outcome'];
  stage: number;
  gold: number;
  xp: number;
  /** items and ammo types found in the chests of this victory */
  items: ShownItem[];
  /** survivors called by a radio found in a chest */
  radios: NewCopy[];
  levelUps: string[];
  newFrontier: boolean;
  /** chests that dropped, waiting in the bag */
  chests: Chest[];
}

// ------------------------------------------------------------------ items

export function findItem(data: SaveData, uid: string | undefined): ItemData | undefined {
  return uid === undefined ? undefined : data.items.find((i) => i.uid === uid);
}

function addItem(data: SaveData, kind: ItemKind, defId: string, now: number, roll: Partial<Pick<ItemData, 'rarity' | 'level' | 'lines'>> = {}): ItemData {
  const it: ItemData = {
    uid: `i${data.nextItem++}`,
    kind,
    defId,
    rarity: roll.rarity ?? 1,
    level: roll.level ?? 1,
    lines: roll.lines ?? [],
    locked: false,
    found: now,
  };
  data.items.push(it);
  return it;
}

export function itemLabel(it: Pick<ItemData, 'kind' | 'defId' | 'rarity' | 'level'>): string {
  return `${itemBaseName(CONTENT, it.kind, it.defId)} · ${rarityDef(it.rarity).itemName} nv ${it.level}`;
}

const inst = (it: ItemData): ItemInstance => ({ defId: it.defId, rarity: it.rarity, level: it.level, lines: it.lines });

/** Every item uid a kit references. */
export function kitItems(kit: Kit): string[] {
  const out = [kit.primary, ...kit.primaryAtt, ...kit.secondaryAtt, ...kit.gear];
  for (const u of [kit.secondary, kit.melee, kit.meleeMod, kit.throwable]) if (u) out.push(u);
  return out;
}

/** Who has this item equipped, if anyone. */
export function holderOf(data: SaveData, itemUid: string): CopyData | undefined {
  return data.roster.find((c) => kitItems(c.kit).includes(itemUid));
}

export function toLoadout(data: SaveData, kit: Kit): Loadout {
  const get = (uid: string): ItemData => {
    const it = findItem(data, uid);
    if (!it) throw new Error(`missing item ${uid}`);
    return it;
  };
  const p = get(kit.primary);
  const lo: Loadout = {
    primary: { ...inst(p), attachments: kit.primaryAtt.map((u) => inst(get(u))) },
    gear: kit.gear.map((u) => inst(get(u))),
  };
  if (kit.secondary) lo.secondary = { ...inst(get(kit.secondary)), attachments: kit.secondaryAtt.map((u) => inst(get(u))) };
  if (kit.melee) lo.melee = inst(get(kit.melee));
  if (kit.melee && kit.meleeMod) lo.meleeMod = inst(get(kit.meleeMod));
  if (kit.throwable) lo.throwable = inst(get(kit.throwable));
  if (kit.ammo) lo.ammo = kit.ammo;
  return lo;
}

/**
 * Shop price (economy pass, 04/12): 12 × (level + 3) × rarity multiplier².
 * A Sucata nv 1 is worth 48, a Militar nv 9 about 440; a won battle pays 300-900.
 * Tuned so selling is ~10-15% of the gold (scripts/progression.ts).
 */
export function sellPrice(it: Pick<ItemData, 'rarity' | 'level'>): number {
  const m = rarityDef(it.rarity).multBp;
  return Math.floor((12 * (it.level + 3) * m * m) / 1e8);
}

// ----------------------------------------------------------------- copies

/** Starting weapon per role: every new copy arrives carrying a Sucata one. */
const ROLE_KIT: Record<Role, { primary: string; melee?: string; ammo?: string }> = {
  tank: { primary: 'shotgun_pump', melee: 'machete', ammo: 'fmj' },
  shooter: { primary: 'rifle_ar', ammo: 'fmj' },
  medic: { primary: 'pistol_9mm', ammo: 'fmj' },
  engineer: { primary: 'smg_compact', ammo: 'fmj' },
  scout: { primary: 'crossbow' },
};

function starterKit(data: SaveData, survivorId: string, now: number): Kit {
  const role = CONTENT.survivors[survivorId]?.role ?? 'shooter';
  const r = ROLE_KIT[role];
  const kit: Kit = { primary: addItem(data, 'weapon', r.primary, now).uid, primaryAtt: [], secondaryAtt: [], gear: [] };
  if (r.melee) kit.melee = addItem(data, 'melee', r.melee, now).uid;
  if (r.ammo) kit.ammo = r.ammo;
  return kit;
}

function addCopy(data: SaveData, roll: CopyRoll, origin: CopyData['origin'], now: number, kit?: Kit): CopyData {
  const c: CopyData = {
    uid: `c${data.nextUid++}`,
    survivorId: roll.survivorId,
    rarity: roll.rarity,
    attrs: { ...roll.attrs },
    level: 1,
    xp: 0,
    kit: kit ?? starterKit(data, roll.survivorId, now),
    locked: false,
    origin,
    found: now,
  };
  data.roster.push(c);
  return c;
}

function emptySave(now: number): SaveData {
  return {
    v: 3,
    gold: 0,
    frontier: 1,
    stage: 1,
    autoAdvance: true,
    roster: [],
    squad: [],
    items: [],
    ammo: ['fmj'],
    nextUid: 1,
    nextItem: 1,
    chestAt: {},
    lastSeen: now,
    goldPerMin: 0,
    stats: { victories: 0, defeats: 0, kills: 0, drops: 0, radios: 0, bossWins: 0, sold: 0 },
  };
}

export function newSave(now: number): SaveData {
  const data = emptySave(now);
  // the starting crew: Civil at the top of the Civil range (50 everywhere, potential 50)
  for (const id of ['bruto', 'kaio', 'cida', 'tina', 'rato']) {
    const c = addCopy(data, { survivorId: id, rarity: 1, attrs: { ...NEUTRAL_ATTRS } }, 'start', now);
    if (id === 'bruto') c.kit.gear.push(addItem(data, 'gear', 'vest_kevlar', now).uid);
    data.squad.push(c.uid);
  }
  return data;
}

// -------------------------------------------------------------- migration

interface CopyV2 extends Omit<CopyData, 'kit'> {
  loadout: Loadout;
}
interface SaveV2 extends Omit<SaveData, 'v' | 'roster' | 'items' | 'ammo' | 'nextItem' | 'stats'> {
  v: 2;
  roster: CopyV2[];
  owned: string[];
  stats: Omit<SaveData['stats'], 'sold'>;
}
interface SaveV1 {
  v: 1;
  gold: number;
  frontier: number;
  stage: number;
  autoAdvance: boolean;
  squad: SquadMember[];
  xp: Record<string, number>;
  owned: string[];
  lastSeen: number;
  goldPerMin: number;
  stats: { victories: number; defeats: number; kills: number; drops: number };
}

const refId = (r: string | { defId: string }): string => (typeof r === 'string' ? r : r.defId);

/** v2 → v3: every item a copy used becomes a Sucata level-1 exemplar; unused unlocks become one each. */
function migrateV2(old: SaveV2): SaveData {
  const data: SaveData = {
    ...emptySave(old.lastSeen),
    gold: old.gold,
    frontier: old.frontier,
    stage: old.stage,
    autoAdvance: old.autoAdvance,
    squad: [...old.squad],
    nextUid: old.nextUid,
    chestAt: old.chestAt,
    goldPerMin: old.goldPerMin,
    stats: { ...old.stats, sold: 0 },
  };
  const used = new Set<string>();
  const make = (kind: ItemKind, id: string) => {
    used.add(`${kind}:${id}`);
    return addItem(data, kind, id, old.lastSeen).uid;
  };
  for (const c of old.roster) {
    const lo = c.loadout;
    const kit: Kit = {
      primary: make('weapon', lo.primary.defId),
      primaryAtt: lo.primary.attachments.map((a) => make('attachment', refId(a))),
      secondaryAtt: (lo.secondary?.attachments ?? []).map((a) => make('attachment', refId(a))),
      gear: lo.gear.map((g) => make('gear', g.defId)),
    };
    if (lo.secondary) kit.secondary = make('weapon', lo.secondary.defId);
    if (lo.melee) kit.melee = make('melee', refId(lo.melee));
    if (lo.throwable) kit.throwable = make('throwable', refId(lo.throwable));
    if (lo.ammo && CONTENT.ammo[lo.ammo]) kit.ammo = lo.ammo;
    const { loadout: _drop, ...rest } = c;
    data.roster.push({ ...rest, kit });
  }
  for (const key of old.owned) {
    const [kind, id] = key.split(':') as [ItemKind | 'ammo', string];
    if (kind === 'ammo') {
      if (CONTENT.ammo[id] && !data.ammo.includes(id)) data.ammo.push(id);
    } else if (!used.has(key) && itemExists(kind, id)) {
      addItem(data, kind, id, old.lastSeen);
    }
  }
  return data;
}

function itemExists(kind: ItemKind, id: string): boolean {
  const table = { weapon: CONTENT.weapons, attachment: CONTENT.attachments, gear: CONTENT.gear, melee: CONTENT.melee, throwable: CONTENT.throwables }[kind];
  return !!table?.[id];
}

/** v1 had one fixed survivor per character; each becomes a Civil copy with the same level, XP and loadout. */
function migrateV1(old: SaveV1): SaveData {
  const v2: SaveV2 = {
    v: 2,
    gold: old.gold,
    frontier: old.frontier,
    stage: old.stage,
    autoAdvance: old.autoAdvance,
    roster: old.squad.map((m, i) => ({
      uid: `c${i + 1}`,
      survivorId: m.survivorId,
      rarity: 1,
      attrs: { ...NEUTRAL_ATTRS },
      level: m.level,
      xp: old.xp[m.survivorId] ?? 0,
      loadout: m.loadout,
      locked: false,
      origin: 'start',
      found: old.lastSeen,
    })),
    squad: old.squad.map((_, i) => `c${i + 1}`),
    nextUid: old.squad.length + 1,
    owned: old.owned,
    chestAt: {},
    lastSeen: old.lastSeen,
    goldPerMin: old.goldPerMin,
    stats: { ...old.stats, radios: 0, bossWins: 0 },
  };
  return migrateV2(v2);
}

export function loadSave(now: number): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as SaveData | SaveV2 | SaveV1;
      if (data.v === 3) return data;
      if (data.v === 2) return migrateV2(data);
      if (data.v === 1) return migrateV1(data);
    }
  } catch {
    // corrupted save: start over
  }
  return newSave(now);
}

export function writeSave(data: SaveData): void {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

export function xpToNext(level: number): number {
  return Math.floor(50 * Math.pow(level, 1.35));
}

export function trainCost(level: number): number {
  return Math.floor(80 * Math.pow(level, 1.5));
}

// ------------------------------------------------------------ pass the baton

/**
 * "Passar o bastão" (doc 10, section 2): a copy passes part of all the XP it
 * ever earned to another one and retires (leaves the account). Paid in gold,
 * a few per day per tier. Gold per XP moved: 1 / 1 / 1.33, so the three tiers
 * cost ×1, ×2 and ×4 for the same donor (training costs ~2.3 gold per XP).
 */
export const BATON_TIERS = [
  { pct: 10, perDay: 5, goldPerXp: 1 },
  { pct: 20, perDay: 3, goldPerXp: 1 },
  { pct: 30, perDay: 2, goldPerXp: 1.33 },
] as const;

/** All the XP a copy has earned: the levels it passed plus the current bar. */
export function totalXp(c: Pick<CopyData, 'level' | 'xp'>): number {
  let t = c.xp;
  for (let l = 1; l < c.level; l++) t += xpToNext(l);
  return t;
}

const utcDay = (now: number): string => new Date(now).toISOString().slice(0, 10);

export function batonLeft(data: SaveData, tier: number, now: number): number {
  const used = data.baton && data.baton.day === utcDay(now) ? (data.baton.used[tier] ?? 0) : 0;
  return BATON_TIERS[tier]!.perDay - used;
}

export interface BatonQuote {
  xp: number;
  gold: number;
  /** why it cannot be done, or null */
  blocked: string | null;
}

export function batonQuote(data: SaveData, donorUid: string, receiverUid: string, tier: number, now: number): BatonQuote {
  const donor = findCopy(data, donorUid);
  const receiver = findCopy(data, receiverUid);
  const t = BATON_TIERS[tier];
  if (!donor || !receiver || !t) return { xp: 0, gold: 0, blocked: 'Escolha quem recebe.' };
  const xp = Math.floor((totalXp(donor) * t.pct) / 100);
  const gold = Math.ceil(xp * t.goldPerXp);
  let blocked: string | null = null;
  if (donor.uid === receiver.uid) blocked = 'Escolha outra cópia para receber.';
  else if (donor.locked) blocked = 'Cópia bloqueada: desbloqueie para aposentar.';
  else if (data.squad.length === 1 && data.squad[0] === donor.uid) blocked = 'É a única do esquadrão.';
  else if (xp <= 0) blocked = 'Ainda não tem XP para passar.';
  else if (batonLeft(data, tier, now) <= 0) blocked = 'Limite de hoje usado.';
  else if (data.gold < gold) blocked = 'Ouro insuficiente.';
  return { xp, gold, blocked };
}

/** Moves the XP, charges the gold, retires the donor (its items go back to the backpack). */
export function passBaton(data: SaveData, donorUid: string, receiverUid: string, tier: number, now: number): boolean {
  const q = batonQuote(data, donorUid, receiverUid, tier, now);
  if (q.blocked) return false;
  const receiver = findCopy(data, receiverUid)!;
  data.gold -= q.gold;
  receiver.xp += q.xp;
  while (receiver.xp >= xpToNext(receiver.level)) {
    receiver.xp -= xpToNext(receiver.level);
    receiver.level++;
  }
  data.roster = data.roster.filter((c) => c.uid !== donorUid);
  data.squad = data.squad.filter((u) => u !== donorUid);
  const day = utcDay(now);
  if (!data.baton || data.baton.day !== day) data.baton = { day, used: BATON_TIERS.map(() => 0) };
  data.baton.used[tier] = (data.baton.used[tier] ?? 0) + 1;
  return true;
}

// ----------------------------------------------------------------- copies

export function findCopy(data: SaveData, uid: string): CopyData | undefined {
  return data.roster.find((c) => c.uid === uid);
}

export function toMember(data: SaveData, c: CopyData): SquadMember {
  return { survivorId: c.survivorId, level: c.level, rarity: c.rarity, attrs: c.attrs, loadout: toLoadout(data, c.kit), abilities: c.abilities };
}

export function squadMembers(data: SaveData): SquadMember[] {
  return data.squad
    .map((uid) => findCopy(data, uid))
    .filter((c): c is CopyData => c !== undefined)
    .map((c) => toMember(data, c));
}

/** `bonus`: the map bonus to count (doc 13: "Montar melhor esquadrão" considers it). */
export function copyPower(data: SaveData, c: CopyData, bonus: MapBonus | null = null): number {
  try {
    return powerScore(buildSurvivor(CONTENT, toMember(data, c), { mapBonus: bonus }));
  } catch {
    return 0;
  }
}

export function copyPotential(c: CopyData): number {
  const def = CONTENT.survivors[c.survivorId];
  return def ? potential(def, c.attrs) : 0;
}

const FORMATION_ORDER: Role[] = ['tank', 'shooter', 'engineer', 'scout', 'medic'];

/**
 * "Montar melhor esquadrão": the best composition, not just the 5 strongest.
 * One copy per role (the one with the highest Poder); a role nobody owns is
 * filled with the strongest copy left. Tanks go up front, the medic closes the line.
 */
export function bestSquad(data: SaveData): string[] {
  const roleOf = (c: CopyData): Role => CONTENT.survivors[c.survivorId]?.role ?? 'shooter';
  const bonus = stageDef(data.stage).bonus ?? null;
  const power = new Map(data.roster.map((c) => [c.uid, copyPower(data, c, bonus)]));
  const p = (c: CopyData) => power.get(c.uid) ?? 0;
  const byPower = [...data.roster].sort((a, b) => p(b) - p(a));
  const picked: CopyData[] = [];
  for (const role of FORMATION_ORDER) {
    const best = byPower.find((c) => roleOf(c) === role && !picked.includes(c));
    if (best) picked.push(best);
  }
  for (const c of byPower) {
    if (picked.length >= SQUAD_MAX) break;
    if (!picked.includes(c)) picked.push(c);
  }
  const order = (c: CopyData) => FORMATION_ORDER.indexOf(roleOf(c));
  return picked
    .slice(0, SQUAD_MAX)
    .sort((a, b) => order(a) - order(b) || p(b) - p(a))
    .map((c) => c.uid);
}

// ----------------------------------------------------------------- chests

/** Chests that dropped in this victory (doc 10), respecting "at most one every N". */
function chestsDropped(data: SaveData, stage: number, now: number, rand: () => number): Chest[] {
  // Night halves the minimum time between chests (doc 13, section 7)
  const gapMs = (c: Chest) => (CHEST_DEFS[c].minGapS * 1000) / (stagePos(stage).night ? 2 : 1);
  // a chest time in the future (clock moved back, or the test speed was on before a reload) counts as "now"
  const ready = (c: Chest) => now - Math.min(data.chestAt[c] ?? 0, now) >= gapMs(c);
  const out: Chest[] = [];
  // common zombies always die in a won stage; the mini boss closes stages 1-9 of each map
  if (ready('backpack')) out.push('backpack');
  const boss = isBossStage(stage);
  if (!boss && ready('tactical')) out.push('tactical');
  if (boss) {
    const first = !(data.bossBeaten ?? []).includes(stage);
    // repeats only pay when the boss is "at your height": Power not far above the recommended (doc 10)
    const atHeight = squadPower(data) <= recommendedPower(stage) * 1.5;
    const repeat = (odds: number) => (atHeight ? odds : 0);
    if (ready('military') && rand() < (first ? 0.5 : repeat(0.6))) out.push('military');
    if (ready('airdrop') && rand() < (first ? 0.5 : repeat(0.1))) out.push('airdrop');
  }
  for (const c of out) data.chestAt[c] = now;
  return out;
}

function openRadio(data: SaveData, chest: Chest, rng: Rng, now: number): NewCopy {
  const c = addCopy(data, rollRadio(rng, CONTENT, chest), chest, now);
  data.stats.radios++;
  return {
    uid: c.uid,
    name: CONTENT.survivors[c.survivorId]?.name ?? c.survivorId,
    rarity: c.rarity,
    potential: copyPotential(c),
    chest: CHEST_DEFS[chest].name,
  };
}

/** One chest: a radio (new survivor) or an item / new ammo type. */
function openChest(data: SaveData, chest: Chest, stage: number, rng: Rng, now: number, out: Reward): void {
  if (rng.chance(CHEST_DEFS[chest].radioBp)) {
    out.radios.push(openRadio(data, chest, rng, now));
    return;
  }
  const d = rollChestItem(rng, chest, stage, data.ammo);
  data.stats.drops++;
  if (d.kind === 'ammo') {
    data.ammo.push(d.defId);
    out.items.push({ uid: '', kind: 'ammo', name: itemBaseName(CONTENT, 'ammo', d.defId), rarity: 1, level: 1 });
    return;
  }
  const it = addItem(data, d.kind, d.defId, now, d);
  out.items.push({ uid: it.uid, kind: it.kind, name: itemBaseName(CONTENT, it.kind, it.defId), rarity: it.rarity, level: it.level });
}

/** Prototype-only: call a survivor right away, to test copies without farming. */
export function testRadio(data: SaveData, chest: Chest, now: number, rand: () => number): NewCopy {
  return openRadio(data, chest, new Rng(Math.floor(rand() * 2 ** 32)), now);
}

/** Prototype-only: open item chests right away, to test items without farming. */
export function testItems(data: SaveData, chest: Chest, count: number, now: number, rand: () => number): ShownItem[] {
  const rng = new Rng(Math.floor(rand() * 2 ** 32));
  const out: Reward = { outcome: 'victory', stage: data.frontier, gold: 0, xp: 0, items: [], radios: [], levelUps: [], newFrontier: false, chests: [] };
  for (let i = 0; i < count; i++) {
    const d = rollChestItem(rng, chest, Math.max(1, data.frontier), data.ammo);
    if (d.kind === 'ammo') {
      data.ammo.push(d.defId);
      out.items.push({ uid: '', kind: 'ammo', name: itemBaseName(CONTENT, 'ammo', d.defId), rarity: 1, level: 1 });
    } else {
      const it = addItem(data, d.kind, d.defId, now, d);
      out.items.push({ uid: it.uid, kind: it.kind, name: itemBaseName(CONTENT, it.kind, it.defId), rarity: it.rarity, level: it.level });
    }
  }
  return out.items;
}

// ------------------------------------------------------------------- bag

export function bagCount(data: SaveData, chest: Chest): number {
  return (data.bag ?? []).filter((b) => b.chest === chest).length;
}

/** Opens up to `count` chests of one kind, oldest first. */
export function openChests(data: SaveData, chest: Chest, count: number, rand: () => number, now = Date.now()): { items: ShownItem[]; radios: NewCopy[] } {
  const out: Reward = { outcome: 'victory', stage: data.frontier, gold: 0, xp: 0, items: [], radios: [], levelUps: [], newFrontier: false, chests: [] };
  const rng = new Rng(Math.floor(rand() * 2 ** 32));
  const bag = data.bag ?? [];
  for (let n = 0; n < count; n++) {
    const i = bag.findIndex((b) => b.chest === chest);
    if (i < 0) break;
    const [b] = bag.splice(i, 1);
    openChest(data, chest, b!.stage, rng, now, out);
  }
  data.bag = bag;
  return { items: out.items, radios: out.radios };
}

// ------------------------------------------------------- equip best (free)

const GEAR_SLOTS: GearSlot[] = ['helmet', 'vest', 'pants', 'boots', 'backpack', 'gadget'];
const itemOfData = (data: SaveData, uid: string | undefined): ItemData | undefined => (uid === undefined ? undefined : data.items.find((i) => i.uid === uid));

/** Items this copy may take: not on another squad member, not a bench copy's primary, not locked on someone else. */
function freeFor(data: SaveData, c: CopyData): Set<string> {
  const taken = new Set<string>();
  for (const o of data.roster) {
    if (o === c) continue;
    if (data.squad.includes(o.uid) || o.pinned) kitItems(o.kit).forEach((u) => taken.add(u));
    else {
      taken.add(o.kit.primary);
      for (const u of kitItems(o.kit)) if (findItem(data, u)?.locked) taken.add(u);
    }
  }
  return new Set(data.items.filter((i) => !taken.has(i.uid)).map((i) => i.uid));
}

function fitAttachments(data: SaveData, kit: Kit): void {
  const slotsOf = (u?: string) => (u ? (CONTENT.weapons[itemOfData(data, u)!.defId]?.slots ?? []) : []);
  const ok = (w: string | undefined) => (u: string) => slotsOf(w).includes(CONTENT.attachments[itemOfData(data, u)!.defId]!.slot);
  kit.primaryAtt = kit.primaryAtt.filter(ok(kit.primary));
  kit.secondaryAtt = kit.secondaryAtt.filter(ok(kit.secondary));
}

/** Tries every option for one choice and keeps the one with the highest Poder. */
function pickBest(data: SaveData, c: CopyData, bonus: MapBonus | null, options: ((k: Kit) => void)[]): void {
  let best = copyPower(data, c, bonus);
  let bestKit = structuredClone(c.kit);
  const base = structuredClone(c.kit);
  for (const apply of options) {
    c.kit = structuredClone(base);
    apply(c.kit);
    fitAttachments(data, c.kit);
    const p = copyPower(data, c, bonus);
    if (p > best) {
      best = p;
      bestKit = structuredClone(c.kit);
    }
  }
  c.kit = bestKit;
}

/** "Equipar melhores" (doc 10, section 3): the best items in the backpack by Poder, slot by slot, counting the map bonus. */
export function equipBest(data: SaveData, c: CopyData): void {
  if (c.pinned) return;
  const bonus = stageDef(data.stage).bonus ?? null;
  const free = () => {
    const f = freeFor(data, c);
    const mine = new Set(kitItems(c.kit));
    return data.items.filter((i) => f.has(i.uid) && !mine.has(i.uid));
  };
  const of = (kind: ItemData['kind']) => free().filter((i) => i.kind === kind);
  const pick = (options: ((k: Kit) => void)[]) => pickBest(data, c, bonus, options);

  pick(of('weapon').map((w) => (k) => void (k.primary = w.uid)));
  pick([(k) => void delete k.secondary, ...of('weapon').map((w) => (k: Kit) => void (k.secondary = w.uid))]);
  for (const which of ['primaryAtt', 'secondaryAtt'] as const) {
    const wUid = which === 'primaryAtt' ? c.kit.primary : c.kit.secondary;
    if (!wUid) continue;
    for (const slot of CONTENT.weapons[itemOfData(data, wUid)!.defId]!.slots) {
      const cands = of('attachment').filter((a) => CONTENT.attachments[a.defId]!.slot === slot);
      const without = (k: Kit) => (k[which] = k[which].filter((u) => CONTENT.attachments[itemOfData(data, u)!.defId]!.slot !== slot));
      pick([without, ...cands.map((a) => (k: Kit) => {
        without(k);
        k[which].push(a.uid);
      })]);
    }
  }
  pick([(k) => void delete k.melee, ...of('melee').map((m) => (k: Kit) => void (k.melee = m.uid))]);
  if (c.kit.melee) {
    const mods = of('attachment').filter((a) => CONTENT.attachments[a.defId]!.slot === 'mod');
    pick([(k) => void delete k.meleeMod, ...mods.map((a) => (k: Kit) => void (k.meleeMod = a.uid))]);
  }
  pick([(k) => void delete k.throwable, ...of('throwable').map((t) => (k: Kit) => void (k.throwable = t.uid))]);
  for (const slot of GEAR_SLOTS) {
    const without = (k: Kit) => (k.gear = k.gear.filter((u) => CONTENT.gear[itemOfData(data, u)!.defId]!.slot !== slot));
    const cands = of('gear').filter((g) => CONTENT.gear[g.defId]!.slot === slot);
    pick([without, ...cands.map((g) => (k: Kit) => {
      without(k);
      k.gear.push(g.uid);
    })]);
  }
  pick(data.ammo.map((a) => (k) => void (k.ammo = a)));
}

/** "Equipar melhores itens no esquadrão": the 5, front to back. */
export function equipBestSquad(data: SaveData): void {
  for (const uid of data.squad) {
    const c = findCopy(data, uid);
    if (c) equipBest(data, c);
  }
}

/** "Remover todos": keeps only the primary weapon (a copy always holds one). */
export function removeAll(data: SaveData, c: CopyData): void {
  if (c.pinned) return;
  c.kit = { primary: c.kit.primary, primaryAtt: [], secondaryAtt: [], gear: [], ...(c.kit.ammo ? { ammo: c.kit.ammo } : {}) };
}

// ---------------------------------------------------------------- loadouts

export function saveLoadout(data: SaveData, slot: number, name: string): void {
  if (slot < 0 || slot >= LOADOUT_SLOTS) return;
  const kits: Record<string, Kit> = {};
  const abilities: Record<string, string[]> = {};
  for (const uid of data.squad) {
    const c = findCopy(data, uid);
    if (!c) continue;
    kits[uid] = structuredClone(c.kit);
    if (c.abilities) abilities[uid] = [...c.abilities];
  }
  const list = data.loadouts ?? [];
  while (list.length < LOADOUT_SLOTS) list.push(null);
  list[slot] = { name, squad: [...data.squad], kits, abilities };
  data.loadouts = list;
}

/**
 * Puts a saved squad back. Copies that left the account are skipped; an item
 * that was sold, or that a copy outside this loadout is using now, stays where
 * it is (the copy keeps what it has in that slot).
 */
export function applyLoadout(data: SaveData, slot: number): boolean {
  const lo = data.loadouts?.[slot];
  if (!lo) return false;
  const squad = lo.squad.filter((uid) => findCopy(data, uid));
  if (squad.length === 0) return false;
  const members = new Set(squad);
  const usable = (itemUid: string | undefined): itemUid is string => {
    if (!itemUid || !findItem(data, itemUid)) return false;
    const h = holderOf(data, itemUid);
    return !h || members.has(h.uid);
  };
  // free every item the loadout wants from the members first, so they can trade places
  const wanted = new Set<string>();
  for (const uid of squad) {
    const k = lo.kits[uid];
    if (!k) continue;
    for (const u of [k.primary, ...k.primaryAtt, k.secondary, ...k.secondaryAtt, k.melee, k.meleeMod, k.throwable, ...k.gear]) if (usable(u)) wanted.add(u);
  }
  for (const uid of squad) {
    const c = findCopy(data, uid)!;
    const k = lo.kits[uid];
    if (!k) continue;
    const keep = (u: string | undefined, now?: string) => (u && wanted.has(u) ? u : now);
    const kit: Kit = {
      primary: keep(k.primary) ?? c.kit.primary,
      primaryAtt: k.primaryAtt.filter((u) => wanted.has(u)),
      secondaryAtt: k.secondaryAtt.filter((u) => wanted.has(u)),
      gear: k.gear.filter((u) => wanted.has(u)),
      ...(k.ammo && data.ammo.includes(k.ammo) ? { ammo: k.ammo } : c.kit.ammo ? { ammo: c.kit.ammo } : {}),
    };
    if (keep(k.secondary)) kit.secondary = k.secondary;
    if (keep(k.melee)) kit.melee = k.melee;
    if (kit.melee && keep(k.meleeMod)) kit.meleeMod = k.meleeMod;
    if (keep(k.throwable)) kit.throwable = k.throwable;
    c.kit = kit;
    if (lo.abilities[uid]) c.abilities = [...lo.abilities[uid]!];
  }
  // a primary weapon kept from before can now sit on two copies: the one outside the loadout wins nothing
  const seen = new Set<string>();
  for (const uid of squad) {
    const c = findCopy(data, uid)!;
    if (seen.has(c.kit.primary)) {
      const spare = data.items.find((it) => it.kind === 'weapon' && !holderOf(data, it.uid) && !seen.has(it.uid));
      if (spare) c.kit.primary = spare.uid;
    }
    seen.add(c.kit.primary);
  }
  data.squad = squad.slice(0, SQUAD_MAX);
  return true;
}

export function linkBonus(data: SaveData, bonus: MapBonus | 'none', slot: number | null): void {
  const links = { ...(data.bonusLink ?? {}) };
  if (slot === null) delete links[bonus];
  else links[bonus] = slot;
  data.bonusLink = links;
}

/** Before a fight: switches to the loadout linked to the stage's map bonus, if any. */
export function autoLoadout(data: SaveData, stage: number): boolean {
  const bonus = stageDef(stage).bonus ?? 'none';
  const slot = data.bonusLink?.[bonus];
  if (slot === undefined) return false;
  const lo = data.loadouts?.[slot];
  if (!lo) return false;
  const same = lo.squad.length === data.squad.length && lo.squad.every((u, i) => data.squad[i] === u);
  if (same && lo.squad.every((u) => JSON.stringify(findCopy(data, u)?.kit) === JSON.stringify(lo.kits[u]))) return false;
  return applyLoadout(data, slot);
}

// ---------------------------------------------------------------- rewards

export function applyResult(data: SaveData, result: BattleResult, rand: () => number, now = Date.now()): Reward {
  const stage = data.stage;
  const victory = result.outcome === 'victory';
  const bossStage = isBossStage(stage);
  // variants are worth double (doc 13, section 5)
  const variants = result.variantKills ?? 0;

  let gold = victory ? 30 * stage + (result.kills + variants) * 2 : Math.floor((result.kills + variants) * 1.5);
  if (victory && bossStage) gold *= 3;

  const xpBase = (victory ? 20 + 10 * stage : 5 + 3 * stage) + variants * 2;
  const reward: Reward = { outcome: result.outcome, stage, gold, xp: xpBase, items: [], radios: [], levelUps: [], newFrontier: false, chests: [] };

  data.squad.forEach((uid, i) => {
    const c = findCopy(data, uid);
    if (!c) return;
    // reports come in formation order (copies of the same character can repeat)
    const report = result.survivors[i];
    c.xp += report?.alive ? xpBase : Math.floor(xpBase / 2);
    while (c.xp >= xpToNext(c.level)) {
      c.xp -= xpToNext(c.level);
      c.level++;
      reward.levelUps.push(CONTENT.survivors[c.survivorId]?.name ?? c.survivorId);
    }
  });

  if (victory) {
    const bag = data.bag ?? [];
    for (const chest of chestsDropped(data, stage, now, rand)) {
      bag.push({ chest, stage });
      reward.chests.push(chest);
    }
    data.bag = bag;
    if (bossStage) {
      data.stats.bossWins++;
      if (!(data.bossBeaten ?? []).includes(stage)) data.bossBeaten = [...(data.bossBeaten ?? []), stage];
    }
  }

  data.gold += gold;
  data.stats.kills += result.kills;

  if (victory) {
    data.stats.victories++;
    // endless: Day, then Night, without a last stage (doc 13, section 7)
    if (stage === data.frontier) {
      data.frontier++;
      reward.newFrontier = true;
    }
    if (data.autoAdvance && data.stage < data.frontier) data.stage++;
  } else {
    data.stats.defeats++;
    // "fell? train on the previous stage"
    data.stage = Math.max(1, data.stage - 1);
  }

  const minutes = result.ticks / 20 / 60 + 1.5 / 60;
  const rate = gold / Math.max(minutes, 0.1);
  data.goldPerMin = data.goldPerMin === 0 ? rate : Math.round(data.goldPerMin * 0.8 + rate * 0.2);

  return reward;
}

/** Gold earned while the game was closed: 50% of the recent rate, up to 8 h. */
export function offlineGain(data: SaveData, awayMs: number): { minutes: number; gold: number } {
  const minutes = Math.min(Math.floor(awayMs / 60000), OFFLINE_CAP_MIN);
  if (minutes < 1) return { minutes: 0, gold: 0 };
  return { minutes, gold: Math.floor(data.goldPerMin * minutes * OFFLINE_RATE) };
}

export function squadPower(data: SaveData): number {
  let total = 0;
  for (const uid of data.squad) {
    const c = findCopy(data, uid);
    if (c) total += copyPower(data, c);
  }
  return total;
}

export const GEAR_SLOT_NAMES: Record<GearSlot, string> = {
  helmet: 'Capacete',
  vest: 'Colete',
  pants: 'Calça',
  boots: 'Bota',
  backpack: 'Mochila',
  gadget: 'Gadget',
};
