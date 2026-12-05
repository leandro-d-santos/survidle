/**
 * Progression simulation: a bot plays the prototype loop with the real rules
 * (progress.ts: gold, XP, chests, radio, items, training) and we measure how
 * long it stays stuck at each stage ("wall").
 *
 * The bot plays like an attentive player who checks in after every battle:
 * - equips the best items by Poder (greedy, one slot at a time);
 * - keeps the best composition ("Montar melhor esquadrão");
 * - trains the lowest-level member of the squad whenever gold allows;
 * - sells spare items (keeps the 2 best per kind/slot).
 * Time counts only battles (+1.5 s between battles), as if the game stayed open.
 *
 * Usage: node apps/client/scripts/progression.ts [players=4] [maxHours=48] [off=train,gear,radio,baton]
 * "off" turns a lever off to see how much each one moves the walls.
 * Env: MAPS=3 (how many maps of Normal to clear) · MAPSTEP, STAGESTEP, BOSSBP: try another curve (doc 13, section 8).
 */
import { CONTENT, CURVE, CHESTS, resetCurve, Rng, runBattle, stageIdOf, stagePos, TPS } from '@survidle/sim';

import {
  applyResult,
  BATON_TIERS,
  batonQuote,
  passBaton,
  bestSquad,
  copyPower,
  findCopy,
  holderOf,
  kitItems,
  equipBest,
  newSave,
  openChests,
  sellPrice,
  squadMembers,
  squadPower,
  trainCost,
} from '../src/game/progress.ts';
import type { CopyData, ItemData, Kit, SaveData } from '../src/game/progress.ts';

const PLAYERS = Number(process.argv[2] ?? 4);
const MAX_HOURS = Number(process.argv[3] ?? 48);
const OFF = new Set((process.argv[4] ?? '').split(',').filter(Boolean));
const GAP_S = 1.5;
const MAPS_TO_CLEAR = Number(process.env.MAPS ?? 3);
const LAST = MAPS_TO_CLEAR * 10;
// tuning probes for the curve after map 1 (not saved)
if (process.env.MAPSTEP) CURVE.mapStepBp = Number(process.env.MAPSTEP);
if (process.env.STAGESTEP) CURVE.stageStepBp = Number(process.env.STAGESTEP);
if (process.env.BOSSBP) CURVE.bossBp = Number(process.env.BOSSBP);
resetCurve();

// ------------------------------------------------------------------ bot

const itemOf = (data: SaveData, uid: string | undefined): ItemData | undefined =>
  uid === undefined ? undefined : data.items.find((i) => i.uid === uid);

/** Keeps the 2 best spare items per kind/slot; sells the rest. */
/** where the gold came from and went (economy pass) */
const ECON = { battle: 0, sold: 0, trained: 0, levelsBought: 0, levelsXp: 0, baton: 0, retired: 0 };

function sellSpares(data: SaveData): void {
  const groups = new Map<string, ItemData[]>();
  for (const it of data.items) {
    if (holderOf(data, it.uid)) continue;
    const slot =
      it.kind === 'gear' ? CONTENT.gear[it.defId]!.slot : it.kind === 'attachment' ? CONTENT.attachments[it.defId]!.slot : '';
    const key = `${it.kind}:${slot}`;
    groups.set(key, [...(groups.get(key) ?? []), it]);
  }
  const sell = new Set<string>();
  for (const list of groups.values()) {
    list.sort((a, b) => b.rarity - a.rarity || b.level - a.level);
    list.slice(2).forEach((i) => sell.add(i.uid));
  }
  for (const it of data.items) {
    if (!sell.has(it.uid)) continue;
    data.gold += sellPrice(it);
    ECON.sold += sellPrice(it);
  }
  data.items = data.items.filter((i) => !sell.has(i.uid));
}

/** Bench copies retire into the lowest-level squad member (cheaper per XP than training). */
function baton(data: SaveData, now: number): void {
  for (const c of [...data.roster]) {
    if (data.squad.includes(c.uid) || c.locked) continue;
    const to = data.squad.map((u) => findCopy(data, u)!).sort((a, b) => a.level - b.level)[0];
    if (!to) return;
    for (let tier = BATON_TIERS.length - 1; tier >= 0; tier--) {
      const q = batonQuote(data, c.uid, to.uid, tier, now);
      if (q.blocked) continue;
      passBaton(data, c.uid, to.uid, tier, now);
      ECON.baton += q.gold;
      ECON.retired++;
      break;
    }
  }
}

function train(data: SaveData): void {
  for (;;) {
    const squad = data.squad.map((u) => findCopy(data, u)!).sort((a, b) => a.level - b.level);
    const c = squad[0];
    if (!c || data.gold < trainCost(c.level)) return;
    data.gold -= trainCost(c.level);
    ECON.trained += trainCost(c.level);
    ECON.levelsBought++;
    c.level++;
  }
}

function manage(data: SaveData, newStuff: boolean, now = 0): void {
  if (OFF.has('radio')) data.roster = data.roster.filter((c) => c.origin === 'start');
  if (newStuff && !OFF.has('gear')) {
    data.squad = bestSquad(data);
    for (const uid of data.squad) equipBest(data, findCopy(data, uid)!);
    data.squad = bestSquad(data);
    for (const uid of data.squad) equipBest(data, findCopy(data, uid)!);
    sellSpares(data);
  }
  if (!OFF.has('baton')) baton(data, now);
  if (!OFF.has('train')) train(data);
}

// ---------------------------------------------------------------- run

interface Wall {
  stage: number;
  reachedS: number;
  battles: number;
  defeats: number;
  power: number;
  avgLevel: number;
  /** average rarity and level of the items the squad wears */
  gearRarity: number;
  gearLevel: number;
}

interface Run {
  walls: Wall[];
  bossS: number | null;
  /** when each map's boss fell (s) */
  mapS: (number | null)[];
  /** Power when the stage was first won */
  winPower: Map<number, number>;
  copies: number[];
  timeS: number;
  econ: typeof ECON & { left: number };
}

function gearStats(data: SaveData): { gearRarity: number; gearLevel: number } {
  const worn = data.squad.flatMap((u) => kitItems(findCopy(data, u)!.kit)).map((u) => itemOf(data, u)!);
  const avg = (f: (i: ItemData) => number) => worn.reduce((s, i) => s + f(i), 0) / Math.max(1, worn.length);
  return { gearRarity: avg((i) => i.rarity), gearLevel: avg((i) => i.level) };
}

function play(seed: number): Run {
  const rng = new Rng(seed);
  const rand = () => rng.next() / 2 ** 32;
  const t0 = 1_800_000_000_000;
  const data = newSave(t0);
  let t = 0;
  const walls: Wall[] = [];
  const open = (stage: number) =>
    walls.push({
      stage,
      reachedS: t,
      battles: 0,
      defeats: 0,
      power: squadPower(data),
      avgLevel: data.squad.reduce((s, u) => s + findCopy(data, u)!.level, 0) / data.squad.length,
      ...gearStats(data),
    });
  open(1);
  let bossS: number | null = null;
  const mapS: (number | null)[] = Array.from({ length: MAPS_TO_CLEAR }, () => null);
  const winPower = new Map<number, number>();
  manage(data, true);
  while (t < MAX_HOURS * 3600 && bossS === null) {
    const r = runBattle(CONTENT, { seed: rng.next(), stageId: stageIdOf(data.stage), squad: squadMembers(data) });
    t += r.ticks / TPS + GAP_S;
    const atFrontier = data.stage === data.frontier;
    const w = walls[walls.length - 1]!;
    if (atFrontier) {
      w.battles++;
      if (r.outcome !== 'victory') w.defeats++;
    }
    const stageBefore = data.stage;
    const power = squadPower(data);
    const reward = applyResult(data, r, rand, t0 + t * 1000);
    ECON.battle += reward.gold;
    ECON.levelsXp += reward.levelUps.length;
    if (reward.outcome === 'victory' && !winPower.has(stageBefore)) winPower.set(stageBefore, power);
    if (reward.newFrontier) {
      open(data.frontier);
      const done = data.frontier - 1;
      if (done % 10 === 0 && done / 10 <= MAPS_TO_CLEAR) mapS[done / 10 - 1] = t;
      if (done >= LAST) bossS = t;
    }
    // the bot opens every chest right away
    let found = 0;
    for (const c of CHESTS) {
      const got = openChests(data, c, 999, rand, t0 + t * 1000);
      found += got.items.length + got.radios.length;
    }
    manage(data, found > 0, t0 + t * 1000);
  }
  const econ = { ...ECON, left: data.gold };
  Object.assign(ECON, { battle: 0, sold: 0, trained: 0, levelsBought: 0, levelsXp: 0, baton: 0, retired: 0 });
  return { walls, bossS, mapS, winPower, copies: data.roster.map((c) => c.rarity), timeS: t, econ };
}

// --------------------------------------------------------------- report

const hm = (s: number) => {
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
};
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)]! : NaN;
};

const runs: Run[] = [];
for (let p = 0; p < PLAYERS; p++) {
  const started = performance.now();
  const r = play(4242 + p * 7919);
  runs.push(r);
  const byR = [0, 0, 0, 0, 0, 0, 0];
  r.copies.forEach((x) => byR[x - 1]!++);
  console.log(
    `jogador ${p + 1}: ${r.mapS.map((m, i) => `mapa ${i + 1} ${m === null ? '—' : hm(m)}`).join(' · ')}${r.bossS === null ? ` · parou na fase ${r.walls.length} após ${hm(r.timeS)}` : ''}` +
      ` · cópias por raridade ${byR.join('/')} · (${Math.round(performance.now() - started)} ms)`,
  );
  const e = r.econ;
  console.log(
    `   ouro: lutas ${e.battle.toLocaleString('pt-BR')} · vendas ${e.sold.toLocaleString('pt-BR')} · treino ${e.trained.toLocaleString('pt-BR')} (${e.levelsBought} níveis comprados, ${e.levelsXp} por XP) · bastão ${e.baton.toLocaleString('pt-BR')} (${e.retired} aposentadas) · sobra ${e.left.toLocaleString('pt-BR')}`,
  );
}

console.log(`\nMediana de ${PLAYERS} jogadores (tempo jogado, jogo aberto o tempo todo)\n`);
console.log('fase | chega em | preso nela | lutas | derrotas | poder ao chegar | nível médio | item: raridade · nível');
for (let s = 1; s <= LAST; s++) {
  const ws = runs.map((r) => ({ r, w: r.walls.find((w) => w.stage === s) })).filter((x) => x.w);
  if (!ws.length) {
    console.log(`${String(s).padStart(4)} | ninguém chegou`);
    continue;
  }
  const stuck = ws.map(({ r, w }) => {
    const next = r.walls.find((x) => x.stage === s + 1);
    const end = next ? next.reachedS : s === LAST && r.bossS !== null ? r.bossS : null;
    return end === null ? null : end - w!.reachedS;
  });
  const done = stuck.filter((x): x is number => x !== null);
  const notDone = stuck.length - done.length;
  console.log(
    [
      String(s).padStart(4),
      hm(median(ws.map((x) => x.w!.reachedS))).padStart(8),
      `${done.length ? hm(median(done)) : '—'}${notDone ? ` (${notDone} não passou)` : ''}`.padStart(10),
      String(median(ws.map((x) => x.w!.battles))).padStart(5),
      String(median(ws.map((x) => x.w!.defeats))).padStart(8),
      String(median(ws.map((x) => x.w!.power))).padStart(15),
      median(ws.map((x) => x.w!.avgLevel)).toFixed(1).padStart(11),
      `${median(ws.map((x) => x.w!.gearRarity)).toFixed(1)} · ${median(ws.map((x) => x.w!.gearLevel)).toFixed(1)}`.padStart(21),
    ].join(' | '),
  );
}

console.log('\nMapas (mediana de quem venceu o chefe):');
for (let m = 0; m < MAPS_TO_CLEAR; m++) {
  const t = runs.map((r) => r.mapS[m]).filter((x): x is number => x !== null && x !== undefined);
  console.log(`  mapa ${m + 1}: ${t.length}/${runs.length} venceram · mediana ${t.length ? hm(median(t)) : '—'} · faixa ${t.length ? `${hm(Math.min(...t))}–${hm(Math.max(...t))}` : '—'}`);
}
// for the "poder recomendado" fit: Power at the first win of each stage vs its difficulty
console.log('\nPoder na 1ª vitória (mediana) × força da fase:');
for (let s = 1; s <= LAST; s++) {
  const ps = runs.map((r) => r.winPower.get(s)).filter((x): x is number => x !== undefined);
  if (!ps.length) continue;
  const p = stagePos(s);
  console.log(`  ${String(s).padStart(3)} (m${p.map} f${p.stage}) força ${(CONTENT.stageGen!(stageIdOf(s))!.difficultyBp / 10000).toFixed(2).padStart(6)} · poder ${median(ps)}`);
}
