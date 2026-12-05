import { EV, HIT_FLAG, OUTCOME, THROW } from './events.ts';
import type { BattleEvent, EventType, Outcome } from './events.ts';
import { Hasher } from './hash.ts';
import { ABILITY_BY_ID, abilityIndex } from './kits.ts';
import { BP, clamp, mitigate, mulBp } from './math.ts';
import { Rng } from './rng.ts';
import { buildSurvivor, CT, MAP_BONUS_BP, TURRET_DURATION, TURRET_INTERVAL } from './stats.ts';
import type { SurvivorStats, WeaponStats } from './stats.ts';
import { VARIANTS, WAVE_MOLDS } from './types.ts';
import type { BattleInput, Content, StageDef, WaveDef, ZombieDef } from './types.ts';

export const TPS = 20;
export const TICK_MS = 1000 / TPS;

/**
 * Coordinates (units, 100 = 1 m). The squad never moves on x: while it walks,
 * the world scrolls toward it (dormant zombies slide left, `walked` grows).
 */
export const FRONT_X = 2000;
export const SLOT_GAP = 300;
/** where zombies attracted by noise appear, ahead of the squad */
export const SPAWN_X = 12000;
/** attracted zombies that come from behind appear this far behind the last survivor standing */
export const REAR_SPAWN_DIST = 4000;

/** full walking speed: 6 m/s */
export const SQUAD_SPEED = 30;
/** pause between arriving and the wave waking up (1 s) */
export const HALT_TICKS = 20;
/** an attracted zombie closer than this to its target holds the wave open */
export const ENGAGE_DIST = 3000;
/** a dormant zombie carried to the next wave never waits closer than this */
const DORMANT_MIN_AHEAD = 3000;
/** share of attracted zombies that come from behind (bp) */
const REAR_SHARE_BP = 2500;

export const NOISE_THRESHOLD = 900;
/** the meter drains 60 per second, walking or fighting */
const NOISE_DECAY = 3;
const ATTRACTED_KINDS = ['walker', 'walker', 'walker', 'runner'] as const;

/** damage over time (burn, bleed, acid, healing over time) pulses every 5 ticks */
const PULSE = 5;
const BURN_DURATION = 60;
/** all slows added together never pass 80% (doc 09, scout rules) */
const MAX_SLOW_BP = 8000;

const ABILITY_RETRY = 5;
/** abilities only fire with a zombie this close to the squad (no buffs wasted on the walk) */
const ENGAGED_RANGE = 8000;
const TURRET_RANGE = 8000;
const MARK_RANGE = 11000;
const MELEE_CONTACT = 250;
const EXPLODER_SURVIVOR_RADIUS = 700;
const EXPLODER_ZOMBIE_RADIUS = 500;
const THROW_RETRY = 10;
/** Graça's barricade: this far ahead of the front survivor */
const BARRICADE_AHEAD = 400;
/** acid from the Spitter: 40% of the hit again over 4 s, ignoring armor (doc 09, medic) */
const ACID_SHARE_BP = 4000;
const ACID_TICKS = 80;
/** fire from the Carbonizado, the Bombeiro and the Tocha: 30% of the hit again over 3 s, ignoring armor */
const SURVIVOR_BURN_BP = 3000;
const SURVIVOR_BURN_TICKS = 60;
/** the Screamer stops this far from the squad and screams (doc 13: 60 m, +150 noise every 5 s) */
const SCREAM_DIST = 6000;
const SCREAM_EVERY = 100;
const SCREAM_NOISE = 150;
/** screams before it gives up and walks in, so a squad without range is never stuck */
const SCREAMS = 3;
/** puddle of the Hemorrágico (2 m) and gas of the Putrefato (3 m): 50% of its hit over 3 s, ignoring armor */
const POOL_RADIUS = 200;
const GAS_RADIUS = 300;
const HAZARD_TICKS = 60;
const HAZARD_SHARE_BP = 5000;
/** regeneration: 1% of max life per second after 3 s without damage */
const REGEN_DELAY = 60;
const REGEN_BP_PER_PULSE = 25;
/** the Tocha's aura burns every 2 s */
const FIRE_AURA_EVERY = 40;
/** bleeding from a melee modification lasts 3 s */
const MOD_BLEED_TICKS = 60;

/** walk: moving to the next wave · halt: wave in sight, about to wake · fight: wave awake */
export type Phase = 'walk' | 'halt' | 'fight';

/** Stats a timed effect can change (doc 09: "bônus temporário de equipe"). */
export type BuffStat =
  | 'dmg'
  | 'fire'
  | 'crit'
  | 'critMult'
  | 'armor'
  | 'taken'
  | 'reload'
  | 'pen'
  | 'healRecv'
  | 'burnShot'
  | 'vsUnarmored'
  | 'range'
  | 'noise'
  | 'meleeSpeed'
  | 'splash'
  | 'noReload'
  | 'suppress'
  | 'clearFront'
  | 'adrenaline';

export interface Buff {
  /** the ability that gave it: the same ability never stacks with itself */
  key: string;
  stat: BuffStat;
  value: number;
  ticks: number;
}

interface WeaponRt {
  s: WeaponStats;
  slot: number;
  mag: number;
  cd: number;
  reloadLeft: number;
}

export interface AbilityRt {
  id: string;
  /** index in ABILITY_LIST (1-based), sent in the ABILITY event */
  index: number;
  cd: number;
  max: number;
}

interface HealOverTime {
  src: number;
  perPulse: number;
  ticks: number;
}

export interface SurvivorRt {
  idx: number;
  stats: SurvivorStats;
  x: number;
  hp: number;
  alive: boolean;
  primary: WeaponRt;
  secondary: WeaponRt | null;
  meleeCd: number;
  throwCd: number;
  abilities: AbilityRt[];
  buffs: Buff[];
  /** absorbs damage before life; gone when tempTicks runs out */
  tempHp: number;
  tempTicks: number;
  acidTicks: number;
  burnTicks: number;
  burnDmg: number;
  /** "Placa cerâmica": zombies whose first hit was already zeroed */
  ceramicHit: Set<number>;
  acidDmg: number;
  acidImmune: number;
  hots: HealOverTime[];
  // one-shot and timed ability states
  focusShots: number;
  headshot: boolean;
  pierce: boolean;
  spread: boolean;
  tocaia: boolean;
  skull: boolean;
  penShots: number;
  boostShots: number;
  braceTicks: number;
  tauntTicks: number;
  coverTicks: number;
  hiddenTicks: number;
  rushTicks: number;
  rushNext: number;
  stabilize: boolean;
  turretTicks: number;
  turretCd: number;
  flameTicks: number;
  droneTicks: number;
  droneMarks: number[];
  damageDone: number;
  healingDone: number;
  damageTaken: number;
  kills: number;
}

export interface ZombieRt {
  uid: number;
  kind: number;
  def: ZombieDef;
  boss: boolean;
  x: number;
  /** 1 = comes from the front (moves left), -1 = comes from behind (moves right) */
  side: 1 | -1;
  /** dormant zombies wait for the squad: they neither move nor can be targeted */
  awake: boolean;
  /** wave index it belongs to (carried zombies keep the wave they were attracted in) */
  wave: number;
  hp: number;
  maxHp: number;
  damage: number;
  /** after the variant (Encouraçado +50) */
  armor: number;
  /** after the variant (Faminto +40%) */
  speed: number;
  /** index in VARIANTS, -1 = plain */
  variant: number;
  /** tick it last took damage (regeneration waits 3 s) */
  lastHit: number;
  /** summons already called (one per 25% of life lost) */
  summoned: number;
  screams: number;
  screamCd: number;
  atkCd: number;
  alive: boolean;
  attracted: boolean;
  burnTicks: number;
  burnDmg: number;
  burnSrc: number;
  bleedTicks: number;
  bleedDmg: number;
  bleedSrc: number;
  /** extra damage taken (bp) from each kind of mark, and how long it lasts */
  markTicks: number;
  markBp: number;
  bloodTicks: number;
  bloodBp: number;
  droneTicks: number;
  droneBp: number;
  /** "Encurralar": extra area damage taken */
  groupTicks: number;
  groupBp: number;
  /** "Ponto fraco": armor lost (bp) */
  breakTicks: number;
  breakBp: number;
  slowTicks: number;
  slowBp: number;
  stunTicks: number;
  /** held by a dog: like a stun, but it cannot be pushed */
  holdTicks: number;
  /** Rato's radio: walks to baitX and waits there */
  baitTicks: number;
  baitX: number;
  /** standing at Graça's barricade */
  atBarricade: boolean;
}

export interface Barricade {
  x: number;
  hp: number;
  maxHp: number;
  src: number;
  wireTicks: number;
  wirePulse: number;
  gargaloTicks: number;
  gargaloBp: number;
}

/** A strip on the ground (traps, smoke, firecrackers). */
export interface GroundArea {
  kind: 'nails' | 'firecracker' | 'smoke' | 'party';
  x0: number;
  x1: number;
  ticks: number;
  slowBp: number;
  perPulse: number;
  /** smoke: share of Spitter attacks that miss (bp) */
  missBp: number;
  src: number;
}

/** Puddle or gas where a zombie died: hurts the survivors standing in it. */
export interface Hazard {
  kind: 'pool' | 'gas';
  x: number;
  r: number;
  ticks: number;
  perPulse: number;
}

export interface SurvivorReport {
  survivorId: string;
  alive: boolean;
  hp: number;
  maxHp: number;
  damage: number;
  healing: number;
  taken: number;
  kills: number;
}

export interface BattleResult {
  outcome: Outcome;
  ticks: number;
  /** waves fully cleared (equals the stage's wave count on victory) */
  waves: number;
  kills: number;
  /** variants killed (worth double gold and XP, doc 13, section 5) */
  variantKills: number;
  killsByKind: Record<string, number>;
  attracted: number;
  /** attracted zombies that came from behind */
  attractedRear: number;
  survivors: SurvivorReport[];
  hash: number;
}

export interface BattleOptions {
  /** keep events for the renderer; off on the server (hash is computed either way) */
  recordEvents?: boolean;
}

export class Battle {
  readonly content: Content;
  readonly stage: StageDef;
  readonly survivors: SurvivorRt[];
  zombies: ZombieRt[] = [];
  /** kind index -> zombie id, filled in spawn order (deterministic) */
  readonly kindIds: string[] = [];

  tick = 0;
  noise = 0;
  attracted = 0;
  attractedRear = 0;
  kills = 0;
  outcome: Outcome | null = null;

  phase: Phase = 'walk';
  /** index of the wave being fought, or the next one while walking */
  wave = 0;
  /** distance left in the current walk (units) */
  walkLeft = 0;
  /** total distance walked this stage (units); the renderer scrolls the street with it */
  walked = 0;
  /** units per tick for the current walk */
  squadSpeed = SQUAD_SPEED;
  haltLeft = 0;

  barricade: Barricade | null = null;
  areas: GroundArea[] = [];
  hazards: Hazard[] = [];
  variantKills = 0;
  /** "Despistar": noise does not fill the meter */
  quietTicks = 0;
  /** "Fumaça": the Spitter misses this share of its attacks */
  smokeMissBp = 0;

  /** team passives, the best copy counts (doc 09: the same effect does not stack) */
  private readonly teamReloadBp: number;
  private readonly teamFireBp: number;
  private readonly teamNoiseBp: number;
  /** map bonus B: abilities that PROTECT are 15% stronger while they run */
  private boostBp = BP;

  private readonly rng: Rng;
  private readonly hasher = new Hasher();
  private readonly record: boolean;
  private events: BattleEvent[] = [];
  private nextUid = 1;
  private readonly killsByKind = new Map<number, number>();

  constructor(content: Content, input: BattleInput, opts: BattleOptions = {}) {
    if (input.squad.length < 1 || input.squad.length > 5) {
      throw new Error('squad must have 1 to 5 members');
    }
    const stage = content.stages[input.stageId] ?? content.stageGen?.(input.stageId);
    if (stage === undefined) throw new Error(`unknown stage: ${input.stageId}`);
    if (stage.waves.length === 0) throw new Error(`stage without waves: ${stage.id}`);
    for (const w of stage.waves) {
      for (const g of w.groups) {
        if (content.zombies[g.zombie] === undefined) throw new Error(`unknown zombie: ${g.zombie}`);
      }
    }

    this.content = content;
    this.stage = stage;
    this.rng = new Rng(input.seed);
    this.record = opts.recordEvents ?? false;

    // Tina's "Gambiarra" changes everyone's attachments, so it is known before building the sheets
    const team = { ...(input.squad.some((m) => m.survivorId === 'tina') ? { attachmentBp: 11500 } : {}), mapBonus: stage.bonus ?? null };
    this.survivors = input.squad.map((m, idx) => {
      const s = buildSurvivor(content, m, team);
      return {
        idx,
        stats: s,
        x: FRONT_X - idx * SLOT_GAP,
        hp: s.hp,
        alive: true,
        primary: { s: s.primary, slot: 0, mag: s.primary.magSize, cd: 0, reloadLeft: 0 },
        secondary: s.secondary ? { s: s.secondary, slot: 1, mag: s.secondary.magSize, cd: 0, reloadLeft: 0 } : null,
        meleeCd: 0,
        throwCd: s.throwCooldown >> 1,
        abilities: s.abilities.map((id) => {
          const max = Math.max(ABILITY_RETRY, mulBp(ABILITY_BY_ID[id]!.cooldown, s.cooldownBp));
          return { id, index: abilityIndex(id), cd: max >> 1, max };
        }),
        buffs: [],
        tempHp: 0,
        tempTicks: 0,
        acidTicks: 0,
        burnTicks: 0,
        burnDmg: 0,
        ceramicHit: new Set<number>(),
        acidDmg: 0,
        acidImmune: 0,
        hots: [],
        focusShots: 0,
        headshot: false,
        pierce: false,
        spread: false,
        tocaia: false,
        skull: false,
        penShots: 0,
        boostShots: 0,
        braceTicks: 0,
        tauntTicks: 0,
        coverTicks: 0,
        hiddenTicks: 0,
        rushTicks: 0,
        rushNext: 0,
        stabilize: false,
        turretTicks: 0,
        turretCd: 0,
        flameTicks: 0,
        droneTicks: 0,
        droneMarks: [],
        damageDone: 0,
        healingDone: 0,
        damageTaken: 0,
        kills: 0,
      };
    });

    const best = (id: string, bp: number): number =>
      this.survivors.reduce((m, s) => (s.stats.survivorId === id ? Math.max(m, mulBp(bp, s.stats.kitScaleBp)) : m), 0);
    this.teamReloadBp = best('valdir', 1000);
    this.teamFireBp = best('cris', 500);
    // map bonus I: −15% noise
    this.teamNoiseBp = -best('rato', 2000) - (stage.bonus === 'I' ? MAP_BONUS_BP : 0);

    this.startWalk();
  }

  get done(): boolean {
    return this.outcome !== null;
  }

  get waveDef(): WaveDef {
    return this.stage.waves[Math.min(this.wave, this.stage.waves.length - 1)]!;
  }

  /** Events emitted since the last call (only when recordEvents is on). */
  drainEvents(): BattleEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }

  /** Advance up to `ticks` steps without rendering (tab returning from background). */
  fastForward(ticks: number): void {
    for (let i = 0; i < ticks && !this.done; i++) this.step();
  }

  runToEnd(): BattleResult {
    while (!this.done) this.step();
    return this.result();
  }

  step(): void {
    if (this.outcome !== null) return;

    if (this.noise > 0) this.noise = Math.max(0, this.noise - NOISE_DECAY);
    if (this.quietTicks > 0) this.quietTicks--;

    switch (this.phase) {
      case 'walk':
        this.walkStep();
        break;
      case 'halt':
        if (--this.haltLeft <= 0) this.wake();
        break;
      case 'fight':
        this.attractByNoise();
        break;
    }

    this.updateField();
    for (const s of this.survivors) if (s.alive) this.actSurvivor(s);
    for (const z of this.zombies) if (z.alive && z.awake) this.actZombie(z);
    this.zombies = this.zombies.filter((z) => z.alive);

    this.tick++;

    if (!this.survivors.some((s) => s.alive)) this.finish('defeat');
    else if (this.phase === 'fight' && this.waveCleared()) this.clearWave();
    if (this.outcome === null && this.tick >= this.stage.timeLimit) this.finish('timeout');
  }

  result(): BattleResult {
    if (this.outcome === null) throw new Error('battle not finished');
    const killsByKind: Record<string, number> = {};
    for (const [kind, n] of this.killsByKind) killsByKind[this.kindIds[kind]!] = n;
    return {
      outcome: this.outcome,
      ticks: this.tick,
      waves: this.outcome === 'victory' ? this.stage.waves.length : this.wave,
      kills: this.kills,
      variantKills: this.variantKills,
      killsByKind,
      attracted: this.attracted,
      attractedRear: this.attractedRear,
      survivors: this.survivors.map((s) => ({
        survivorId: s.stats.survivorId,
        alive: s.alive,
        hp: s.hp,
        maxHp: s.stats.hp,
        damage: s.damageDone,
        healing: s.healingDone,
        taken: s.damageTaken,
        kills: s.kills,
      })),
      hash: this.hasher.digest(),
    };
  }

  /** Sum of a survivor's active timed effects on one stat. */
  buffOf(s: SurvivorRt, stat: BuffStat): number {
    let v = 0;
    for (const b of s.buffs) if (b.stat === stat) v += b.value;
    return v;
  }

  // ---------------------------------------------------------------- internals

  private emit(type: EventType, a: number, b = 0, c = 0, d = 0): void {
    const h = this.hasher;
    h.int(type);
    h.int(this.tick);
    h.int(a);
    h.int(b);
    h.int(c);
    h.int(d);
    if (this.record) this.events.push({ t: this.tick, type, a, b, c, d });
  }

  private finish(outcome: Outcome): void {
    this.outcome = outcome;
    this.emit(EV.END, OUTCOME[outcome]);
  }

  // ------------------------------------------------------------- stage flow

  /** Start walking toward `this.wave`; its group is placed ahead, dormant. */
  private startWalk(): void {
    let slowest = 15000;
    for (const s of this.survivors) {
      if (!s.alive) continue;
      if (s.stats.speedBp < slowest) slowest = s.stats.speedBp;
      // tactical reload: every mag is full when the squad sets off
      for (const w of [s.primary, s.secondary]) {
        if (!w) continue;
        w.mag = w.s.magSize;
        w.reloadLeft = 0;
      }
    }
    this.phase = 'walk';
    this.walkLeft = this.stage.walkDist;
    this.squadSpeed = Math.max(1, mulBp(SQUAD_SPEED, slowest));
    this.barricade = null;
    this.areas = [];
    this.hazards = [];
    this.emit(EV.WALK, this.wave, this.squadSpeed, this.walkLeft);

    const def = this.waveDef;
    const span = Math.max(1, def.maxDist - def.minDist);
    for (const g of def.groups) {
      for (let i = 0; i < g.count; i++) {
        const x = FRONT_X + this.walkLeft + def.minDist + this.rng.int(span);
        this.spawn(g.zombie, x, 1, false, false);
      }
    }
  }

  private walkStep(): void {
    const move = Math.min(this.squadSpeed, this.walkLeft);
    this.walkLeft -= move;
    this.walked += move;
    for (const z of this.zombies) {
      if (z.awake || !z.alive) continue;
      // the street scrolls: what waits ahead comes closer, what was left behind falls back
      z.x = z.side > 0 ? Math.max(FRONT_X + DORMANT_MIN_AHEAD, z.x - move) : z.x - move;
    }
    if (this.walkLeft === 0) {
      this.phase = 'halt';
      this.haltLeft = HALT_TICKS;
      this.emit(EV.WAVE, this.wave, WAVE_MOLDS.indexOf(this.waveDef.mold), this.stage.waves.length);
    }
  }

  private wake(): void {
    this.phase = 'fight';
    const rear = this.rearSurvivor();
    const rearX = rear ? rear.x - REAR_SPAWN_DIST : 0;
    for (const z of this.zombies) {
      if (z.awake || !z.alive) continue;
      // carried from behind: they catch up and come in from the rear again
      if (z.side < 0 && z.x < rearX) z.x = rearX;
      z.awake = true;
    }
    // Graça's passive: a barricade at every stop
    let builder: SurvivorRt | null = null;
    for (const s of this.survivors) {
      if (s.alive && s.stats.survivorId === 'graca' && (builder === null || s.stats.abilityPower > builder.stats.abilityPower)) builder = s;
    }
    if (builder) this.buildBarricade(builder, BP);
  }

  /**
   * The wave is clear when its own zombies are dead and no attracted zombie is
   * close enough to matter. Attracted zombies still on their way are carried
   * to the next wave.
   */
  private waveCleared(): boolean {
    const front = this.frontSurvivor();
    const rear = this.rearSurvivor();
    if (front === null || rear === null) return false;
    for (const z of this.zombies) {
      if (!z.alive) continue;
      if (!z.attracted || !z.awake) return false;
      const target = z.side > 0 ? front : rear;
      if (Math.abs(z.x - target.x) <= ENGAGE_DIST) return false;
    }
    return true;
  }

  private clearWave(): void {
    this.emit(EV.WAVE_CLEAR, this.wave);
    this.wave++;
    if (this.wave >= this.stage.waves.length) {
      this.finish('victory');
      return;
    }
    for (const z of this.zombies) {
      z.awake = false;
      z.baitTicks = 0;
      z.atBarricade = false;
    }
    this.startWalk();
  }

  private attractByNoise(): void {
    while (this.noise >= NOISE_THRESHOLD && this.attracted < this.stage.noiseSpawnCap) {
      this.noise -= NOISE_THRESHOLD;
      this.attracted++;
      const fromRear = this.rng.chance(REAR_SHARE_BP);
      const kind = ATTRACTED_KINDS[this.rng.int(ATTRACTED_KINDS.length)]!;
      const offset = this.rng.int(1000);
      const rear = this.rearSurvivor();
      if (fromRear && rear) {
        this.attractedRear++;
        this.spawn(kind, rear.x - REAR_SPAWN_DIST - offset, -1, true, true);
      } else {
        this.spawn(kind, SPAWN_X + offset, 1, true, true);
      }
    }
  }

  /** Noise from shots and abilities; Rato's passive lowers it, "Despistar" mutes it. */
  private makeNoise(amount: number): void {
    if (this.quietTicks > 0 || amount <= 0) return;
    this.noise += Math.max(0, mulBp(amount, BP + this.teamNoiseBp));
  }

  private kindIndex(zombieId: string): number {
    let i = this.kindIds.indexOf(zombieId);
    if (i < 0) {
      i = this.kindIds.length;
      this.kindIds.push(zombieId);
    }
    return i;
  }

  private spawn(zombieId: string, x: number, side: 1 | -1, attracted: boolean, awake: boolean): void {
    const def = this.content.zombies[zombieId];
    if (def === undefined) throw new Error(`unknown zombie: ${zombieId}`);
    const boss = def.traits.includes('boss');
    // variants: rolled only where they can appear, so map 1 of Normal keeps its seeds (doc 13, section 5)
    let variant = -1;
    const vBp = this.stage.variantBp ?? 0;
    if (vBp > 0 && !boss && this.rng.chance(vBp)) variant = this.rng.int(VARIANTS.length);
    const v = variant >= 0 ? VARIANTS[variant] : undefined;
    let hp = Math.max(1, mulBp(def.hp, this.stage.difficultyBp));
    if (v === 'resistente') hp *= 2;
    const z: ZombieRt = {
      uid: this.nextUid++,
      kind: this.kindIndex(zombieId),
      def,
      boss,
      x,
      side,
      awake,
      wave: this.wave,
      hp,
      maxHp: hp,
      damage: Math.max(1, mulBp(def.damage, this.stage.difficultyBp)),
      armor: def.armor + (v === 'encouracado' ? 50 : 0),
      speed: v === 'faminto' ? mulBp(def.speed, 14000) : def.speed,
      variant,
      lastHit: 0,
      summoned: 0,
      screams: 0,
      screamCd: 1,
      atkCd: 1,
      alive: true,
      attracted,
      burnTicks: 0,
      burnDmg: 0,
      burnSrc: -1,
      bleedTicks: 0,
      bleedDmg: 0,
      bleedSrc: -1,
      markTicks: 0,
      markBp: 0,
      bloodTicks: 0,
      bloodBp: 0,
      droneTicks: 0,
      droneBp: 0,
      groupTicks: 0,
      groupBp: 0,
      breakTicks: 0,
      breakBp: 0,
      slowTicks: 0,
      slowBp: 0,
      stunTicks: 0,
      holdTicks: 0,
      baitTicks: 0,
      baitX: 0,
      atBarricade: false,
    };
    this.zombies.push(z);
    this.emit(EV.SPAWN, z.uid, z.kind, z.x, z.hp);
    if (variant >= 0) this.emit(EV.VARIANT, z.uid, variant);
  }

  // ---------------------------------------------------------------- queries

  private awake(): ZombieRt[] {
    return this.zombies.filter((z) => z.alive && z.awake);
  }

  /** Closest awake zombie on either side, within `range`. */
  private nearestZombie(fromX: number, range: number, filter?: (z: ZombieRt) => boolean): ZombieRt | null {
    let best: ZombieRt | null = null;
    let bestDist = range + 1;
    for (const z of this.zombies) {
      if (!z.alive || !z.awake || (filter && !filter(z))) continue;
      const d = Math.abs(z.x - fromX);
      if (d < bestDist) {
        best = z;
        bestDist = d;
      }
    }
    return best;
  }

  /** Is there a fight to use an ability on? */
  private engaged(s: SurvivorRt): boolean {
    return this.phase === 'fight' && this.nearestZombie(s.x, ENGAGED_RANGE) !== null;
  }

  /** The zombie with the most others within `radius` (and how many), within `range` of x. */
  private densest(x: number, range: number, radius: number): { z: ZombieRt; count: number; boss: boolean } | null {
    let best: { z: ZombieRt; count: number; boss: boolean } | null = null;
    for (const c of this.zombies) {
      if (!c.alive || !c.awake || Math.abs(c.x - x) > range) continue;
      let count = 0;
      let boss = false;
      for (const o of this.zombies) {
        if (!o.alive || !o.awake || Math.abs(o.x - c.x) > radius) continue;
        count++;
        if (o.boss) boss = true;
      }
      if (best === null || count > best.count) best = { z: c, count, boss };
    }
    return best;
  }

  frontSurvivor(): SurvivorRt | null {
    let best: SurvivorRt | null = null;
    for (const s of this.survivors) {
      if (s.alive && (best === null || s.x > best.x)) best = s;
    }
    return best;
  }

  rearSurvivor(): SurvivorRt | null {
    let best: SurvivorRt | null = null;
    for (const s of this.survivors) {
      if (s.alive && (best === null || s.x < best.x)) best = s;
    }
    return best;
  }

  /** Who a zombie goes for: first (or last) in line, skipping anyone hiding ("Sumir"). */
  private targetFor(z: ZombieRt): SurvivorRt | null {
    let best: SurvivorRt | null = null;
    let any: SurvivorRt | null = null;
    for (const s of this.survivors) {
      if (!s.alive) continue;
      if (any === null || (z.side > 0 ? s.x > any.x : s.x < any.x)) any = s;
      if (s.hiddenTicks > 0) continue;
      if (best === null || (z.side > 0 ? s.x > best.x : s.x < best.x)) best = s;
    }
    return best ?? any;
  }

  /** Ally with the lowest life %; ties go to whoever is further ahead ("Olho clínico"). */
  private mostInjured(filter?: (a: SurvivorRt) => boolean): SurvivorRt | null {
    let target: SurvivorRt | null = null;
    let lowest = BP;
    for (const a of this.survivors) {
      if (!a.alive || a.hp >= a.stats.hp || (filter && !filter(a))) continue;
      const pct = Math.trunc((a.hp * BP) / a.stats.hp);
      if (pct < lowest || (pct === lowest && target !== null && a.x > target.x)) {
        lowest = pct;
        target = a;
      }
    }
    return target;
  }

  // --------------------------------------------------------- shared effects

  /** Adds a timed effect. The same ability on the same stat refreshes; it never stacks. */
  private addBuff(s: SurvivorRt, key: string, stat: BuffStat, value: number, ticks: number): void {
    const b = s.buffs.find((x) => x.key === key && x.stat === stat);
    if (b) {
      b.value = Math.max(b.value, value);
      b.ticks = Math.max(b.ticks, ticks);
    } else {
      s.buffs.push({ key, stat, value, ticks });
    }
  }

  private teamBuff(key: string, stat: BuffStat, value: number, ticks: number): void {
    for (const a of this.survivors) if (a.alive) this.addBuff(a, key, stat, value, ticks);
  }

  /** ↑ numbers of the kit grow with the copy (doc 09, section 6). */
  private up(s: SurvivorRt, bp: number): number {
    return mulBp(mulBp(bp, s.stats.kitScaleBp), this.boostBp);
  }

  /** Control on bosses lasts half (doc 09, scout rules). */
  private ctrl(z: ZombieRt, ticks: number): number {
    return z.boss ? ticks >> 1 : ticks;
  }

  private stun(z: ZombieRt, ticks: number): void {
    z.stunTicks = Math.max(z.stunTicks, this.ctrl(z, ticks));
  }

  private hold(z: ZombieRt, ticks: number): void {
    z.holdTicks = Math.max(z.holdTicks, this.ctrl(z, ticks));
  }

  private slow(z: ZombieRt, bp: number, ticks: number): void {
    const v = z.boss ? bp >> 1 : bp;
    if (z.slowTicks === 0 || v >= z.slowBp) z.slowBp = v;
    z.slowTicks = Math.max(z.slowTicks, this.ctrl(z, ticks));
  }

  /** Knockback; a boss is pushed half as far (control on bosses counts half). */
  private push(z: ZombieRt, dist: number): void {
    if (z.holdTicks > 0) return;
    z.x += z.side * (z.boss ? dist >> 1 : dist);
  }

  private heal(src: SurvivorRt, target: SurvivorRt, raw: number): number {
    if (!target.alive) return 0;
    const amount = Math.min(mulBp(raw, BP + this.buffOf(target, 'healRecv')), target.stats.hp - target.hp);
    if (amount <= 0) return 0;
    target.hp += amount;
    src.healingDone += amount;
    this.emit(EV.HEAL, src.idx, target.idx, amount);
    // Socorrista set: the heal also gives temporary life
    const temp = src.stats.setSpecial.healTempBp;
    if (temp) this.giveTempHp(target, Math.max(1, mulBp(amount, temp)), 100, target.stats.hp);
    return amount;
  }

  private giveTempHp(s: SurvivorRt, amount: number, ticks: number, cap = Number.MAX_SAFE_INTEGER): void {
    s.tempHp = Math.min(cap, s.tempHp + amount);
    s.tempTicks = Math.max(s.tempTicks, ticks);
  }

  private buildBarricade(src: SurvivorRt, shareBp: number): void {
    const front = this.frontSurvivor();
    if (front === null) return;
    // Obra set: the barricade has more life
    const maxHp = Math.max(1, mulBp(src.stats.abilityPower * 8, BP + (src.stats.setSpecial.barricadeBp ?? 0)));
    const prev = this.barricade;
    this.barricade = {
      x: front.x + BARRICADE_AHEAD,
      hp: Math.max(1, mulBp(maxHp, shareBp)),
      maxHp,
      src: src.idx,
      wireTicks: prev?.wireTicks ?? 0,
      wirePulse: prev?.wirePulse ?? 0,
      gargaloTicks: prev?.gargaloTicks ?? 0,
      gargaloBp: prev?.gargaloBp ?? 0,
    };
    this.emit(EV.BARRICADE, this.barricade.hp, maxHp, this.barricade.x);
  }

  private repairBarricade(src: SurvivorRt, shareBp: number): boolean {
    const b = this.barricade;
    if (b === null || b.hp >= b.maxHp) return false;
    b.hp = Math.min(b.maxHp, b.hp + mulBp(b.maxHp, shareBp));
    this.emit(EV.BARRICADE, b.hp, b.maxHp, b.x);
    void src;
    return true;
  }

  private hitBarricade(dmg: number): void {
    const b = this.barricade;
    if (b === null) return;
    b.hp -= dmg;
    if (b.hp <= 0) {
      this.emit(EV.BARRICADE, 0, b.maxHp, b.x);
      this.barricade = null;
      for (const z of this.zombies) z.atBarricade = false;
    }
  }

  /** Ground areas, the barricade's wire and the drones: once per tick. */
  private updateField(): void {
    const pulse = this.tick % PULSE === 0;
    for (const a of this.areas) {
      a.ticks--;
      if (!pulse || a.perPulse <= 0) continue;
      const src = this.survivors[a.src] ?? null;
      for (const z of this.zombies) {
        if (z.alive && z.awake && z.x >= a.x0 && z.x <= a.x1) this.damageZombie(z, a.perPulse, 0, src, HIT_FLAG.AREA, 0);
      }
    }
    this.areas = this.areas.filter((a) => a.ticks > 0);
    if (this.hazards.length) {
      for (const h of this.hazards) {
        h.ticks--;
        if (!pulse) continue;
        for (const s of this.survivors) if (s.alive && !s.stats.uniqueGear.kevlarSole && Math.abs(s.x - h.x) <= h.r) this.loseHp(s, Math.max(1, mulBp(h.perPulse, s.stats.acidTakenBp)), null);
      }
      this.hazards = this.hazards.filter((h) => h.ticks > 0);
    }
    this.smokeMissBp = 0;
    for (const a of this.areas) this.smokeMissBp = Math.max(this.smokeMissBp, a.missBp);

    const b = this.barricade;
    if (b) {
      if (b.gargaloTicks > 0) b.gargaloTicks--;
      if (b.wireTicks > 0) {
        b.wireTicks--;
        if (pulse) {
          const src = this.survivors[b.src] ?? null;
          for (const z of this.zombies) if (z.alive && z.atBarricade) this.damageZombie(z, b.wirePulse, 0, src, HIT_FLAG.AREA, 0);
        }
      }
    }
  }

  private areaSlowAt(x: number): number {
    let v = 0;
    for (const a of this.areas) if (a.slowBp > 0 && x >= a.x0 && x <= a.x1) v += a.slowBp;
    return v;
  }

  // ------------------------------------------------------------ survivor turn

  private tickSurvivor(s: SurvivorRt): void {
    if (s.buffs.length) {
      for (const b of s.buffs) b.ticks--;
      s.buffs = s.buffs.filter((b) => b.ticks > 0);
    }
    if (s.tempTicks > 0 && --s.tempTicks === 0) s.tempHp = 0;
    if (s.braceTicks > 0) s.braceTicks--;
    if (s.tauntTicks > 0) s.tauntTicks--;
    if (s.coverTicks > 0) s.coverTicks--;
    if (s.hiddenTicks > 0) s.hiddenTicks--;
    if (s.acidImmune > 0) s.acidImmune--;
    const pulse = this.tick % PULSE === 0;
    if (s.acidTicks > 0) {
      s.acidTicks--;
      if (pulse) this.loseHp(s, s.acidDmg, null);
      if (!s.alive) return;
    }
    if (s.burnTicks > 0) {
      s.burnTicks--;
      if (pulse) this.loseHp(s, s.burnDmg, null);
      if (!s.alive) return;
    }
    if (s.hots.length) {
      for (const h of s.hots) {
        h.ticks--;
        if (pulse) this.heal(this.survivors[h.src]!, s, h.perPulse);
      }
      s.hots = s.hots.filter((h) => h.ticks > 0);
    }
  }

  private actSurvivor(s: SurvivorRt): void {
    this.tickSurvivor(s);
    if (!s.alive) return;

    for (const a of s.abilities) {
      if (--a.cd <= 0) a.cd = this.useAbility(s, a) ? a.max : ABILITY_RETRY;
    }
    if (!s.alive) return;

    this.runTimed(s);

    const th = s.stats.throwable;
    if (th && --s.throwCd <= 0) s.throwCd = this.tryThrow(s) ? s.stats.throwCooldown : THROW_RETRY;

    for (const w of [s.primary, s.secondary]) {
      if (!w) continue;
      // cd counts hundredths of a tick; leftovers carry so fractional fire rates stay exact
      if (w.cd > 0) w.cd -= CT;
      if (w.reloadLeft > 0 && --w.reloadLeft === 0) w.mag = w.s.magSize;
    }

    const melee = s.stats.melee;
    if (melee) {
      if (s.meleeCd > 0) s.meleeCd--;
      const z = this.nearestZombie(s.x, melee.range);
      if (z) {
        // enemy in arm's reach: melee instead of spending ammo
        if (s.meleeCd === 0) this.meleeHit(s, z);
        return;
      }
    }

    const ready = (w: WeaponRt | null): w is WeaponRt => w !== null && w.reloadLeft === 0 && w.mag > 0;
    const w = ready(s.primary) ? s.primary : ready(s.secondary) ? s.secondary : null;
    if (w === null || w.cd > 0) return;

    const range = mulBp(w.s.range, BP + this.buffOf(s, 'range'));
    const target = this.pickTarget(s, range);
    if (target === null) return;
    this.shoot(s, w, target, range);
  }

  /** Abilities that keep working for a few seconds (turret, flamethrower, drone, "Correria"). */
  private runTimed(s: SurvivorRt): void {
    const power = s.stats.abilityPower;
    if (s.turretTicks > 0) {
      s.turretTicks--;
      if (--s.turretCd <= 0) {
        const z = this.nearestZombie(s.x, TURRET_RANGE);
        if (z) {
          this.damageZombie(z, power, 0, s, HIT_FLAG.TURRET, 0);
          s.turretCd = TURRET_INTERVAL;
        }
      }
    }
    if (s.flameTicks > 0) {
      s.flameTicks--;
      if (this.tick % PULSE === 0) {
        const front = this.frontSurvivor();
        const from = front ? front.x : s.x;
        for (const z of this.zombies) {
          if (z.alive && z.awake && z.side > 0 && z.x >= from && z.x <= from + 800) {
            this.damageZombie(z, Math.max(1, power >> 2), 0, s, HIT_FLAG.AREA | HIT_FLAG.BURN, 2000);
          }
        }
      }
    }
    if (s.droneTicks > 0 && --s.droneTicks === 0) {
      // the drone dives into the marked zombie with the most life and explodes
      let best: ZombieRt | null = null;
      for (const z of this.zombies) {
        if (z.alive && s.droneMarks.includes(z.uid) && (best === null || z.hp > best.hp)) best = z;
      }
      s.droneMarks = [];
      if (best) {
        const cx = best.x;
        this.emit(EV.EXPLODE, best.uid, cx, 400, 0);
        for (const z of this.awake()) if (Math.abs(z.x - cx) <= 400) this.damageZombie(z, power * 3, 0, s, HIT_FLAG.AREA | HIT_FLAG.BLAST, 0);
      }
    }
    if (s.rushTicks > 0) {
      s.rushTicks--;
      if (s.rushTicks % 10 === 0) {
        // rotate: the next injured ally after the last one helped
        const n = this.survivors.length;
        for (let k = 0; k < n; k++) {
          const a = this.survivors[(s.rushNext + k) % n]!;
          if (a.alive && a.hp < a.stats.hp) {
            this.heal(s, a, mulBp(s.stats.heal, 5000));
            s.rushNext = (a.idx + 1) % n;
            break;
          }
        }
      }
    }
  }

  private pickTarget(s: SurvivorRt, range: number): ZombieRt | null {
    // "Tocaia": the next shot looks for a zombie nobody hurt yet
    if (s.tocaia) {
      const fresh = this.nearestZombie(s.x, range, (z) => z.hp === z.maxHp);
      if (fresh) return fresh;
    }
    // "Limpar a frente": the zombie closest to the tank
    if (this.buffOf(s, 'clearFront') > 0) {
      const front = this.frontSurvivor();
      if (front) {
        const z = this.nearestZombie(front.x, ENGAGED_RANGE, (c) => Math.abs(c.x - s.x) <= range);
        if (z) return z;
      }
    }
    // "Mira térmica" (Protótipo assault rifle): the Bloater first, before it gets close
    if (s.primary.s.unique === 'thermal') {
      const bloater = this.nearestZombie(s.x, range, (z) => z.def.traits.includes('exploder'));
      if (bloater) return bloater;
    }
    // Kaio's "Olho treinado": bosses first, then the armored ones
    if (s.stats.survivorId === 'kaio') {
      const boss = this.nearestZombie(s.x, range, (z) => z.boss);
      if (boss) return boss;
      const armored = this.nearestZombie(s.x, range, (z) => z.armor >= 50);
      if (armored) return armored;
    }
    return this.nearestZombie(s.x, range);
  }

  private shoot(s: SurvivorRt, w: WeaponRt, first: ZombieRt, range: number): void {
    const noReload = this.buffOf(s, 'noReload') > 0;
    if (!noReload) w.mag--;
    const fireBp = BP + this.teamFireBp + this.buffOf(s, 'fire');
    w.cd += Math.max(CT / 2, Math.trunc((w.s.fireIntervalCt * BP) / fireBp));
    this.makeNoise(mulBp(w.s.noise, BP + this.buffOf(s, 'noise')));
    this.emit(EV.SHOT, s.idx, first.uid, w.slot);

    // one-shot states armed by abilities
    const forced = s.focusShots > 0;
    if (forced) s.focusShots--;
    const headshot = s.headshot;
    s.headshot = false;
    const pierce = s.pierce;
    s.pierce = false;
    const tocaia = s.tocaia && first.hp === first.maxHp;
    if (tocaia) s.tocaia = false;
    let pellets = w.s.pellets;
    let spreadArea = false;
    if (s.spread) {
      s.spread = false;
      if (pellets > 1) pellets *= 2;
      else spreadArea = true;
      this.push(first, 200);
    }
    const boost = s.boostShots > 0;
    if (boost) s.boostShots--;
    const heavyPen = s.penShots > 0;
    if (heavyPen) s.penShots--;

    let dmgBp = BP + this.buffOf(s, 'dmg') + this.buffOf(s, 'clearFront');
    if (boost) dmgBp += this.up(s, 2500);
    const pen = w.s.armorPen + this.buffOf(s, 'pen') + (heavyPen ? this.up(s, 4000) : 0);
    const critChance = w.s.critChance + this.buffOf(s, 'crit') + (w.s.unique === 'thermal' && this.stage.night ? 1000 : 0);
    const critMult = w.s.critMult + this.buffOf(s, 'critMult');
    const burnBp = w.s.burnBp + this.buffOf(s, 'burnShot');
    const splash = this.buffOf(s, 'splash');
    const suppress = this.buffOf(s, 'suppress');
    const vsBare = this.buffOf(s, 'vsUnarmored');

    let target: ZombieRt | null = first;
    for (let p = 0; p < pellets; p++) {
      if (target === null || !target.alive) {
        target = this.nearestZombie(s.x, range);
        if (target === null) break;
      }
      const crit = (forced && p === 0) || this.rng.chance(critChance);
      let raw = crit ? mulBp(w.s.damage, critMult) : w.s.damage;
      let bp = dmgBp + (vsBare > 0 && target.armor === 0 ? vsBare : 0);
      if (p === 0 && tocaia) bp += mulBp(dmgBp, this.up(s, 30000) - BP);
      raw = mulBp(raw, bp);
      const flags = crit ? HIT_FLAG.CRIT : 0;
      if (p === 0 && headshot) {
        if (!target.boss) {
          this.damageZombie(target, target.hp * 4 + 1000, BP, s, HIT_FLAG.CRIT, 0);
          continue;
        }
        raw = mulBp(raw, this.up(s, 30000));
      }
      const hit = target;
      this.damageZombie(hit, raw, pen, s, flags, burnBp);
      if (suppress > 0) this.slow(hit, suppress, 40);
      if (splash > 0 || spreadArea) {
        const radius = spreadArea ? 200 : 300;
        const share = spreadArea ? BP : splash;
        for (const o of this.awake()) {
          if (o !== hit && Math.abs(o.x - hit.x) <= radius) this.damageZombie(o, mulBp(raw, share), pen, s, HIT_FLAG.AREA, 0);
        }
      }
      if (p === 0 && !pierce && w.s.unique === 'experimental') {
        // "Munição experimental": goes on through the first zombie into the next one
        const dir = hit.x >= s.x ? 1 : -1;
        const next = this.awake()
          .filter((o) => o !== hit && (o.x - hit.x) * dir > 0 && Math.abs(o.x - s.x) <= range)
          .sort((a, b) => Math.abs(a.x - hit.x) - Math.abs(b.x - hit.x) || a.uid - b.uid)[0];
        if (next) this.damageZombie(next, raw, pen, s, flags, burnBp);
      }
      if (p === 0 && pierce) {
        // "Transfixante": goes on through the next two in line, behind the first
        const dir = hit.x >= s.x ? 1 : -1;
        const behind = this.awake()
          .filter((o) => o !== hit && (o.x - hit.x) * dir > 0 && Math.abs(o.x - s.x) <= range)
          .sort((a, b) => Math.abs(a.x - hit.x) - Math.abs(b.x - hit.x) || a.uid - b.uid)
          .slice(0, 2);
        behind.forEach((o, i) => this.damageZombie(o, mulBp(raw, i === 0 ? 7000 : 5000), pen, s, flags, burnBp));
      }
    }

    if (w.mag === 0) {
      const reloadBp = BP + this.teamReloadBp + this.buffOf(s, 'reload');
      w.reloadLeft = Math.max(1, Math.trunc((w.s.reload * BP) / reloadBp));
      this.emit(EV.RELOAD, s.idx, w.slot, w.reloadLeft);
    }
  }

  private meleeHit(s: SurvivorRt, z: ZombieRt): void {
    const melee = s.stats.melee!;
    const crit = this.rng.chance(melee.critChance);
    this.emit(EV.MELEE, s.idx, z.uid);
    let raw = crit ? melee.damage * 2 : melee.damage;
    raw = mulBp(raw, BP + this.buffOf(s, 'dmg'));
    if (s.skull) {
      // "Quebra-crânio": a common zombie under 25% dies at once; a boss takes ×3
      s.skull = false;
      if (!z.boss && z.hp * 4 < z.maxHp) raw = z.hp * 4 + 1000;
      else if (z.boss) raw *= 3;
    }
    const fx = melee.fx;
    this.damageZombie(z, raw, 0, s, HIT_FLAG.MELEE | (crit ? HIT_FLAG.CRIT : 0), fx.burnBp ?? 0);
    // the modification (doc 11, section 8)
    if (z.alive) {
      if (fx.bleedBp && (!fx.bleedOnCrit || crit)) {
        z.bleedTicks = MOD_BLEED_TICKS;
        z.bleedSrc = s.idx;
        z.bleedDmg = Math.max(z.bleedDmg, Math.max(1, Math.trunc(mulBp(raw, fx.bleedBp) / (MOD_BLEED_TICKS / PULSE))));
      }
      if (fx.slowBp) this.slow(z, fx.slowBp, 30);
      if (fx.stunBp && this.rng.chance(fx.stunBp)) this.stun(z, 10);
      if (fx.push) this.push(z, fx.push);
    }
    if (!z.alive && this.buffOf(s, 'adrenaline') > 0) this.giveTempHp(s, mulBp(s.stats.hp, 300), 120, mulBp(s.stats.hp, 2000));
    s.meleeCd = Math.max(1, Math.trunc((melee.interval * BP) / (BP + this.buffOf(s, 'meleeSpeed'))));
  }

  // --------------------------------------------------------------- abilities

  /** Runs one equipped ability. Returns false when there is nothing to use it on (it retries soon). */
  private useAbility(s: SurvivorRt, a: AbilityRt): boolean {
    // map bonus B: abilities that PROTECT +15%
    this.boostBp = this.stage.bonus === 'B' && ABILITY_BY_ID[a.id]!.tags.includes('PROTEGER') ? BP + MAP_BONUS_BP : BP;
    const ok = this.runAbility(s, a);
    this.boostBp = BP;
    return ok;
  }

  private runAbility(s: SurvivorRt, a: AbilityRt): boolean {
    if (!this.engaged(s) && a.id !== 'reanimar') return false;
    const power = mulBp(s.stats.abilityPower, this.boostBp);
    const used = (target = -1): true => {
      this.emit(EV.ABILITY, s.idx, a.index, target);
      const noise = ABILITY_BY_ID[a.id]!.noise;
      if (noise) this.makeNoise(noise);
      return true;
    };
    const near = (r: number) => this.awake().filter((z) => Math.abs(z.x - s.x) <= r);
    const S = (sec: number) => sec * TPS;

    switch (a.id) {
      // ---------------------------------------------------------------- Nery
      case 'firmar':
        if (near(1500).length === 0) return false;
        s.braceTicks = S(3);
        this.addBuff(s, a.id, 'taken', -5000, S(3));
        return used();
      case 'golpe_escudo': {
        const t = near(MELEE_CONTACT).sort((p, q) => q.hp - p.hp || p.uid - q.uid)[0];
        if (!t) return false;
        this.stun(t, 30);
        this.damageZombie(t, power, 0, s, HIT_FLAG.MELEE, 0);
        return used(t.uid);
      }
      case 'provocar':
        if (!this.zombies.some((z) => z.alive && z.awake && z.def.traits.includes('ranged'))) return false;
        s.tauntTicks = S(6);
        return used();
      case 'cobertura':
        if (!this.zombies.some((z) => z.alive && z.awake && z.def.traits.includes('ranged'))) return false;
        s.coverTicks = S(5);
        return used();
      case 'tartaruga': {
        const armor = mulBp(s.stats.armor, 2000);
        for (const o of this.survivors) if (o.alive && o !== s) this.addBuff(o, a.id, 'armor', armor, S(8));
        return used();
      }
      // --------------------------------------------------------------- Bruto
      case 'varrida': {
        const hit = near(500);
        if (hit.length === 0) return false;
        const base = s.stats.melee ? mulBp(s.stats.melee.damage, 15000) : mulBp(power, 15000);
        for (const z of hit) this.damageZombie(z, mulBp(base, BP + this.buffOf(s, 'dmg')), 0, s, HIT_FLAG.MELEE | HIT_FLAG.AREA, 0);
        return used();
      }
      case 'quebra_cranio':
        if (s.skull || !s.stats.melee) return false;
        s.skull = true;
        return used();
      case 'furia':
        if (near(1000).length === 0) return false;
        this.addBuff(s, a.id, 'meleeSpeed', 4000, S(6));
        this.addBuff(s, a.id, 'taken', 1500, S(6));
        return used();
      case 'adrenalina':
        if (near(1000).length === 0 || !s.stats.melee) return false;
        this.addBuff(s, a.id, 'adrenaline', 1, S(6));
        return used();
      case 'rasteira': {
        const hit = near(MELEE_CONTACT).slice(0, 3);
        if (hit.length === 0) return false;
        for (const z of hit) this.stun(z, 20);
        return used();
      }
      // --------------------------------------------------------------- Graça
      case 'empurrao': {
        const hit = near(600);
        if (hit.length === 0) return false;
        for (const z of hit) {
          this.push(z, 400);
          this.stun(z, 10);
          this.damageZombie(z, power * 2, 0, s, HIT_FLAG.MELEE, 0);
        }
        this.repairBarricade(s, 500);
        return used();
      }
      case 'reforco':
        if (!this.repairBarricade(s, 2500)) return false;
        return used();
      case 'arame': {
        const b = this.barricade;
        if (b === null) return false;
        b.wireTicks = S(8);
        b.wirePulse = Math.max(1, Math.trunc(mulBp(power, 2000) / (TPS / PULSE)));
        return used();
      }
      case 'gargalo': {
        const b = this.barricade;
        if (b === null || !this.zombies.some((z) => z.alive && z.atBarricade)) return false;
        b.gargaloTicks = S(8);
        b.gargaloBp = Math.max(b.gargaloBp, this.up(s, 2000));
        return used();
      }
      case 'segunda_linha':
        if (this.barricade !== null) return false;
        this.buildBarricade(s, 5000);
        return used();
      // ---------------------------------------------------------------- Kaio
      case 'foco':
        if (this.nearestZombie(s.x, s.primary.s.range) === null) return false;
        s.focusShots = 3;
        return used();
      case 'tiro_cabeca':
        if (s.headshot || this.nearestZombie(s.x, s.primary.s.range) === null) return false;
        s.headshot = true;
        return used();
      case 'ponto_fraco': {
        const t = near(s.primary.s.range).sort((p, q) => q.armor - p.armor || q.hp - p.hp || p.uid - q.uid)[0];
        if (!t || t.armor === 0) return false;
        t.breakTicks = S(6);
        t.breakBp = Math.min(BP, Math.max(t.breakBp, this.up(s, 5000)));
        return used(t.uid);
      }
      case 'respirar':
        this.addBuff(s, a.id, 'range', 5000, S(5));
        this.addBuff(s, a.id, 'dmg', this.up(s, 2000), S(5));
        return used();
      case 'transfixante':
        if (s.pierce || near(s.primary.s.range).length < 2) return false;
        s.pierce = true;
        return used();
      // ---------------------------------------------------------------- Duda
      case 'rajada':
        this.addBuff(s, a.id, 'fire', this.up(s, 5000), S(3));
        return used();
      case 'recarga_tatica': {
        const w = s.primary;
        if (w.mag === w.s.magSize && w.reloadLeft === 0) return false;
        w.mag = w.s.magSize;
        w.reloadLeft = 0;
        s.boostShots = 5;
        return used();
      }
      case 'limpar_frente':
        this.addBuff(s, a.id, 'clearFront', this.up(s, 3000), S(4));
        return used();
      case 'supressao':
        this.addBuff(s, a.id, 'suppress', this.up(s, 3000), S(4));
        return used();
      case 'pente_extra':
        this.teamBuff(a.id, 'reload', this.up(s, 2000), S(8));
        return used();
      // ---------------------------------------------------------------- Tião
      case 'espalhar':
        if (s.spread) return false;
        s.spread = true;
        return used();
      case 'chumbo_grosso':
        if (s.penShots > 0) return false;
        s.penShots = s.primary.s.magSize;
        return used();
      case 'varrer_rua':
        this.addBuff(s, a.id, 'splash', this.up(s, 4000), S(4));
        return used();
      case 'fogo_continuo':
        this.addBuff(s, a.id, 'noReload', 1, S(5));
        return used();
      case 'sem_economia':
        this.addBuff(s, a.id, 'fire', this.up(s, 4000), S(6));
        this.addBuff(s, a.id, 'noise', BP, S(6));
        return used();
      // ---------------------------------------------------------------- Cida
      case 'curativo': {
        const t = this.mostInjured();
        if (!t) return false;
        this.heal(s, t, s.stats.heal);
        return used(t.idx);
      }
      case 'sutura': {
        const t = this.mostInjured();
        if (!t) return false;
        this.heal(s, t, s.stats.heal * 4);
        return used(t.idx);
      }
      case 'triagem': {
        const low = this.survivors.filter((o) => o.alive && o.hp * 2 < o.stats.hp);
        if (low.length === 0) return false;
        for (const o of low) this.heal(s, o, mulBp(s.stats.heal, 15000));
        return used();
      }
      case 'calma': {
        const t = this.mostInjured();
        if (!t) return false;
        this.addBuff(t, a.id, 'taken', -this.up(s, 3000), S(6));
        return used(t.idx);
      }
      case 'soro':
        if (!this.mostInjured()) return false;
        this.teamBuff(a.id, 'healRecv', this.up(s, 2500), S(8));
        return used();
      // ------------------------------------------------------------- Jéssica
      case 'primeiros_socorros': {
        const t = this.mostInjured();
        if (!t) return false;
        this.heal(s, t, mulBp(s.stats.heal, 6000));
        return used(t.idx);
      }
      case 'correria':
        if (!this.mostInjured()) return false;
        s.rushTicks = S(4);
        return used();
      case 'torniquete': {
        const t = this.mostInjured();
        if (!t) return false;
        this.giveTempHp(t, s.stats.heal * 3, S(5));
        t.acidTicks = 0;
        t.burnTicks = 0;
        return used(t.idx);
      }
      case 'estabilizar':
        if (s.stabilize) return false;
        s.stabilize = true;
        return used();
      case 'reanimar': {
        const down = this.survivors.find((o) => !o.alive);
        if (!down || this.phase !== 'fight') return false;
        down.alive = true;
        down.hp = Math.max(1, Math.min(down.stats.hp, mulBp(down.stats.hp, this.up(s, 3000))));
        down.acidTicks = 0;
        down.burnTicks = 0;
        down.buffs = [];
        this.emit(EV.REVIVE, down.idx, down.hp);
        return used(down.idx);
      }
      // ------------------------------------------------------------- Osvaldo
      case 'analgesico': {
        const t = this.mostInjured();
        if (!t) return false;
        this.hot(s, t, s.stats.heal * 4, S(6));
        return used(t.idx);
      }
      case 'polivitaminico':
        if (!this.mostInjured()) return false;
        for (const o of this.survivors) if (o.alive) this.hot(s, o, s.stats.heal * 2, S(8));
        return used();
      case 'estimulante':
        this.teamBuff(a.id, 'dmg', this.up(s, 1000), S(8));
        return used();
      case 'anti_inflamatorio':
        this.teamBuff(a.id, 'taken', -this.up(s, 1000), S(8));
        return used();
      case 'antibiotico':
        if (!this.zombies.some((z) => z.alive && z.awake && z.def.traits.includes('ranged')) && !this.survivors.some((o) => o.acidTicks > 0 || o.burnTicks > 0)) return false;
        for (const o of this.survivors) {
          o.acidTicks = 0;
          o.burnTicks = 0;
          if (o.alive) o.acidImmune = S(6);
        }
        return used();
      // ---------------------------------------------------------------- Tina
      case 'torreta':
        if (this.nearestZombie(s.x, TURRET_RANGE) === null) return false;
        s.turretTicks = TURRET_DURATION;
        s.turretCd = 0;
        return used();
      case 'solda_placa':
        this.teamBuff(a.id, 'armor', this.up(s, 15 * BP) / BP, S(8));
        return used();
      case 'reparo': {
        if (this.repairBarricade(s, 2000)) return used();
        const front = this.frontSurvivor();
        if (!front) return false;
        this.giveTempHp(front, power * 3, S(8));
        return used(front.idx);
      }
      case 'armadilha': {
        const front = this.frontSurvivor();
        if (!front) return false;
        const cx = front.x + 1000;
        this.areas.push({ kind: 'nails', x0: cx - 200, x1: cx + 200, ticks: S(8), slowBp: this.up(s, 3000), perPulse: Math.max(1, Math.trunc(mulBp(power, 5000) / (TPS / PULSE))), missBp: 0, src: s.idx });
        return used();
      }
      case 'lanca_chamas': {
        const front = this.frontSurvivor();
        if (!front || !this.awake().some((z) => z.side > 0 && z.x - front.x <= 800)) return false;
        s.flameTicks = S(3);
        return used();
      }
      // --------------------------------------------------------------- Valdir
      case 'mun_perfurante':
        this.teamBuff(a.id, 'pen', this.up(s, 3000), S(8));
        return used();
      case 'mun_incendiaria':
        this.teamBuff(a.id, 'burnShot', this.up(s, 3000), S(8));
        return used();
      case 'ponta_oca':
        this.teamBuff(a.id, 'vsUnarmored', this.up(s, 1500), S(8));
        return used();
      case 'carregador_cheio': {
        const low = this.survivors.some((o) => o.alive && [o.primary, o.secondary].some((w) => w && (w.reloadLeft > 0 || w.mag * 2 < w.s.magSize)));
        if (!low) return false;
        for (const o of this.survivors) {
          if (!o.alive) continue;
          for (const w of [o.primary, o.secondary]) {
            if (!w) continue;
            w.mag = w.s.magSize;
            w.reloadLeft = 0;
          }
        }
        return used();
      }
      case 'caixa_granada': {
        const waiting = this.survivors.filter((o) => o.alive && o.stats.throwable && o.throwCd > 40);
        if (waiting.length === 0) return false;
        for (const o of waiting) o.throwCd = 1;
        return used();
      }
      // ---------------------------------------------------------------- Cris
      case 'coordenar':
        this.teamBuff(a.id, 'crit', this.up(s, 1000), S(8));
        this.teamBuff(a.id, 'critMult', this.up(s, 1500), S(8));
        return used();
      case 'ritmo':
        this.teamBuff(a.id, 'fire', this.up(s, 1200), S(8));
        return used();
      case 'frequencia': {
        let any = false;
        for (const o of this.survivors) {
          if (!o.alive || o === s) continue;
          for (const x of o.abilities) {
            if (x.cd > ABILITY_RETRY) {
              x.cd = Math.max(1, x.cd - S(3));
              any = true;
            }
          }
        }
        return any ? used() : false;
      }
      case 'drone': {
        const top = this.awake()
          .filter((z) => Math.abs(z.x - s.x) <= MARK_RANGE)
          .sort((p, q) => q.hp - p.hp || p.uid - q.uid)
          .slice(0, 3);
        if (top.length === 0) return false;
        for (const z of top) {
          z.droneTicks = S(6);
          z.droneBp = Math.max(z.droneBp, this.up(s, 1000));
        }
        s.droneMarks = top.map((z) => z.uid);
        s.droneTicks = S(6);
        return used(top[0]!.uid);
      }
      case 'abaixa':
        this.teamBuff(a.id, 'taken', -this.up(s, 2000), S(4));
        return used();
      // ---------------------------------------------------------------- Rato
      case 'marcar': {
        const t = near(MARK_RANGE).sort((p, q) => q.hp - p.hp || p.uid - q.uid)[0];
        if (!t) return false;
        t.markTicks = S(5);
        t.markBp = Math.max(t.markBp, this.up(s, 2500));
        this.slow(t, this.up(s, 3500), S(5));
        return used(t.uid);
      }
      case 'isca': {
        const front = this.frontSurvivor();
        if (!front) return false;
        const bx = front.x + 4000;
        const lured = this.awake().filter((z) => !z.boss && z.side > 0 && Math.abs(z.x - bx) <= 1500);
        if (lured.length === 0) return false;
        for (const z of lured) {
          z.baitX = bx;
          z.baitTicks = S(4);
        }
        return used();
      }
      case 'despistar':
        this.quietTicks = Math.max(this.quietTicks, S(6));
        return used();
      case 'encurralar': {
        const d = this.densest(s.x, MARK_RANGE, 300);
        if (!d || d.count < 2) return false;
        for (const z of this.awake()) {
          if (Math.abs(z.x - d.z.x) > 300) continue;
          z.groupTicks = S(6);
          z.groupBp = Math.max(z.groupBp, this.up(s, 3000));
        }
        return used(d.z.uid);
      }
      case 'sumir':
        if (s.hp * 10 >= s.stats.hp * 3) return false;
        s.hiddenTicks = S(4);
        return used();
      // ---------------------------------------------------------------- Iara
      case 'cao': {
        const t = this.awake()
          .filter((z) => Math.abs(z.x - s.x) <= MARK_RANGE)
          .sort((p, q) => q.speed - p.speed || Math.abs(p.x - s.x) - Math.abs(q.x - s.x) || p.uid - q.uid)[0];
        if (!t) return false;
        this.hold(t, S(3));
        return used(t.uid);
      }
      case 'flecha_perna': {
        const t = this.nearestZombie(s.x, s.primary.s.range);
        if (!t) return false;
        this.slow(t, this.up(s, 6000), S(4));
        return used(t.uid);
      }
      case 'rastro': {
        const t = this.nearestZombie(s.x, s.primary.s.range);
        if (!t) return false;
        t.bleedTicks = S(4);
        t.bleedDmg = Math.max(t.bleedDmg, Math.max(1, Math.trunc(mulBp(power, 5000) / (TPS / PULSE))));
        t.bleedSrc = s.idx;
        t.bloodTicks = S(4);
        t.bloodBp = Math.max(t.bloodBp, this.up(s, 1500));
        return used(t.uid);
      }
      case 'tocaia':
        if (s.tocaia || this.nearestZombie(s.x, s.primary.s.range, (z) => z.hp === z.maxHp) === null) return false;
        s.tocaia = true;
        return used();
      case 'matilha': {
        const front = this.frontSurvivor();
        if (!front) return false;
        const lead = this.awake()
          .filter((z) => z.side > 0)
          .sort((p, q) => p.x - q.x || p.uid - q.uid)
          .slice(0, 3);
        if (lead.length === 0) return false;
        for (const z of lead) this.hold(z, S(3));
        return used();
      }
      // ------------------------------------------------------------------ Zé
      case 'rojao': {
        const t = this.nearestZombie(s.x, 9000, (z) => z.side > 0);
        if (!t) return false;
        this.damageZombie(t, power * 4, 0, s, HIT_FLAG.BLAST, 0);
        const cx = t.x;
        this.emit(EV.EXPLODE, t.uid, cx, 300, 0);
        for (const z of this.awake()) if (Math.abs(z.x - cx) <= 300) this.damageZombie(z, power * 2, 0, s, HIT_FLAG.AREA | HIT_FLAG.BLAST, 0);
        return used(t.uid);
      }
      case 'bomba_luz': {
        const d = this.densest(s.x, 6000, 900);
        if (!d || (d.count < 2 && !d.boss)) return false;
        const cx = d.z.x;
        for (const z of this.awake()) if (Math.abs(z.x - cx) <= 900) this.stun(z, S(2));
        this.emit(EV.THROW, s.idx, cx, THROW.flashbang);
        return used();
      }
      case 'traque': {
        const d = this.densest(s.x, 6000, 300);
        if (!d) return false;
        const cx = d.z.x;
        this.areas.push({ kind: 'firecracker', x0: cx - 300, x1: cx + 300, ticks: S(6), slowBp: this.up(s, 2500), perPulse: Math.max(1, Math.trunc(mulBp(power, 3000) / (TPS / PULSE))), missBp: 0, src: s.idx });
        return used();
      }
      case 'fumaca': {
        const front = this.frontSurvivor();
        if (!front || !this.zombies.some((z) => z.alive && z.awake && z.side > 0)) return false;
        this.areas.push({ kind: 'smoke', x0: front.x, x1: front.x + 600, ticks: S(5), slowBp: 1500, perPulse: 0, missBp: Math.min(BP, this.up(s, 5000)), src: s.idx });
        return used();
      }
      case 'sao_joao': {
        const d = this.densest(s.x, 8000, 1000);
        if (!d || d.count < 2) return false;
        const cx = d.z.x;
        this.areas.push({ kind: 'party', x0: cx - 1000, x1: cx + 1000, ticks: S(4), slowBp: 0, perPulse: Math.max(1, Math.trunc(mulBp(power, 8000) / (TPS / PULSE))), missBp: 0, src: s.idx });
        return used();
      }
    }
    return false;
  }

  /** Healing over time (Seu Osvaldo): lasts 30% longer; stacks with other sources. */
  private hot(src: SurvivorRt, target: SurvivorRt, total: number, ticks: number): void {
    const dur = mulBp(ticks, 13000);
    const pulses = Math.max(1, Math.trunc(dur / PULSE));
    target.hots.push({ src: src.idx, perPulse: Math.max(1, Math.trunc(total / pulses)), ticks: dur });
  }

  private tryThrow(s: SurvivorRt): boolean {
    const th = s.stats.throwable!;
    const d = this.densest(s.x, th.range, th.radius);
    // Zé's "Pavio curto": throws at 2 grouped zombies (the others wait for 3)
    const min = s.stats.survivorId === 'ze' ? 2 : 3;
    if (d === null || (d.count < min && !d.boss)) return false;

    const cx = d.z.x;
    this.emit(EV.THROW, s.idx, cx, THROW[th.kind]);
    for (const z of this.zombies) {
      if (!z.alive || !z.awake || Math.abs(z.x - cx) > th.radius) continue;
      switch (th.kind) {
        case 'grenade':
          this.damageZombie(z, th.damage, 3000, s, HIT_FLAG.BLAST, 0);
          break;
        case 'molotov': {
          const perPulse = Math.max(1, Math.trunc(th.damage / (BURN_DURATION / PULSE)));
          if (perPulse >= z.burnDmg || z.burnTicks === 0) {
            z.burnDmg = perPulse;
            z.burnSrc = s.idx;
          }
          z.burnTicks = BURN_DURATION;
          break;
        }
        case 'flashbang':
          this.stun(z, th.stun);
          this.damageZombie(z, th.damage, 0, s, HIT_FLAG.BLAST, 0);
          break;
      }
    }
    return true;
  }

  private damageZombie(z: ZombieRt, raw: number, armorPen: number, src: SurvivorRt | null, flags: number, burnBp: number): void {
    if (!z.alive) return;
    const armor = z.breakTicks > 0 ? mulBp(z.armor, BP - z.breakBp) : z.armor;
    let dmg = mitigate(raw, armor, armorPen);
    // resistant to fire (never immune): the Carbonizado and the fire bosses
    const fireBp = z.def.fireTakenBp;
    if (fireBp !== undefined) {
      if (flags & HIT_FLAG.BURN) dmg = Math.max(1, mulBp(dmg, fireBp));
      if (burnBp > 0) burnBp = mulBp(burnBp, fireBp);
    }
    z.lastHit = this.tick;
    let extra = 0;
    if (z.markTicks > 0) extra += z.markBp;
    if (z.bloodTicks > 0) extra += z.bloodBp;
    if (z.droneTicks > 0) extra += z.droneBp;
    if (flags & (HIT_FLAG.AREA | HIT_FLAG.BLAST | HIT_FLAG.BURN)) {
      if (z.groupTicks > 0) extra += z.groupBp;
      const b = this.barricade;
      if (b && b.gargaloTicks > 0 && z.atBarricade) extra += b.gargaloBp;
    }
    if (extra > 0) dmg += mulBp(dmg, extra);
    z.hp -= dmg;
    if (src) src.damageDone += dmg;
    this.emit(EV.HIT, src ? src.idx : -1, z.uid, dmg, flags);

    if (burnBp > 0) {
      const perPulse = Math.max(1, Math.trunc(mulBp(dmg, burnBp) / (BURN_DURATION / PULSE)));
      if (perPulse >= z.burnDmg || z.burnTicks === 0) {
        z.burnDmg = perPulse;
        z.burnSrc = src ? src.idx : -1;
      }
      z.burnTicks = BURN_DURATION;
    }

    if (z.hp <= 0) this.killZombie(z, src);
    else if (z.def.summon) this.summonCheck(z);
  }

  /** Paciente Zero: calls a band each time it loses 25% of its life. */
  private summonCheck(z: ZombieRt): void {
    const sm = z.def.summon!;
    while (z.summoned < 3 && z.hp * 4 <= z.maxHp * (3 - z.summoned)) {
      z.summoned++;
      for (let i = 0; i < sm.count; i++) this.spawn(sm.zombie, z.x + 150 + i * 120, z.side, false, true);
    }
  }

  private killZombie(z: ZombieRt, src: SurvivorRt | null): void {
    z.alive = false;
    z.hp = 0;
    this.kills++;
    this.killsByKind.set(z.kind, (this.killsByKind.get(z.kind) ?? 0) + 1);
    if (src) src.kills++;
    this.emit(EV.KILL, src ? src.idx : -1, z.uid, z.kind);
    if (z.variant >= 0) this.variantKills++;
    // the Hemorrágico leaves a puddle, the Putrefato a cloud of gas
    const putrid = z.variant >= 0 && VARIANTS[z.variant] === 'putrefato';
    if (z.def.traits.includes('pool') || putrid) {
      const kind = putrid ? 'gas' : 'pool';
      const h: Hazard = {
        kind,
        x: z.x,
        r: kind === 'gas' ? GAS_RADIUS : POOL_RADIUS,
        ticks: HAZARD_TICKS,
        perPulse: Math.max(1, Math.trunc(mulBp(z.damage, HAZARD_SHARE_BP) / (HAZARD_TICKS / PULSE))),
      };
      this.hazards.push(h);
      this.emit(EV.HAZARD, h.x, h.r, h.ticks, kind === 'gas' ? 1 : 0);
    }

    if (z.def.traits.includes('exploder')) {
      // shot before reaching the squad: blast hurts the horde instead
      this.emit(EV.EXPLODE, z.uid, z.x, EXPLODER_ZOMBIE_RADIUS, 0);
      for (const o of this.zombies) {
        if (o.alive && o.awake && Math.abs(o.x - z.x) <= EXPLODER_ZOMBIE_RADIUS) {
          this.damageZombie(o, z.damage * 4, 0, src, HIT_FLAG.BLAST, 0);
        }
      }
    }
  }

  // -------------------------------------------------------------- zombie turn

  /** Damage over time on a zombie (burn, bleed). Returns false if it died. */
  private dot(z: ZombieRt, kind: 'burn' | 'bleed'): boolean {
    const ticks = kind === 'burn' ? z.burnTicks : z.bleedTicks;
    if (ticks <= 0) return true;
    const left = ticks - 1;
    if (kind === 'burn') z.burnTicks = left;
    else z.bleedTicks = left;
    if (left % PULSE !== 0) return true;
    const srcIdx = kind === 'burn' ? z.burnSrc : z.bleedSrc;
    const dmg = kind === 'burn' ? z.burnDmg : z.bleedDmg;
    const src = srcIdx >= 0 ? (this.survivors[srcIdx] ?? null) : null;
    z.hp -= dmg;
    z.lastHit = this.tick;
    if (src) src.damageDone += dmg;
    this.emit(EV.HIT, srcIdx, z.uid, dmg, HIT_FLAG.BURN);
    if (z.hp <= 0) {
      this.killZombie(z, src);
      return false;
    }
    return true;
  }

  private actZombie(z: ZombieRt): void {
    if (!this.dot(z, 'burn') || !this.dot(z, 'bleed')) return;
    if (z.def.regen && z.hp < z.maxHp && this.tick - z.lastHit >= REGEN_DELAY && this.tick % PULSE === 0) {
      z.hp = Math.min(z.maxHp, z.hp + Math.max(1, mulBp(z.maxHp, REGEN_BP_PER_PULSE)));
    }
    // the Tocha: aura of fire (every 2 s)
    if (z.def.fireAura && this.tick % FIRE_AURA_EVERY === 0) {
      for (const s of this.survivors) if (s.alive && Math.abs(s.x - z.x) <= z.def.fireAura) this.ignite(s, z.damage);
    }
    if (z.markTicks > 0 && --z.markTicks === 0) z.markBp = 0;
    if (z.bloodTicks > 0 && --z.bloodTicks === 0) z.bloodBp = 0;
    if (z.droneTicks > 0 && --z.droneTicks === 0) z.droneBp = 0;
    if (z.groupTicks > 0 && --z.groupTicks === 0) z.groupBp = 0;
    if (z.breakTicks > 0 && --z.breakTicks === 0) z.breakBp = 0;
    if (z.slowTicks > 0 && --z.slowTicks === 0) z.slowBp = 0;
    if (z.holdTicks > 0) {
      z.holdTicks--;
      return;
    }
    if (z.stunTicks > 0) {
      z.stunTicks--;
      return;
    }

    const slowBp = clamp((z.slowTicks > 0 ? z.slowBp : 0) + this.areaSlowAt(z.x), 0, MAX_SLOW_BP);
    const speed = Math.max(1, mulBp(z.speed, BP - slowBp));

    // Rato's radio: walk to it, wait there
    if (z.baitTicks > 0) {
      if (Math.abs(z.x - z.baitX) > speed) {
        z.x += z.x < z.baitX ? speed : -speed;
      } else {
        z.x = z.baitX;
        z.baitTicks--;
      }
      return;
    }

    // the Screamer stops at 60 m and screams a few times before it walks in
    if (z.def.traits.includes('screamer') && z.screams < SCREAMS && z.side > 0) {
      const front = this.frontSurvivor();
      if (front && z.x - front.x <= SCREAM_DIST) {
        if (--z.screamCd <= 0) {
          z.screamCd = SCREAM_EVERY;
          z.screams++;
          if (this.quietTicks === 0) this.noise += SCREAM_NOISE;
          this.emit(EV.SCREAM, z.uid);
        }
        return;
      }
    }

    // Graça's barricade stops the common zombies from the front; the Spitter shoots over it
    const bar = this.barricade;
    const ranged = z.def.traits.includes('ranged');
    if (bar && z.side > 0 && !ranged && z.x > bar.x) {
      const reach = Math.max(150, z.def.range);
      if (z.x - bar.x > reach) {
        z.atBarricade = false;
        z.x = Math.max(bar.x + 1, z.x - speed);
        return;
      }
      z.atBarricade = true;
      if (z.def.traits.includes('exploder')) {
        z.alive = false;
        z.hp = 0;
        this.emit(EV.EXPLODE, z.uid, z.x, EXPLODER_SURVIVOR_RADIUS, 0);
        this.hitBarricade(z.damage);
        return;
      }
      if (--z.atkCd > 0) return;
      z.atkCd = z.def.attackInterval;
      this.hitBarricade(z.damage);
      return;
    }
    z.atBarricade = false;

    // front zombies go for the first in line, rear ones for the last one standing
    const target = this.targetFor(z);
    if (target === null) return;

    if ((z.x - target.x) * z.side > z.def.range) {
      z.x = z.side > 0 ? Math.max(target.x, z.x - speed) : Math.min(target.x, z.x + speed);
      return;
    }

    if (z.def.traits.includes('exploder')) {
      z.alive = false;
      z.hp = 0;
      this.emit(EV.EXPLODE, z.uid, z.x, EXPLODER_SURVIVOR_RADIUS, 1);
      for (const s of this.survivors) {
        if (s.alive && Math.abs(z.x - s.x) <= EXPLODER_SURVIVOR_RADIUS) this.damageSurvivor(s, mulBp(z.damage, s.stats.fireTakenBp), z);
      }
      return;
    }

    if (--z.atkCd > 0) return;
    z.atkCd = z.def.attackInterval;

    let victim = target;
    if (ranged) {
      // smoke in front: the Spitter misses
      if (this.smokeMissBp > 0 && this.rng.chance(this.smokeMissBp)) return;
      const alive = this.survivors.filter((s) => s.alive && s.hiddenTicks === 0);
      const pool = alive.length ? alive : this.survivors.filter((s) => s.alive);
      victim = pool[this.rng.int(pool.length)]!;
      const taunt = this.survivors.find((s) => s.alive && s.tauntTicks > 0);
      if (taunt) victim = taunt;
      else {
        const cover = this.survivors.find((s) => s.alive && s.coverTicks > 0 && s !== victim);
        if (cover && this.rng.chance(5000)) victim = cover;
      }
    }
    this.damageSurvivor(victim, z.damage, z);
  }

  private damageSurvivor(s: SurvivorRt, raw: number, z: ZombieRt): void {
    // "Placa cerâmica" (Protótipo plate vest): the first hit of each zombie does nothing
    if (s.stats.uniqueGear.ceramic && !s.ceramicHit.has(z.uid)) {
      s.ceramicHit.add(z.uid);
      this.emit(EV.Z_ATTACK, z.uid, s.idx, 0);
      return;
    }
    const melee = !z.def.traits.includes('ranged') && !z.def.traits.includes('exploder');
    // Nery's "Treino de choque": 10% to block a melee hit
    if (melee && s.stats.survivorId === 'nery' && this.rng.chance(1000)) {
      this.emit(EV.Z_ATTACK, z.uid, s.idx, 0);
      return;
    }
    const armor = s.stats.armor + this.buffOf(s, 'armor');
    let dmg = mitigate(raw, armor, 0);
    const taken = this.buffOf(s, 'taken');
    if (taken !== 0) dmg = Math.max(1, mulBp(dmg, Math.max(1000, BP + taken)));
    if (melee && s.braceTicks > 0) this.stun(z, 6);
    this.emit(EV.Z_ATTACK, z.uid, s.idx, dmg);
    // the Spitter's acid keeps burning, ignoring armor
    if (z.def.traits.includes('ranged') && s.acidImmune === 0) {
      const perPulse = Math.max(1, Math.trunc(mulBp(mulBp(raw, ACID_SHARE_BP), s.stats.acidTakenBp) / (ACID_TICKS / PULSE)));
      s.acidDmg = s.acidTicks > 0 ? Math.max(s.acidDmg, perPulse) : perPulse;
      s.acidTicks = ACID_TICKS;
    }
    if (melee && z.def.traits.includes('igniter')) this.ignite(s, raw);
    this.loseHp(s, dmg, z);
  }

  /** Sets a survivor on fire: 30% of `raw` again over 3 s, ignoring armor. */
  private ignite(s: SurvivorRt, raw: number): void {
    if (s.stats.setSpecial.burnImmune) return;
    const perPulse = Math.max(1, Math.trunc(mulBp(mulBp(raw, SURVIVOR_BURN_BP), s.stats.fireTakenBp) / (SURVIVOR_BURN_TICKS / PULSE)));
    s.burnDmg = s.burnTicks > 0 ? Math.max(s.burnDmg, perPulse) : perPulse;
    s.burnTicks = SURVIVOR_BURN_TICKS;
  }

  /** Temporary life absorbs first; then life. Handles "Estabilizar" and going down. */
  private loseHp(s: SurvivorRt, amount: number, z: ZombieRt | null): void {
    let dmg = amount;
    if (s.tempHp > 0) {
      const absorbed = Math.min(s.tempHp, dmg);
      s.tempHp -= absorbed;
      dmg -= absorbed;
    }
    s.hp -= dmg;
    s.damageTaken += amount;
    if (s.hp > 0) return;
    const medic = this.survivors.find((m) => m.alive && m.stabilize);
    if (medic) {
      medic.stabilize = false;
      s.hp = 1;
      this.addBuff(s, 'estabilizar', 'taken', -5000, 40);
      this.emit(EV.ABILITY, medic.idx, abilityIndex('estabilizar'), s.idx);
      return;
    }
    s.hp = 0;
    s.alive = false;
    s.turretTicks = 0;
    s.flameTicks = 0;
    s.rushTicks = 0;
    s.tempHp = 0;
    s.hots = [];
    s.burnTicks = 0;
    this.emit(EV.DOWN, s.idx, z ? z.uid : -1);
  }
}

/** Headless run, used by the server to validate a client-reported fight. */
export function runBattle(content: Content, input: BattleInput, opts: BattleOptions = {}): BattleResult {
  return new Battle(content, input, opts).runToEnd();
}
