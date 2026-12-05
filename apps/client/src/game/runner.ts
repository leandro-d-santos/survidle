/**
 * Drives battles against the wall clock at 20 ticks/s.
 *
 * - Runs on setInterval, not requestAnimationFrame, so the fight keeps going
 *   while the canvas is hidden (numbers mode, bar mode, background tab).
 * - Browsers throttle timers in background tabs; each pump catches up on every
 *   tick that should have happened (the sim is cheap: ~0.5 ms per whole fight).
 * - Time comes from the game clock (`clock.ts`), which the test speed can run
 *   ahead of the real one.
 * - Gaps over 10 minutes (laptop asleep, app suspended) are not simulated:
 *   the runner starts a fresh battle and reports the gap for offline rewards.
 */
import { Battle, CONTENT, EV, NOISE_THRESHOLD, TICK_MS, TPS } from '@survidle/sim';
import type { BattleEvent, BattleInput, BattleResult, Phase, WaveMold } from '@survidle/sim';
import { gamePerfNow, getSpeed } from './clock.ts';
import { MOLD_NAMES, ROLE_NAMES } from './labels.ts';

const INTERMISSION_MS = 1500;
const MAX_TICKS_PER_PUMP = 20_000;
const LONG_GAP_TICKS = 10 * 60 * TPS;
const DPS_WINDOW_TICKS = 5 * TPS;
const LOG_SIZE = 8;

export interface RunnerHooks {
  nextInput(): BattleInput;
  onEnd(result: BattleResult): void;
  onBattleStart?(battle: Battle): void;
  /** `live` is false while catching up, so the renderer can skip effects */
  onEvents?(events: BattleEvent[], battle: Battle, live: boolean): void;
  onLongGap?(ms: number): void;
}

export interface SurvivorHud {
  name: string;
  role: string;
  hp: number;
  maxHp: number;
  alive: boolean;
  weapon: string;
  mag: number;
  magSize: number;
  reloading: boolean;
}

export interface Hud {
  stageName: string;
  street: string;
  phase: Phase;
  /** 0-based wave being fought (or walked to) */
  wave: number;
  molds: WaveMold[];
  /** "Caminhando até os próximos zumbis" / "Onda 3/5" / "Chefe!" */
  status: string;
  seconds: number;
  kills: number;
  zombies: number;
  boss: { name: string; hp: number; maxHp: number } | null;
  noisePct: number;
  attracted: number;
  dps: number;
  survivors: SurvivorHud[];
  log: string[];
  intermission: boolean;
}

export class BattleRunner {
  battle: Battle | null = null;
  private readonly hooks: RunnerHooks;
  private base = 0;
  private endAt = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private hits: { t: number; dmg: number }[] = [];
  private log: string[] = [];

  constructor(hooks: RunnerHooks) {
    this.hooks = hooks;
  }

  start(): void {
    if (this.timer !== undefined) return;
    this.begin(gamePerfNow());
    this.timer = setInterval(() => this.pump(), TICK_MS);
  }

  stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  /** Abandon the current fight (no reward) and start a new one now. */
  restart(): void {
    this.begin(gamePerfNow());
  }

  pump(): void {
    const now = gamePerfNow();
    let budget = MAX_TICKS_PER_PUMP;

    while (budget > 0 && this.battle) {
      const b = this.battle;

      if (b.done) {
        if (now - this.endAt < INTERMISSION_MS) break;
        const startAt = this.endAt + INTERMISSION_MS;
        if (now - startAt > LONG_GAP_TICKS * TICK_MS) {
          this.hooks.onLongGap?.(now - startAt);
          this.begin(now);
        } else {
          this.begin(startAt);
        }
        continue;
      }

      const due = Math.floor((now - this.base) / TICK_MS) - b.tick;
      if (due <= 0) break;
      if (due > LONG_GAP_TICKS) {
        this.hooks.onLongGap?.(due * TICK_MS);
        this.begin(now);
        continue;
      }

      const n = Math.min(due, budget);
      budget -= n;
      for (let i = 0; i < n && !b.done; i++) b.step();

      const events = b.drainEvents();
      this.track(events, b);
      // at test speeds each pump runs several ticks and is still "live" for the renderer
      this.hooks.onEvents?.(events, b, n <= 3 * getSpeed());

      if (b.done) {
        this.endAt = this.base + b.tick * TICK_MS;
        this.hooks.onEnd(b.result());
      }
    }
  }

  hud(): Hud | null {
    const b = this.battle;
    if (!b) return null;

    let boss: Hud['boss'] = null;
    for (const z of b.zombies) {
      if (z.alive && z.awake && z.def.traits.includes('boss')) boss = { name: z.def.name, hp: z.hp, maxHp: z.maxHp };
    }

    const since = b.tick - DPS_WINDOW_TICKS;
    let dmg = 0;
    for (const h of this.hits) if (h.t > since) dmg += h.dmg;

    const total = b.stage.waves.length;
    const mold = b.waveDef.mold;
    const status = b.done
      ? ''
      : b.phase === 'walk'
        ? 'Caminhando até os próximos zumbis'
        : mold === 'boss'
          ? 'Chefe!'
          : `Onda ${b.wave + 1}/${total} · ${MOLD_NAMES[mold]}`;

    return {
      stageName: b.stage.name,
      street: b.stage.street,
      phase: b.phase,
      wave: b.wave,
      molds: b.stage.waves.map((w) => w.mold),
      status,
      seconds: Math.floor(b.tick / TPS),
      kills: b.kills,
      zombies: b.zombies.filter((z) => z.awake).length,
      boss,
      noisePct: Math.min(100, Math.round((b.noise / NOISE_THRESHOLD) * 100)),
      attracted: b.attracted,
      dps: Math.round(dmg / Math.min(5, Math.max(1, b.tick / TPS))),
      survivors: b.survivors.map((s) => {
        const usingSecondary = s.secondary !== null && (s.primary.reloadLeft > 0 || s.primary.mag === 0);
        const w = usingSecondary && s.secondary ? s.secondary : s.primary;
        return {
          name: CONTENT.survivors[s.stats.survivorId]?.name ?? s.stats.survivorId,
          role: ROLE_NAMES[s.stats.role],
          hp: s.hp,
          maxHp: s.stats.hp,
          alive: s.alive,
          weapon: CONTENT.weapons[w.s.defId]?.name ?? w.s.defId,
          mag: w.mag,
          magSize: w.s.magSize,
          reloading: w.reloadLeft > 0,
        };
      }),
      log: [...this.log],
      intermission: b.done,
    };
  }

  // ------------------------------------------------------------- internals

  private begin(at: number): void {
    const input = this.hooks.nextInput();
    this.battle = new Battle(CONTENT, input, { recordEvents: true });
    this.base = at;
    this.endAt = 0;
    this.hits = [];
    this.log = [];
    this.hooks.onBattleStart?.(this.battle);
  }

  private say(line: string): void {
    this.log.push(line);
    if (this.log.length > LOG_SIZE) this.log.shift();
  }

  private track(events: BattleEvent[], b: Battle): void {
    const name = (i: number) => CONTENT.survivors[b.survivors[i]?.stats.survivorId ?? '']?.name ?? '?';

    for (const e of events) {
      switch (e.type) {
        case EV.HIT:
          this.hits.push({ t: e.t, dmg: e.c });
          break;
        case EV.WAVE: {
          const w = b.stage.waves[e.a];
          if (w?.mold === 'boss') {
            const boss = w.groups.map((g) => CONTENT.zombies[g.zombie]).find((d) => d?.traits.includes('boss'));
            this.say(`⚠ ${boss?.name ?? 'Chefe'} à vista!`);
          } else if (w) {
            this.say(`▶ Onda ${e.a + 1}/${e.c}: ${MOLD_NAMES[w.mold]}`);
          }
          break;
        }
        case EV.WAVE_CLEAR:
          if (e.a + 1 < b.stage.waves.length) this.say(`✓ Onda ${e.a + 1} limpa`);
          break;
        case EV.KILL: {
          const def = CONTENT.zombies[b.kindIds[e.c] ?? ''];
          if (def?.traits.includes('boss')) this.say(`☠ ${def.name} derrubado por ${name(e.a)}`);
          break;
        }
        case EV.DOWN:
          this.say(`✖ ${name(e.a)} caiu`);
          break;
        case EV.REVIVE:
          this.say(`✚ ${name(e.a)} voltou para a luta`);
          break;
        case EV.BARRICADE:
          if (e.a === 0) this.say('🧱 A barricada caiu');
          break;
        case EV.SCREAM:
          this.say('📢 Um Gritador gritou: mais barulho');
          break;
        case EV.VARIANT:
          this.say(`⚠ Variante: ${['Encouraçado', 'Faminto', 'Putrefato', 'Resistente'][e.b]}`);
          break;
        case EV.THROW:
          this.say(`${name(e.a)} arremessou ${['', 'granada', 'molotov', 'bomba de luz'][e.c]}`);
          break;
        case EV.EXPLODE:
          this.say(e.d === 1 ? '💥 Um Inchado explodiu no esquadrão' : '💥 Inchado estourou no meio da horda');
          break;
        case EV.HEAL:
          this.say(`✚ ${name(e.a)} curou ${name(e.b)} (+${e.c})`);
          break;
        case EV.END:
          this.say(e.a === 1 ? '★ Vitória!' : e.a === 2 ? '✖ Esquadrão derrotado' : '⏱ Tempo esgotado');
          break;
      }
    }

    const since = b.tick - DPS_WINDOW_TICKS;
    if (this.hits.length > 2000) this.hits = this.hits.filter((h) => h.t > since);
  }
}
