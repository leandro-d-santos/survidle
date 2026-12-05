import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ATTRS,
  buildSurvivor,
  CHEST_DEFS,
  CONTENT,
  CT,
  NEUTRAL_ATTRS,
  potential,
  potentialTier,
  powerScore,
  RARITIES,
  Rng,
  rollCopy,
  rollRadio,
  rollRarity,
  runBattle,
} from '../src/index.ts';
import type { Attrs, SquadMember } from '../src/index.ts';
import { starterSquad } from '../scripts/squads.ts';

const kaio = starterSquad(1)[1]!;
const attrs = (over: Partial<Attrs> = {}): Attrs => ({ ...NEUTRAL_ATTRS, ...over });
const copy = (m: SquadMember, rarity: number, a: Attrs = attrs()): SquadMember => ({ ...m, rarity, attrs: a });

describe('copies: status formula', () => {
  it('no rarity and no attributes = Civil with 50 everywhere', () => {
    assert.deepEqual(buildSurvivor(CONTENT, kaio), buildSurvivor(CONTENT, copy(kaio, 1)));
  });

  it('rarity multiplies life, armor, damage and ability power', () => {
    const civil = buildSurvivor(CONTENT, copy(kaio, 1));
    const elite = buildSurvivor(CONTENT, copy(kaio, 5));
    assert.equal(elite.hp, Math.trunc(civil.hp * 1.75));
    assert.equal(elite.armor, Math.trunc(civil.armor * 1.75));
    assert.equal(elite.abilityPower, Math.trunc(civil.abilityPower * 1.75));
    assert.ok(Math.abs(elite.primary.damage - civil.primary.damage * 1.75) <= 1);
  });

  it('each attribute moves its own stat: 0 → ×0.5, 100 → ×1.5', () => {
    const mid = buildSurvivor(CONTENT, copy(kaio, 6));
    const low = buildSurvivor(CONTENT, copy(kaio, 6, attrs({ vigor: 0, resistance: 0 })));
    const high = buildSurvivor(CONTENT, copy(kaio, 6, attrs({ vigor: 100, resistance: 100 })));
    assert.equal(low.hp, Math.trunc(mid.hp / 2));
    assert.equal(high.hp, Math.trunc(mid.hp * 1.5));
    assert.ok(low.armor < mid.armor && mid.armor < high.armor);
    // the others are untouched
    assert.deepEqual(low.primary, mid.primary);
  });

  it('Aim raises firearm damage and adds up to 5% crit', () => {
    const lo = buildSurvivor(CONTENT, copy(kaio, 6, attrs({ aim: 0 })));
    const hi = buildSurvivor(CONTENT, copy(kaio, 6, attrs({ aim: 100 })));
    assert.ok(hi.primary.damage >= lo.primary.damage * 2.9);
    assert.equal(hi.primary.critChance - lo.primary.critChance, 500);
  });

  it('Handling speeds up fire rate, reload and throws', () => {
    const m = { ...kaio, loadout: { ...kaio.loadout, throwable: 'grenade' } };
    const lo = buildSurvivor(CONTENT, copy(m, 6, attrs({ handling: 0 })));
    const hi = buildSurvivor(CONTENT, copy(m, 6, attrs({ handling: 100 })));
    assert.ok(hi.primary.fireIntervalCt < lo.primary.fireIntervalCt);
    assert.ok(hi.primary.reload < lo.primary.reload);
    assert.ok(hi.throwCooldown < lo.throwCooldown);
  });

  it('the ★ attribute drives ability power', () => {
    const cida = starterSquad(1)[2]!;
    const lo = buildSurvivor(CONTENT, copy(cida, 3, attrs({ vigor: 0 })));
    const hi = buildSurvivor(CONTENT, copy(cida, 3, attrs({ vigor: 70 })));
    assert.ok(hi.abilityPower > lo.abilityPower);
    assert.ok(hi.heal > lo.heal);
  });

  it('fire rate keeps fractions: a -8% grip on a 3-tick SMG is -8%, not -33%', () => {
    const tina = starterSquad(1)[3]!;
    const plain = buildSurvivor(CONTENT, tina).primary.fireIntervalCt;
    const grip = buildSurvivor(CONTENT, { ...tina, loadout: { ...tina.loadout, primary: { defId: 'smg_compact', attachments: ['grip_vertical'] } } }).primary.fireIntervalCt;
    assert.equal(plain, 3 * CT);
    assert.equal(grip, Math.trunc(3 * CT * 0.92));
  });

  it("doc example: Elite potential 37 loses to Veterano potential 65", () => {
    // same character and level; Kaio's ★ is Aim
    const elite = buildSurvivor(CONTENT, copy(kaio, 5, attrs({ aim: 30 })));
    const vet = buildSurvivor(CONTENT, copy(kaio, 3, attrs({ aim: 68 })));
    assert.ok(vet.primary.damage > elite.primary.damage);
  });

  it('rejects attributes above the rarity cap', () => {
    assert.throws(() => buildSurvivor(CONTENT, copy(kaio, 1, attrs({ aim: 51 }))), /out of range/);
    assert.throws(() => buildSurvivor(CONTENT, copy(kaio, 2, { ...attrs(), aim: undefined } as unknown as Attrs)), /aim/);
  });

  it('a better copy wins more: Elite squad beats a stage the Civil one loses', () => {
    const civil = starterSquad(5);
    const elite = civil.map((m) => copy(m, 5, attrs({ vigor: 70, resistance: 70, aim: 70, handling: 70, strength: 70, technique: 70 })));
    let civWins = 0;
    let eliteWins = 0;
    for (const seed of [1, 2, 3, 4, 5]) {
      if (runBattle(CONTENT, { seed, stageId: 'z1_s7', squad: civil }).outcome === 'victory') civWins++;
      if (runBattle(CONTENT, { seed, stageId: 'z1_s7', squad: elite }).outcome === 'victory') eliteWins++;
    }
    assert.ok(eliteWins > civWins, `${eliteWins} > ${civWins}`);
  });
});

describe('copies: potential and power', () => {
  const def = CONTENT.survivors['kaio']!;

  it('potential is the weighted average of the attributes', () => {
    const zero = Object.fromEntries(ATTRS.map((a) => [a, 0])) as Attrs;
    const full = Object.fromEntries(ATTRS.map((a) => [a, 100])) as Attrs;
    assert.equal(potential(def, zero), 0);
    assert.equal(potential(def, full), 100);
    assert.equal(potential(def, NEUTRAL_ATTRS), 50);
    // the ★ weighs more than the others
    assert.ok(potential(def, { ...zero, aim: 100 }) > potential(def, { ...zero, handling: 100 }));
  });

  it('potential tiers', () => {
    assert.equal(potentialTier(0), 'Fraco');
    assert.equal(potentialTier(39), 'Fraco');
    assert.equal(potentialTier(40), 'Bom');
    assert.equal(potentialTier(74), 'Ótimo');
    assert.equal(potentialTier(89), 'Excelente');
    assert.equal(potentialTier(97), 'Fenomenal');
    assert.equal(potentialTier(98), 'Perfeito');
  });

  it('power grows with rarity and level', () => {
    const p = (m: SquadMember) => powerScore(buildSurvivor(CONTENT, m));
    assert.ok(p(copy(kaio, 4)) > p(copy(kaio, 1)));
    assert.ok(p({ ...kaio, level: 10 }) > p(kaio));
  });

  it('every character has a valid sheet', () => {
    for (const d of Object.values(CONTENT.survivors)) {
      assert.ok(d.weights[d.star] === Math.max(...ATTRS.map((a) => d.weights[a])), `${d.id}: ★ must weigh the most`);
      assert.ok(d.profession.length > 0);
    }
    assert.equal(Object.keys(CONTENT.survivors).length, 15);
  });
});

describe('copies: rolling', () => {
  it('rolls are deterministic and respect the cap', () => {
    for (const r of RARITIES) {
      const a = rollCopy(new Rng(5), 'kaio', r.tier);
      const b = rollCopy(new Rng(5), 'kaio', r.tier);
      assert.deepEqual(a, b);
      for (const k of ATTRS) assert.ok(a.attrs[k] >= 0 && a.attrs[k] <= r.cap);
    }
  });

  it('chest odds sum to 100% and the rarity roll follows them', () => {
    for (const c of Object.values(CHEST_DEFS)) assert.equal(c.oddsBp.reduce((x, y) => x + y, 0), 10000, c.id);
    const rng = new Rng(77);
    const seen = new Array<number>(8).fill(0);
    const N = 100_000;
    for (let i = 0; i < N; i++) seen[rollRarity(rng, 'backpack')]!++;
    assert.ok(Math.abs(seen[1]! / N - 0.78) < 0.01);
    assert.ok(Math.abs(seen[2]! / N - 0.17) < 0.01);
    assert.equal(seen[6], 0);
  });

  it('the radio calls any of the 15 characters', () => {
    const rng = new Rng(3);
    const ids = new Set<string>();
    for (let i = 0; i < 2000; i++) ids.add(rollRadio(rng, CONTENT, 'tactical').survivorId);
    assert.equal(ids.size, 15);
  });

  it('every rolled copy builds and fights', () => {
    const rng = new Rng(9);
    const squad = starterSquad(1).map((m) => {
      const c = rollCopy(rng, m.survivorId, 1 + rng.int(7));
      return { ...m, rarity: c.rarity, attrs: c.attrs };
    });
    const r = runBattle(CONTENT, { seed: 1, stageId: 'z1_s2', squad });
    assert.ok(['victory', 'defeat', 'timeout'].includes(r.outcome));
  });
});
