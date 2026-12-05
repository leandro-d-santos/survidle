/**
 * Runs the 10 suburb stages with a starter squad and a geared squad and prints the outcome.
 * Usage: node scripts/demo.ts [level]
 */
import { CONTENT, runBattle, TPS } from '../src/index.ts';
import { geared, starterSquad } from './squads.ts';

const level = Number(process.argv[2] ?? 1);

for (const [label, squad] of [
  [`iniciante nv ${level}`, starterSquad(level)],
  [`equipado nv ${Math.max(level, 10)}`, geared(Math.max(level, 10))],
] as const) {
  console.log(`\n=== Esquadrão ${label} ===`);
  for (let n = 1; n <= 10; n++) {
    const r = runBattle(CONTENT, { seed: 1234 + n, stageId: `z1_s${n}`, squad });
    const alive = r.survivors.filter((s) => s.alive).length;
    const top = [...r.survivors].sort((a, b) => b.damage - a.damage)[0]!;
    console.log(
      `fase ${String(n).padStart(2)} | ${r.outcome.padEnd(7)} | ${(r.ticks / TPS).toFixed(1).padStart(6)}s | ` +
        `kills ${String(r.kills).padStart(3)} (+${r.attracted} pelo barulho) | vivos ${alive}/5 | ` +
        `top dano: ${top.survivorId} ${top.damage} | hash ${r.hash.toString(16)}`,
    );
  }
}
