/**
 * Headless throughput: how expensive is it for the server to re-simulate fights?
 * Usage: node scripts/bench.ts [battles]
 */
import { CONTENT, runBattle, TPS } from '../src/index.ts';
import { geared, starterSquad } from './squads.ts';

const N = Number(process.argv[2] ?? 2000);
const squads = [starterSquad(5), geared(10), geared(25)];

// warm-up so the JIT settles
for (let i = 0; i < 200; i++) runBattle(CONTENT, { seed: i, stageId: `z1_s${(i % 10) + 1}`, squad: squads[i % 3]! });

let simTicks = 0;
const t0 = performance.now();
for (let i = 0; i < N; i++) {
  const r = runBattle(CONTENT, { seed: 10_000 + i, stageId: `z1_s${(i % 10) + 1}`, squad: squads[i % 3]! });
  simTicks += r.ticks;
}
const ms = performance.now() - t0;

const perBattle = ms / N;
const simSeconds = simTicks / TPS;
const speedup = simSeconds / (ms / 1000);
const avgFight = simSeconds / N;

// every player finishes one fight per avgFight seconds of play
const players = 10_000;
const fightsPerSec = players / avgFight;
const coresFull = (fightsPerSec * perBattle) / 1000;

console.log(`${N} lutas em ${ms.toFixed(0)} ms → ${perBattle.toFixed(3)} ms por luta`);
console.log(`luta média: ${avgFight.toFixed(1)} s de jogo · simula ${speedup.toFixed(0)}× mais rápido que tempo real`);
console.log(`${players} jogadores ativos → ${fightsPerSec.toFixed(0)} lutas/s`);
console.log(`validar 100% das lutas: ~${coresFull.toFixed(2)} núcleo(s) · amostrando 20%: ~${(coresFull * 0.2).toFixed(2)} núcleo(s)`);
