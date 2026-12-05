/**
 * Kit report: for each character, every pair of its abilities, the win rate of
 * a reference squad where that character takes its role's slot. Shows weak or
 * broken abilities and which pair should be the default.
 * Usage: node scripts/kits.ts [stage=z1_s9] [level=auto] [seeds=12]
 */
import { CONTENT, KITS, runBattle } from '../src/index.ts';
import type { SquadMember } from '../src/index.ts';
import { geared } from './squads.ts';

const STAGE = process.argv[2] ?? 'z1_s9';
const N = Number(process.argv[4] ?? 12);
const SEEDS = Array.from({ length: N }, (_, i) => 500 + i * 7919);
const ROLE_SLOT = { tank: 0, shooter: 1, medic: 2, engineer: 3, scout: 4 } as const;

function score(squad: SquadMember[]): { win: number; waves: number } {
  let win = 0;
  let waves = 0;
  for (const seed of SEEDS) {
    const r = runBattle(CONTENT, { seed, stageId: STAGE, squad });
    if (r.outcome === 'victory') win++;
    waves += r.waves;
  }
  return { win: Math.round((win * 100) / N), waves: waves / N };
}

// reference level: the lowest where the reference squad wins at least ~40%
let level = Number(process.argv[3] ?? 0);
if (!level) {
  for (level = 5; level < 80; level += 5) if (score(geared(level)).win >= 40) break;
}
const ref = score(geared(level));
console.log(`${STAGE} · esquadrão equipado nv ${level} · referência ${ref.win}% (ondas ${ref.waves.toFixed(1)}) · ${N} sementes\n`);

for (const k of KITS) {
  const role = CONTENT.survivors[k.survivorId]!.role;
  const slot = ROLE_SLOT[role];
  const ids = k.abilities.map((a) => a.id);
  const rows: { pair: string; win: number; waves: number }[] = [];
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const squad = geared(level);
      squad[slot] = { ...squad[slot]!, survivorId: k.survivorId, abilities: [ids[i]!, ids[j]!] };
      rows.push({ pair: `${ids[i]} + ${ids[j]}`, ...score(squad) });
    }
  }
  rows.sort((a, b) => b.win - a.win || b.waves - a.waves);
  const best = rows[0]!;
  const worst = rows[rows.length - 1]!;
  const def = rows.find((r) => r.pair === `${ids[0]} + ${ids[1]}`)!;
  // how often each ability shows up in the top half
  const top = rows.slice(0, 5);
  const counts = ids.map((id) => `${id}:${top.filter((r) => r.pair.includes(id)).length}`).join(' ');
  console.log(
    `${k.survivorId.padEnd(8)} padrão ${String(def.win).padStart(3)}% · melhor ${String(best.win).padStart(3)}% (${best.pair}) · pior ${String(worst.win).padStart(3)}% (${worst.pair})\n         no top 5: ${counts}`,
  );
}
