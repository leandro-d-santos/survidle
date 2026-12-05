/**
 * Battle renderer (PixiJS v8). Reads positions straight from the sim each frame
 * and turns events into effects. It never changes the battle: turning it off
 * (numbers/bar mode) has no effect on the outcome.
 *
 * Placeholder art: procedural bodies + the free weapon sprites. Real hi-bit
 * sprites replace drawBody()/drawZombie() later; the event wiring stays.
 */
import { Application, Assets, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { ABILITY_LIST, EV, FRONT_X, HIT_FLAG, REAR_SPAWN_DIST, SLOT_GAP, SPAWN_X, THROW, VARIANTS } from '@survidle/sim';
import type { Battle, BattleEvent, SurvivorRt, ZombieRt } from '@survidle/sim';
import { ROLE_COLORS, ZOMBIE_LOOK } from '../game/labels.ts';

export const SCENE_W = 640;
export const SCENE_H = 360;
const GROUND_Y = 292;
// the field spans from behind the rear spawn (attacks from behind) to past the front spawn
const FIELD_MIN = FRONT_X - 4 * SLOT_GAP - REAR_SPAWN_DIST - 1000;
const FIELD_MAX = SPAWN_X + 1000;
const MAX_FLOATERS = 45;
const WEAPON_IDS = ['pistol_9mm', 'revolver_38', 'smg_compact', 'rifle_ar', 'shotgun_pump', 'sniper_bolt', 'crossbow'];

const PX_PER_UNIT = (SCENE_W - 40) / (FIELD_MAX - FIELD_MIN);
const toScreenX = (x: number): number => 20 + (x - FIELD_MIN) * PX_PER_UNIT;
/** the far skyline scrolls slower than the street (parallax) */
const FAR_PARALLAX = 0.35;

interface SurvivorView {
  root: Container;
  body: Graphics;
  weapon: Sprite;
  flash: Sprite;
  turret: Graphics;
  hp: Graphics;
  flashLeft: number;
  hurtLeft: number;
  slot: number;
}

interface ZombieView {
  root: Container;
  body: Graphics;
  hp: Graphics;
  mark: Graphics;
  displayX: number;
  hitLeft: number;
  dying: number;
  look: { color: number; w: number; h: number };
  boss: boolean;
}

interface Floater {
  text: Text;
  vy: number;
  life: number;
}

interface Fx {
  g: Graphics;
  life: number;
  max: number;
  kind: 'tracer' | 'blast';
  radius?: number;
  color?: number;
  x?: number;
  y?: number;
}

export class BattleScene {
  private readonly app = new Application();
  private ready = false;
  private destroyed = false;
  private battle: Battle | null = null;

  private readonly world = new Container();
  private farLayer = new Container();
  private streetLayer = new Container();
  /** barricade and ground strips, redrawn every frame from the battle state */
  private readonly field = new Graphics();
  private readonly actors = new Container();
  private readonly fxLayer = new Container();
  private readonly textLayer = new Container();
  /** Night: the same street, darker (doc 13: a filter, cheap for the art) */
  private readonly nightLayer = new Graphics();
  private backdrop: Container | null = null;
  private backdropMap = 0;

  private survivors: SurvivorView[] = [];
  private readonly zombies = new Map<number, ZombieView>();
  private floaters: Floater[] = [];
  private fx: Fx[] = [];
  private readonly textures = new Map<string, Texture>();
  private shake = 0;

  async mount(host: HTMLElement): Promise<void> {
    await this.app.init({
      width: SCENE_W,
      height: SCENE_H,
      background: 0x14130f,
      antialias: false,
      resolution: 1,
    });
    if (this.destroyed) {
      this.app.destroy(true);
      return;
    }
    const canvas = this.app.canvas;
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
    canvas.style.imageRendering = 'pixelated';
    canvas.style.display = 'block';
    host.appendChild(canvas);

    await this.loadTextures();

    this.actors.sortableChildren = true;
    this.backdrop = this.drawBackdrop(1);
    this.backdropMap = 1;
    this.nightLayer.rect(0, 0, SCENE_W, SCENE_H).fill({ color: 0x0a1030, alpha: 0.42 });
    this.nightLayer.visible = false;
    this.world.addChild(this.backdrop, this.field, this.actors, this.fxLayer, this.nightLayer, this.textLayer);
    this.app.stage.addChild(this.world);
    this.app.ticker.add((t) => this.frame(t.deltaMS));
    this.ready = true;
    if (this.battle) this.setBattle(this.battle);
  }

  setActive(active: boolean): void {
    if (!this.ready) return;
    if (active) this.app.start();
    else this.app.stop();
  }

  destroy(): void {
    this.destroyed = true;
    if (this.ready) this.app.destroy(true, { children: true });
  }

  setBattle(b: Battle): void {
    this.battle = b;
    if (!this.ready) return;
    this.actors.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.zombies.clear();
    for (const f of this.floaters) f.text.destroy();
    this.floaters = [];
    for (const f of this.fx) f.g.destroy();
    this.fx = [];
    this.survivors = b.survivors.map((s) => this.makeSurvivor(s));
    // one backdrop per map; Night darkens it
    const map = b.stage.map ?? 1;
    if (map !== this.backdropMap && this.backdrop) {
      const next = this.drawBackdrop(map);
      this.world.removeChild(this.backdrop);
      this.backdrop.destroy({ children: true });
      this.world.addChildAt(next, 0);
      this.backdrop = next;
      this.backdropMap = map;
    }
    this.nightLayer.visible = !!b.stage.night;
  }

  handleEvents(events: BattleEvent[], b: Battle, live: boolean): void {
    if (!this.ready || b !== this.battle || !live) return;
    for (const e of events) {
      switch (e.type) {
        case EV.SHOT:
          this.onShot(e.a, e.b, e.c);
          break;
        case EV.HIT: {
          const z = this.zombies.get(e.b);
          if (!z) break;
          z.hitLeft = 80;
          const crit = (e.d & HIT_FLAG.CRIT) !== 0;
          const color =
            e.d & HIT_FLAG.BURN ? 0xff8a2a : e.d & HIT_FLAG.TURRET ? 0x6fd6ff : crit ? 0xffd23a : 0xf2efe6;
          if (crit || this.floaters.length < MAX_FLOATERS - 10) {
            this.floater(`${e.c}${crit ? '!' : ''}`, z.displayX, GROUND_Y - z.look.h - 6, color, crit ? 15 : 11);
          }
          break;
        }
        case EV.KILL: {
          const z = this.zombies.get(e.b);
          if (z) z.dying = 450;
          break;
        }
        case EV.Z_ATTACK: {
          const v = this.survivors[e.b];
          if (!v) break;
          v.hurtLeft = 120;
          this.floater(`-${e.c}`, v.root.x, v.root.y - 50, 0xff4a4a, 11);
          break;
        }
        case EV.HEAL: {
          const v = this.survivors[e.b];
          if (v) this.floater(`+${e.c}`, v.root.x, v.root.y - 52, 0x6dff8a, 12);
          break;
        }
        case EV.ABILITY: {
          const v = this.survivors[e.a];
          const label = ABILITY_LIST[e.b - 1]?.name.toUpperCase() ?? '';
          if (v && label) this.floater(label, v.root.x, v.root.y - 64, 0xffffff, 9);
          break;
        }
        case EV.REVIVE: {
          const v = this.survivors[e.a];
          if (v) this.floater('DE PÉ!', v.root.x, v.root.y - 60, 0x6dff8a, 12);
          break;
        }
        case EV.BARRICADE:
          if (e.a === 0) {
            this.blast(toScreenX(e.c), GROUND_Y - 10, 22, 0xb08850);
            this.shake = Math.max(this.shake, 3);
          }
          break;
        case EV.SCREAM: {
          const z = this.zombies.get(e.a);
          if (!z) break;
          this.blast(z.displayX, GROUND_Y - z.look.h, 26, 0xc8b8ff);
          this.floater('AAAH!', z.displayX, GROUND_Y - z.look.h - 14, 0xc8b8ff, 11);
          break;
        }
        case EV.HAZARD:
          this.blast(toScreenX(e.a), GROUND_Y - 4, 14, e.d === 1 ? 0x8adf3a : 0x9a1a1a);
          break;
        case EV.EXPLODE:
          this.blast(toScreenX(e.b), GROUND_Y - 14, (e.c * (SCENE_W - 100)) / FIELD_MAX, 0xffa040);
          this.shake = Math.max(this.shake, e.d === 1 ? 7 : 4);
          break;
        case EV.THROW: {
          const color = e.c === THROW.molotov ? 0xff6a1a : e.c === THROW.flashbang ? 0xffffff : 0xffd080;
          this.blast(toScreenX(e.b), GROUND_Y - 10, 34, color);
          this.shake = Math.max(this.shake, 4);
          break;
        }
      }
    }
  }

  // ---------------------------------------------------------------- frame

  /** Provisional art: the barricade is a plank wall, ground strips are tinted bands. */
  private drawField(b: Battle): void {
    const g = this.field;
    g.clear();
    const AREA_COLORS = { nails: 0x9a9a9a, firecracker: 0xff7a2a, smoke: 0xc8c8c0, party: 0xffd23a } as const;
    for (const a of b.areas) {
      const x0 = toScreenX(a.x0);
      const w = Math.max(3, toScreenX(a.x1) - x0);
      const tall = a.kind === 'smoke' ? 40 : 6;
      g.rect(x0, GROUND_Y - tall + 4, w, tall).fill({ color: AREA_COLORS[a.kind], alpha: a.kind === 'smoke' ? 0.25 : 0.45 });
    }
    for (const h of b.hazards) {
      const x = toScreenX(h.x);
      const r = Math.max(4, h.r * PX_PER_UNIT * 2);
      if (h.kind === 'pool') g.ellipse(x, GROUND_Y + 2, r, 3).fill({ color: 0x7a1010, alpha: 0.7 });
      else g.circle(x, GROUND_Y - 12, r).fill({ color: 0x8adf3a, alpha: 0.18 });
    }
    const bar = b.barricade;
    if (bar) {
      const x = toScreenX(bar.x);
      g.rect(x - 3, GROUND_Y - 22, 6, 24).fill(0x7a5a32).stroke({ color: 0x3a2a18, width: 1 });
      g.rect(x - 5, GROUND_Y - 16, 10, 3).fill(0x9a7442);
      g.rect(x - 5, GROUND_Y - 8, 10, 3).fill(0x9a7442);
      const pct = Math.max(0, bar.hp / bar.maxHp);
      g.rect(x - 8, GROUND_Y - 28, 16, 2).fill(0x3a1a1a);
      g.rect(x - 8, GROUND_Y - 28, 16 * pct, 2).fill(0xd8b060);
    }
  }

  private frame(dtMs: number): void {
    const b = this.battle;
    if (!b) return;
    const k = Math.min(1, dtMs / 60);

    this.drawField(b);

    // the street scrolls while the squad walks
    const scroll = b.walked * PX_PER_UNIT;
    this.streetLayer.x = -Math.round(scroll % SCENE_W);
    this.farLayer.x = -Math.round((scroll * FAR_PARALLAX) % SCENE_W);
    const walking = b.phase === 'walk';

    // zombies: create, move (smoothed), update bars, fade out the dead
    const seen = new Set<number>();
    for (const z of b.zombies) {
      if (!z.alive) continue;
      seen.add(z.uid);
      let v = this.zombies.get(z.uid);
      if (!v) {
        v = this.makeZombie(z);
        this.zombies.set(z.uid, v);
      }
      this.updateZombie(v, z, k, dtMs);
    }
    for (const [uid, v] of this.zombies) {
      if (seen.has(uid)) continue;
      if (v.dying <= 0) v.dying = 450;
      v.dying -= dtMs;
      v.root.rotation = Math.min(1.5, v.root.rotation + dtMs / 250);
      v.root.alpha = Math.max(0, v.dying / 450);
      v.hp.visible = false;
      v.mark.visible = false;
      if (v.dying <= 0) {
        v.root.destroy({ children: true });
        this.zombies.delete(uid);
      }
    }

    b.survivors.forEach((s, i) => {
      const v = this.survivors[i];
      if (v) this.updateSurvivor(v, s, dtMs, walking);
    });

    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i]!;
      f.life -= dtMs;
      f.text.y += f.vy * (dtMs / 16);
      f.vy *= 0.94;
      f.text.alpha = Math.min(1, f.life / 300);
      if (f.life <= 0) {
        f.text.destroy();
        this.floaters.splice(i, 1);
      }
    }

    for (let i = this.fx.length - 1; i >= 0; i--) {
      const f = this.fx[i]!;
      f.life -= dtMs;
      if (f.kind === 'blast') {
        const p = 1 - f.life / f.max;
        f.g.clear().circle(f.x!, f.y!, f.radius! * (0.3 + p * 0.9)).fill({ color: f.color!, alpha: 0.55 * (1 - p) });
      } else {
        f.g.alpha = Math.max(0, f.life / f.max);
      }
      if (f.life <= 0) {
        f.g.destroy();
        this.fx.splice(i, 1);
      }
    }

    if (this.shake > 0.2) {
      this.world.x = (Math.random() - 0.5) * this.shake;
      this.world.y = (Math.random() - 0.5) * this.shake;
      this.shake *= 0.85;
    } else {
      this.world.x = 0;
      this.world.y = 0;
    }
  }

  private updateZombie(v: ZombieView, z: ZombieRt, k: number, dtMs: number): void {
    const target = toScreenX(z.x);
    v.displayX += (target - v.displayX) * k * 4;
    v.root.x = Math.round(v.displayX);
    // shamble
    v.body.y = z.stunTicks > 0 ? 0 : Math.round(Math.sin((performance.now() + z.uid * 97) / 160) * 1.2);

    v.hitLeft -= dtMs;
    v.body.tint = v.hitLeft > 0 ? 0xffffff : z.burnTicks > 0 && Math.floor(performance.now() / 90) % 2 ? 0xffa060 : 0xffffff;
    v.body.alpha = v.hitLeft > 0 ? 0.55 : 1;

    const w = v.boss ? 48 : 18;
    const pct = Math.max(0, z.hp / z.maxHp);
    v.hp
      .clear()
      .rect(-w / 2, -v.look.h - 8, w, v.boss ? 4 : 2)
      .fill(0x2a1010)
      .rect(-w / 2, -v.look.h - 8, Math.ceil(w * pct), v.boss ? 4 : 2)
      .fill(v.boss ? 0xd23a3a : 0xc8463a);
    v.hp.visible = pct < 1 || v.boss;
    v.mark.visible = z.markTicks > 0;
  }

  private updateSurvivor(v: SurvivorView, s: SurvivorRt, dtMs: number, walking: boolean): void {
    v.flashLeft -= dtMs;
    v.hurtLeft -= dtMs;
    v.flash.visible = v.flashLeft > 0;
    const burning = s.burnTicks > 0 && Math.floor(performance.now() / 90) % 2 === 0;
    v.body.tint = v.hurtLeft > 0 ? 0xff8080 : burning ? 0xffa060 : 0xffffff;
    v.turret.visible = s.turretTicks > 0;

    if (!s.alive) {
      v.root.rotation = -1.35;
      v.root.alpha = 0.55;
      v.weapon.visible = false;
      v.hp.visible = false;
      return;
    }
    if (walking) {
      v.root.scale.x = 1;
      v.body.y = Math.round(Math.abs(Math.sin((performance.now() + s.idx * 140) / 120)) * -2);
    } else {
      v.body.y = 0;
    }
    const reloading = v.slot === 0 ? s.primary.reloadLeft > 0 : (s.secondary?.reloadLeft ?? 0) > 0;
    v.weapon.rotation = reloading ? 0.6 : 0;

    const pct = Math.max(0, s.hp / s.stats.hp);
    v.hp
      .clear()
      .rect(-10, -58, 20, 2)
      .fill(0x102a10)
      .rect(-10, -58, Math.ceil(20 * pct), 2)
      .fill(pct > 0.35 ? 0x56c85a : 0xe0a030);
  }

  // --------------------------------------------------------------- effects

  private onShot(survivorIdx: number, zombieUid: number, slot: number): void {
    const v = this.survivors[survivorIdx];
    const z = this.zombies.get(zombieUid);
    const s = this.battle?.survivors[survivorIdx];
    if (!v || !s) return;

    if (v.slot !== slot) {
      v.slot = slot;
      const w = slot === 0 ? s.stats.primary : s.stats.secondary ?? s.stats.primary;
      this.applyWeaponTexture(v, w.defId);
    }
    v.flashLeft = 55;

    if (!z) return;
    const back = z.displayX < v.root.x;
    v.root.scale.x = back ? -1 : 1;
    const mx = v.root.x + (back ? -1 : 1) * (v.weapon.x + v.weapon.width);
    const my = v.root.y + v.weapon.y;
    const tx = z.displayX;
    const ty = GROUND_Y - z.look.h * 0.6;
    const g = new Graphics();
    const pellets = s.stats.primary.pellets > 1 && slot === 0 ? 3 : 1;
    const isBolt = (slot === 0 ? s.stats.primary.defId : s.stats.secondary?.defId) === 'crossbow';
    for (let p = 0; p < pellets; p++) {
      const spread = (p - (pellets - 1) / 2) * 6;
      g.moveTo(mx, my).lineTo(tx, ty + spread).stroke({ color: isBolt ? 0xb08a5a : 0xffe7a0, width: 1, alpha: 0.85 });
    }
    this.fxLayer.addChild(g);
    this.fx.push({ g, life: 70, max: 70, kind: 'tracer' });
  }

  private blast(x: number, y: number, radius: number, color: number): void {
    const g = new Graphics();
    this.fxLayer.addChild(g);
    this.fx.push({ g, life: 380, max: 380, kind: 'blast', radius, color, x, y });
  }

  private floater(text: string, x: number, y: number, color: number, size: number): void {
    if (this.floaters.length >= MAX_FLOATERS) {
      const old = this.floaters.shift();
      old?.text.destroy();
    }
    const t = new Text({
      text,
      style: {
        fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
        fontSize: size,
        fontWeight: 'bold',
        fill: color,
        stroke: { color: 0x000000, width: 3 },
      },
    });
    t.anchor.set(0.5, 1);
    t.x = Math.round(x + (Math.random() - 0.5) * 8);
    t.y = Math.round(y);
    this.textLayer.addChild(t);
    this.floaters.push({ text: t, vy: -1.4, life: 700 });
  }

  // ------------------------------------------------------------- builders

  private async loadTextures(): Promise<void> {
    await Promise.all(
      WEAPON_IDS.flatMap((id) => [id, `${id}_flash`]).map(async (name) => {
        if (name === 'crossbow_flash') return;
        try {
          const tex = await Assets.load<Texture>(`/assets/weapons/${name}.png`);
          tex.source.scaleMode = 'nearest';
          this.textures.set(name, tex);
        } catch {
          // missing placeholder: weapon drawn without sprite
        }
      }),
    );
  }

  private applyWeaponTexture(v: SurvivorView, weaponId: string): void {
    v.weapon.texture = this.textures.get(weaponId) ?? Texture.EMPTY;
    const flash = this.textures.get(`${weaponId}_flash`);
    v.flash.texture = flash ?? Texture.EMPTY;
    v.flash.x = v.weapon.x + v.weapon.width - 2;
  }

  private makeSurvivor(s: SurvivorRt): SurvivorView {
    const root = new Container();
    root.x = Math.round(toScreenX(s.x));
    root.y = GROUND_Y + (s.idx % 2) * 10 - 4;
    root.zIndex = root.y;

    const body = new Graphics();
    const color = ROLE_COLORS[s.stats.role];
    body
      .rect(-6, -18, 5, 18).fill(0x2a2a2a) // legs
      .rect(1, -18, 5, 18).fill(0x2a2a2a)
      .rect(-7, -40, 14, 23).fill(color) // torso
      .rect(-5, -52, 10, 12).fill(0xd2a47a) // head
      .rect(-6, -54, 12, 4).fill(0x3a2a1a) // hair/cap
      .rect(2, -48, 2, 2).fill(0x111111); // eye
    const weapon = new Sprite(Texture.EMPTY);
    weapon.anchor.set(0, 0.5);
    weapon.scale.set(1.5);
    weapon.x = 0;
    weapon.y = -31;
    const flash = new Sprite(Texture.EMPTY);
    flash.anchor.set(0, 0.5);
    flash.scale.set(1.5);
    flash.y = -31;
    flash.visible = false;
    const turret = new Graphics()
      .rect(14, -12, 12, 12).fill(0x6a6a5a)
      .rect(24, -9, 9, 3).fill(0x333333)
      .rect(16, -2, 8, 2).fill(0x333333);
    turret.visible = false;
    const hp = new Graphics();

    root.addChild(body, weapon, flash, turret, hp);
    this.actors.addChild(root);

    const view: SurvivorView = { root, body, weapon, flash, turret, hp, flashLeft: 0, hurtLeft: 0, slot: 0 };
    this.applyWeaponTexture(view, s.stats.primary.defId);
    return view;
  }

  private makeZombie(z: ZombieRt): ZombieView {
    const id = this.battle?.kindIds[z.kind] ?? 'walker';
    const look = ZOMBIE_LOOK[id] ?? ZOMBIE_LOOK['walker']!;
    const boss = z.def.traits.includes('boss');
    const root = new Container();
    const x = toScreenX(z.x);
    root.x = Math.round(x);
    root.y = GROUND_Y + (z.uid % 3) * 6 - 4;
    root.zIndex = root.y;
    root.pivot.set(0, 0);
    // drawn reaching left (toward the squad); the ones from behind mirror it
    root.scale.x = z.side < 0 ? -1 : 1;

    const { w, h, color } = look;
    const body = new Graphics()
      .rect(-w / 2, -h * 0.42, w * 0.4, h * 0.42).fill(0x2d2a22) // legs
      .rect(w * 0.1, -h * 0.42, w * 0.4, h * 0.42).fill(0x2d2a22)
      .rect(-w / 2, -h * 0.82, w, h * 0.42).fill(color) // torso
      .rect(-w / 2 - 6, -h * 0.75, 7, 3).fill(color) // arms reaching left
      .rect(-w * 0.35, -h, w * 0.7, h * 0.2).fill(0x9aa58a) // head
      .rect(-w * 0.3, -h * 0.93, 2, 2).fill(0xff2a2a); // eye
    if (id === 'armored') body.rect(-w / 2, -h * 0.8, w, h * 0.16).fill(0x22303f);
    if (id === 'bloater') body.circle(0, -h * 0.6, w * 0.55).fill(0x8a6a3a);
    if (id === 'spitter') body.rect(-w / 2 - 3, -h * 0.9, 4, 3).fill(0x9adf3a);
    if (id === 'screamer') body.rect(-w * 0.3, -h * 0.86, w * 0.5, 4).fill(0x1a0a0a); // open mouth
    if (id === 'charred' || id === 'torch' || id === 'firefighter') body.rect(-w / 2, -h * 0.6, w, 3).fill(0xff6a1a); // embers
    if (id === 'firefighter') body.rect(-w * 0.4, -h * 1.04, w * 0.8, 5).fill(0xd8a020); // helmet
    if (id === 'torch') body.circle(0, -h * 0.5, w * 0.7).fill({ color: 0xff6a1a, alpha: 0.25 }); // aura
    if (id === 'patient' || id === 'patient_zero') body.rect(-w / 2, -h * 0.82, w, h * 0.5).fill(0xd8dce0); // gown
    if (id === 'bleeder') body.rect(-w / 2, -h * 0.5, w, 4).fill(0xb01010);
    if (id === 'stretcher') body.rect(-w / 2 - 14, -h * 0.4, 14, 4).fill(0xa0a0a0); // stretcher in front
    // variants (doc 13, section 5): same body, one effect on top
    const variant = z.variant >= 0 ? VARIANTS[z.variant] : undefined;
    if (variant === 'encouracado') body.rect(-w / 2, -h * 0.82, w, h * 0.42).fill({ color: 0x8a8a8a, alpha: 0.55 });
    if (variant === 'faminto') body.rect(-w * 0.3, -h * 0.93, 5, 2).fill(0xff1a1a);
    if (variant === 'putrefato') body.circle(w * 0.3, -h * 1.05, 1.5).fill(0x222222).circle(-w * 0.2, -h * 1.1, 1.5).fill(0x222222).rect(-w / 2, -h * 0.82, w, h * 0.42).fill({ color: 0x6adf3a, alpha: 0.35 });

    const hp = new Graphics();
    const mark = new Graphics().rect(-3, -h - 18, 6, 6).stroke({ color: 0xff3a3a, width: 1 });
    mark.visible = false;
    root.addChild(body, hp, mark);
    if (variant === 'resistente') root.scale.set(root.scale.x * 1.15, 1.15);
    this.actors.addChild(root);
    return { root, body, hp, mark, displayX: x, hitLeft: 0, dying: 0, look, boss };
  }

  /** Placeholder backdrop per map (doc 13: 1 base scene per map): taller and denser downtown, white blocks at the hospital. */
  private drawBackdrop(map: number): Container {
    const look = [
      { bands: [0x1c1a24, 0x24202a, 0x2e2630, 0x3a2c30, 0x4a3430, 0x5a3c2e], minH: 50, rangeH: 90, building: 0x1e1c20, lit: 0.12 },
      { bands: [0x181a22, 0x1e2028, 0x262830, 0x30303a, 0x3a3640, 0x463c3a], minH: 90, rangeH: 120, building: 0x1a1a1e, lit: 0.2 },
      { bands: [0x1a2024, 0x20282c, 0x283234, 0x303c3c, 0x3a4644, 0x46504a], minH: 70, rangeH: 60, building: 0x2a2e30, lit: 0.3 },
    ][(map - 1) % 3]!;
    const c = new Container();
    const sky = new Graphics();
    const bands = look.bands;
    bands.forEach((col, i) => sky.rect(0, i * 34, SCENE_W, 34).fill(col));
    sky.circle(520, 60, 18).fill(0xd8c8a0).circle(526, 56, 16).fill(0x3a2c30); // moon
    c.addChild(sky);

    // skyline: deterministic pseudo-random so it never flickers; one screen wide,
    // drawn twice side by side so it loops seamlessly while scrolling
    const far = new Graphics();
    for (const offset of [0, SCENE_W]) {
      let seed = 7;
      const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) % 1000) / 1000;
      for (let x = 0; x < SCENE_W; ) {
        const w = Math.min(24 + Math.floor(rnd() * 40), SCENE_W - x);
        const h = look.minH + Math.floor(rnd() * look.rangeH);
        far.rect(offset + x, 230 - h, w, h).fill(look.building);
        for (let wy = 230 - h + 8; wy < 222; wy += 12) {
          for (let wx = x + 5; wx < x + w - 5; wx += 9) if (rnd() < look.lit) far.rect(offset + wx, wy, 3, 4).fill(map === 3 ? 0xb8d8e0 : 0xd8a850);
        }
        // the hospital: a red cross on the tall blocks
        if (map === 3 && h > 110 && w > 30) far.rect(offset + x + w / 2 - 6, 230 - h + 6, 12, 4).fill(0xc82a2a).rect(offset + x + w / 2 - 2, 230 - h + 2, 4, 12).fill(0xc82a2a);
        x += w + 2;
      }
    }
    this.farLayer = new Container();
    this.farLayer.addChild(far);
    c.addChild(this.farLayer);

    const ground = new Graphics()
      .rect(0, 230, SCENE_W, 130).fill(0x2a2620)
      .rect(0, 268, SCENE_W, 50).fill(0x34302a)
      .rect(0, 318, SCENE_W, 42).fill(0x24211c);
    c.addChild(ground);
    // what scrolls with the street: road lines and lamp posts
    const street = new Graphics();
    for (let x = 0; x < SCENE_W * 2; x += 40) street.rect(x, 292, 20, 2).fill(0x8a7a4a);
    for (let x = 60; x < SCENE_W * 2; x += 160) street.rect(x, 196, 3, 72).fill(0x3a3630).rect(x - 6, 194, 12, 3).fill(0x4a4438);
    this.streetLayer = new Container();
    this.streetLayer.addChild(street);
    c.addChild(this.streetLayer);

    const fog = new Graphics().rect(0, 222, SCENE_W, 14).fill({ color: 0x8a8a7a, alpha: 0.08 });
    c.addChild(fog);
    return c;
  }
}
