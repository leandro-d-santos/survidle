/**
 * Balance overview: highest stage cleared per squad/level, over several seeds.
 * Usage: node scripts/balance.ts
 */
import { CONTENT, runBattle } from '../src/index.ts';
import type { SquadMember } from '../src/index.ts';
import { geared, starterSquad } from './squads.ts';

const SEEDS = [11, 22, 33, 44, 55];

function frontier(squad: SquadMember[]): { stage: number; winRate: string } {
  let last = 0;
  let rateAtLast = '-';
  for (let n = 1; n <= 10; n++) {
    let wins = 0;
    for (const seed of SEEDS) {
      if (runBattle(CONTENT, { seed, stageId: `z1_s${n}`, squad }).outcome === 'victory') wins++;
    }
    if (wins === 0) break;
    last = n;
    rateAtLast = `${wins}/${SEEDS.length}`;
  }
  return { stage: last, winRate: rateAtLast };
}

for (const lv of [1, 3, 5, 10, 15, 20, 30]) {
  const s = frontier(starterSquad(lv));
  const g = frontier(geared(lv));
  console.log(
    `nv ${String(lv).padStart(2)} | iniciante: até fase ${String(s.stage).padStart(2)} (${s.winRate}) | ` +
      `equipado: até fase ${String(g.stage).padStart(2)} (${g.winRate})`,
  );
}
