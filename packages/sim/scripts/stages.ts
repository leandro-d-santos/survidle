/**
 * Stage report with waves: win rate, average time of a win, waves reached and
 * attracted zombies (front/rear), per reference squad and level.
 * Usage: node scripts/stages.ts [seeds=10]
 */
import { CONTENT, runBattle, TPS } from '../src/index.ts';
import type { SquadMember } from '../src/index.ts';
import { geared, starterSquad } from './squads.ts';

const N = Number(process.argv[2] ?? 10);
const SEEDS = Array.from({ length: N }, (_, i) => 1000 + i * 7919);
const STAGES = Object.keys(CONTENT.stages);

function row(label: string, squad: SquadMember[]): void {
  const cells: string[] = [];
  for (const stageId of STAGES) {
    let wins = 0;
    let winTicks = 0;
    let waves = 0;
    let rear = 0;
    let att = 0;
    for (const seed of SEEDS) {
      const r = runBattle(CONTENT, { seed, stageId, squad });
      waves += r.waves;
      att += r.attracted;
      rear += r.attractedRear;
      if (r.outcome === 'victory') {
        wins++;
        winTicks += r.ticks;
      }
    }
    const pct = Math.round((wins * 100) / N);
    const secs = wins > 0 ? Math.round(winTicks / wins / TPS) : 0;
    cells.push(wins > 0 ? `${String(pct).padStart(3)}% ${String(secs).padStart(3)}s` : `  0% w${(waves / N).toFixed(1)}`);
    void att;
    void rear;
  }
  console.log(`${label.padEnd(14)}| ${cells.join(' | ')}`);
}

console.log(`${N} sementes por célula · "w" = ondas limpas em média quando nunca vence\n`);
console.log(`${'esquadrão'.padEnd(14)}| ${STAGES.map((s) => s.replace('z1_s', 'fase ').padEnd(9)).join(' | ')}`);
for (const lv of [1, 5, 10, 20, 30]) row(`iniciante ${lv}`, starterSquad(lv));
for (const lv of [1, 5, 10, 20]) row(`equipado ${lv}`, geared(lv));

// noise and the rear: how many attracted zombies, and how many from behind
console.log('\natraídos (frente+trás) na fase 5, equipado nv 10, barulhento x silencioso:');
const loud = geared(10).map((m) => ({ ...m, loadout: { ...m.loadout, ammo: 'hollow', primary: { ...m.loadout.primary, attachments: m.loadout.primary.attachments.filter((a) => a !== 'suppressor') } } }));
for (const [label, squad] of [['padrão', geared(10)], ['sem supressor', loud]] as const) {
  let att = 0;
  let rear = 0;
  for (const seed of SEEDS) {
    const r = runBattle(CONTENT, { seed, stageId: 'z1_s5', squad });
    att += r.attracted;
    rear += r.attractedRear;
  }
  console.log(`  ${label.padEnd(14)} ${(att / N).toFixed(1)} atraídos, ${(rear / N).toFixed(1)} pela retaguarda`);
}
