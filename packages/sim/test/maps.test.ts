import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  Battle,
  buildSurvivor,
  CONTENT,
  difficultyBpOf,
  difficultyName,
  EV,
  globalStage,
  MAP_COUNT,
  MAPS,
  parseStageId,
  runBattle,
  stageDef,
  stageIdOf,
  stagePos,
  variantChanceBp,
  VARIANTS,
} from '../src/index.ts';
import type { BattleEvent, Content, SquadMember, StageDef } from '../src/index.ts';
import { geared, starterSquad } from '../scripts/squads.ts';

/** A content with one hand-made stage `t`: waves of the given zombies at the base strength. */
function testContent(waves: { zombie: string; count: number }[][], extra: Partial<StageDef> = {}): Content {
  const t: StageDef = {
    id: 't',
    name: 'teste',
    street: 'teste',
    difficultyBp: 10000,
    timeLimit: 20 * 240,
    walkDist: 3600,
    noiseSpawnCap: 0,
    waves: waves.map((groups) => ({ mold: 'horde', minDist: 7000, maxDist: 11000, groups })),
    ...extra,
  };
  return { ...CONTENT, stages: { ...CONTENT.stages, t } };
}

/** Runs a stage and returns every event, the battle and how many zombies of each id spawned. */
function play(stageId: string, squad: SquadMember[], seed: number, content: Content = CONTENT) {
  const b = new Battle(content, { seed, stageId, squad }, { recordEvents: true });
  const events: BattleEvent[] = [];
  const spawned = new Map<string, number>();
  let burned = false;
  while (!b.done) {
    b.step();
    if (b.survivors.some((s) => s.burnTicks > 0)) burned = true;
    for (const e of b.drainEvents()) {
      events.push(e);
      if (e.type === EV.SPAWN) {
        const id = b.kindIds[e.b]!;
        spawned.set(id, (spawned.get(id) ?? 0) + 1);
      }
    }
  }
  return { b, events, spawned, burned, result: b.result() };
}

describe('maps: the endless run (doc 13)', () => {
  it('global stage ↔ difficulty, map, stage', () => {
    assert.deepEqual(stagePos(1), { difficulty: 1, map: 1, stage: 1, night: false });
    assert.deepEqual(stagePos(10), { difficulty: 1, map: 1, stage: 10, night: false });
    assert.deepEqual(stagePos(11), { difficulty: 1, map: 2, stage: 1, night: false });
    assert.deepEqual(stagePos(MAP_COUNT * 10 + 1), { difficulty: 2, map: 1, stage: 1, night: false });
    assert.equal(stagePos(globalStage(6, 2, 3)).night, true);
    for (let g = 1; g < 400; g += 7) assert.equal(parseStageId(stageIdOf(g)), g);
    assert.equal(parseStageId('z1_s7'), 7, 'old saves and tests still mean map 1 of Normal');
    assert.equal(parseStageId('d1_m9_s1'), undefined);
  });

  it('map 1 of Normal is the Subúrbio as before; the old ids still run', () => {
    assert.equal(CONTENT.stages['d1_m1_s1']!.street, 'Rua do mercadinho');
    assert.equal(CONTENT.stages['d1_m1_s9']!.difficultyBp, 130291);
    const a = runBattle(CONTENT, { seed: 5, stageId: 'z1_s3', squad: geared(10) });
    const b = runBattle(CONTENT, { seed: 5, stageId: 'd1_m1_s3', squad: geared(10) });
    assert.equal(a.hash, b.hash);
  });

  it('the curve never stops and every map starts above the top of the one before', () => {
    let prevTop = difficultyBpOf(9);
    for (let k = 1; k < 12; k++) {
      const start = difficultyBpOf(k * 10 + 1);
      assert.ok(start > prevTop, `map ${k + 1} starts above the last one`);
      for (let n = 2; n <= 9; n++) assert.ok(difficultyBpOf(k * 10 + n) > difficultyBpOf(k * 10 + n - 1));
      prevTop = difficultyBpOf(k * 10 + 9);
    }
    assert.ok(stageDef(5000).difficultyBp > 0);
  });

  it('names and Night: 5 of Day, then Night with 6 waves, endless', () => {
    assert.equal(difficultyName(1), 'Normal');
    assert.equal(difficultyName(6), 'Anoitecer');
    assert.equal(difficultyName(11), 'Sem amanhecer II');
    assert.equal(stageDef(globalStage(1, 2, 4)).waves.length, 5);
    assert.equal(stageDef(globalStage(6, 2, 4)).waves.length, 6);
    assert.equal(stageDef(globalStage(6, 2, 4)).night, true);
  });

  it('variants: 0% on map 1 of Normal, +1% per map, +5% per difficulty, double at Night, at most 40%', () => {
    assert.equal(variantChanceBp(stagePos(5)), 0);
    assert.equal(variantChanceBp(stagePos(globalStage(1, 3, 1))), 200);
    assert.equal(variantChanceBp(stagePos(globalStage(2, 1, 1))), 500);
    assert.equal(variantChanceBp(stagePos(globalStage(6, 1, 1))), 5000 > 4000 ? 4000 : 5000);
  });

  it('each beta map has its bonus, new zombies, mini boss and boss', () => {
    assert.deepEqual(MAPS.map((m) => m.bonus), [null, 'A', 'B']);
    const centro = stageDef(globalStage(1, 2, 10));
    assert.ok(centro.waves.at(-1)!.groups.some((g) => g.zombie === 'torch'));
    const hosp = stageDef(globalStage(1, 3, 5));
    assert.ok(hosp.waves.at(-1)!.groups.some((g) => g.zombie === 'stretcher'));
    for (const m of MAPS) for (const z of [...m.newZombies, m.mini, m.boss]) assert.ok(CONTENT.zombies[z], z);
  });
});

describe('maps: bonuses on the sheet (15%, never a penalty)', () => {
  const m = geared(10)[0]!;
  it('A: shotgun and melee +15%', () => {
    const plain = buildSurvivor(CONTENT, m);
    const a = buildSurvivor(CONTENT, m, { mapBonus: 'A' });
    assert.ok(a.primary.damage > plain.primary.damage);
    assert.ok(a.melee!.damage > plain.melee!.damage);
    assert.equal(a.secondary!.damage, plain.secondary!.damage, 'the revolver is not a shotgun');
  });
  it('B heal · G cooldown · H armor · J speed · F crit damage', () => {
    const plain = buildSurvivor(CONTENT, m);
    assert.ok(buildSurvivor(CONTENT, m, { mapBonus: 'B' }).heal > plain.heal);
    assert.ok(buildSurvivor(CONTENT, m, { mapBonus: 'G' }).cooldownBp < plain.cooldownBp);
    assert.ok(buildSurvivor(CONTENT, m, { mapBonus: 'H' }).armor > plain.armor);
    assert.ok(buildSurvivor(CONTENT, m, { mapBonus: 'J' }).speedBp > plain.speedBp);
    assert.equal(buildSurvivor(CONTENT, m, { mapBonus: 'F' }).primary.critMult, plain.primary.critMult + 1500);
  });
});

describe('maps: the new zombies in battle', () => {
  const strong = geared(30);

  it('the Screamer screams (noise) and still walks in: the wave never stalls', () => {
    let screamed = false;
    for (let seed = 1; seed <= 4 && !screamed; seed++) {
      const r = play(stageIdOf(globalStage(1, 2, 3)), strong, seed);
      screamed = r.events.some((e) => e.type === EV.SCREAM);
      assert.notEqual(r.result.outcome, 'timeout');
    }
    assert.ok(screamed);
  });

  it('a squad that only shoots short still beats the Screamer (no stall at 60 m)', () => {
    const short = geared(40).map((x) => {
      const { secondary: _drop, ...rest } = x.loadout;
      return { ...x, loadout: { ...rest, primary: { defId: 'shotgun_pump', attachments: [] }, ammo: 'fmj' } };
    });
    const r = play(stageIdOf(globalStage(1, 2, 2)), short, 3);
    assert.notEqual(r.result.outcome, 'timeout');
  });

  it('the Carbonizado sets survivors on fire; the Hemorrágico leaves puddles', () => {
    const a = play('t', starterSquad(1), 1, testContent([[{ zombie: 'charred', count: 20 }]], { difficultyBp: 40000 }));
    assert.ok(a.burned, 'fire');
    const b = play('t', geared(10), 1, testContent([[{ zombie: 'bleeder', count: 8 }]]));
    assert.ok(b.events.some((e) => e.type === EV.HAZARD && e.d === 0), 'puddle');
  });

  it('Paciente Zero calls Pacientes as it loses life', () => {
    const r = play('t', geared(30), 2, testContent([[{ zombie: 'patient_zero', count: 1 }]]));
    assert.equal(r.result.outcome, 'victory');
    assert.equal(r.spawned.get('patient'), 12, '4 at 75%, 50% and 25% of its life');
  });

  it('the Tocha burns whoever stands close', () => {
    const r = play('t', starterSquad(1), 4, testContent([[{ zombie: 'torch', count: 1 }]]));
    assert.ok(r.burned);
  });

  it('variants show up at Night, are counted, and stay deterministic', () => {
    const id = stageIdOf(globalStage(6, 3, 4));
    const r = play(id, geared(80), 9);
    const variants = r.events.filter((e) => e.type === EV.VARIANT);
    assert.ok(variants.length > 0);
    assert.ok(variants.every((e) => e.b >= 0 && e.b < VARIANTS.length));
    assert.ok(r.result.variantKills <= variants.length);
    const again = runBattle(CONTENT, { seed: 9, stageId: id, squad: geared(80) });
    assert.equal(again.hash, r.result.hash);
  });
});

describe('sets (doc 11, section 9) and the fire/acid lines', () => {
  const base = geared(10)[2]!;
  const withGear = (ids: string[]): SquadMember => ({ ...base, loadout: { ...base.loadout, gear: ids.map((defId) => ({ defId })) } });

  it('pieces of any rarity count; each tier adds to the one before', () => {
    const two = buildSurvivor(CONTENT, withGear(['helmet_fire', 'vest_fire']));
    const plain = buildSurvivor(CONTENT, withGear(['helmet_moto', 'vest_kevlar']));
    assert.equal(two.sets['bombeiro'], 2);
    assert.ok(two.fireTakenBp < plain.fireTakenBp);
    const six = buildSurvivor(CONTENT, withGear(['helmet_fire', 'vest_fire', 'pants_fire', 'boots_fire', 'backpack_fire', 'gadget_fire']));
    assert.equal(six.setSpecial.burnImmune, true);
    assert.equal(six.fireTakenBp, 5500, 'jacket −10%, pants −5%, set −30%');
  });

  it('Bombeiro 6 never catches fire', () => {
    const fire = ['helmet_fire', 'vest_fire', 'pants_fire', 'boots_fire', 'backpack_fire', 'gadget_fire'];
    const squad = starterSquad(1).map((m) => ({ ...m, loadout: { ...m.loadout, gear: fire.map((defId) => ({ defId })) } }));
    const r = play('t', squad, 1, testContent([[{ zombie: 'charred', count: 20 }]], { difficultyBp: 40000 }));
    assert.equal(r.burned, false);
  });

  it('Socorrista 2/4/6 and Obra barricade', () => {
    const med = buildSurvivor(CONTENT, withGear(['helmet_med', 'vest_med', 'pants_med', 'boots_med', 'backpack_med', 'gadget_medkit']));
    assert.equal(med.sets['socorrista'], 6);
    assert.equal(med.setSpecial.healTempBp, 2000);
    const obra = buildSurvivor(CONTENT, withGear(['helmet_obra', 'vest_obra', 'pants_obra', 'boots_obra', 'backpack_obra', 'gadget_obra']));
    assert.equal(obra.setSpecial.barricadeBp, 7000);
  });

  it('set pieces only drop on their map', async () => {
    const { rollChestItem, Rng } = await import('../src/index.ts');
    const rng = new Rng(3);
    const seen = new Set<string>();
    for (let i = 0; i < 3000; i++) {
      const d = rollChestItem(rng, 'backpack', globalStage(1, 2, 5));
      seen.add(d.defId);
    }
    assert.ok(seen.has('vest_fire'));
    assert.ok(!seen.has('vest_obra') && !seen.has('vest_med'));
  });
});

describe('melee modifications (doc 11, section 8)', () => {
  const tank = geared(10)[0]!;
  it('one slot on the melee weapon; stats for that weapon, effects grow with rarity', () => {
    const plain = buildSurvivor(CONTENT, tank);
    const nails = buildSurvivor(CONTENT, { ...tank, loadout: { ...tank.loadout, meleeMod: 'mod_nails' } });
    assert.ok(nails.melee!.damage > plain.melee!.damage);
    assert.equal(nails.primary.damage, plain.primary.damage, 'only the melee weapon');
    const rare = buildSurvivor(CONTENT, { ...tank, loadout: { ...tank.loadout, meleeMod: { defId: 'mod_nails', rarity: 5 } } });
    assert.ok(rare.melee!.fx.bleedBp! > nails.melee!.fx.bleedBp!);
    assert.throws(() => buildSurvivor(CONTENT, { ...tank, loadout: { ...tank.loadout, meleeMod: 'red_dot' } }));
  });

  it('barbed wire makes the zombie bleed and slows it', () => {
    const squad = starterSquad(1);
    squad[0] = { ...squad[0]!, loadout: { ...squad[0]!.loadout, meleeMod: 'mod_wire' } };
    const b = new Battle(testContent([[{ zombie: 'runner', count: 30 }]], { difficultyBp: 40000 }), { seed: 2, stageId: 't', squad });
    let bled = false;
    while (!b.done && !bled) {
      b.step();
      bled = b.zombies.some((z) => z.bleedTicks > 0 && z.bleedSrc === 0);
    }
    assert.ok(bled);
  });
});

describe('Protótipo unique lines (doc 11, section 5: fixed per base)', () => {
  const m = geared(10)[1]!;
  it('only a Protótipo of the base carries it', () => {
    const plain = buildSurvivor(CONTENT, { ...m, loadout: { ...m.loadout, primary: { defId: 'rifle_ar', attachments: [], rarity: 6 } } });
    const proto = buildSurvivor(CONTENT, { ...m, loadout: { ...m.loadout, primary: { defId: 'rifle_ar', attachments: [], rarity: 7 } } });
    assert.equal(plain.primary.unique, undefined);
    assert.equal(proto.primary.unique, 'thermal');
    const vest = buildSurvivor(CONTENT, { ...m, loadout: { ...m.loadout, gear: [{ defId: 'vest_plate', rarity: 7 }, { defId: 'boots_military', rarity: 7 }] } });
    assert.deepEqual(vest.uniqueGear, { ceramic: true, kevlarSole: true });
  });

  it('"Placa cerâmica" zeroes the first hit of each zombie', () => {
    const squad = starterSquad(1);
    squad[0] = { ...squad[0]!, loadout: { ...squad[0]!.loadout, gear: [{ defId: 'vest_plate', rarity: 7 }] } };
    const r = play('t', squad, 2, testContent([[{ zombie: 'runner', count: 30 }]], { difficultyBp: 40000 }));
    const zeroOnTank = r.events.filter((e) => e.type === EV.Z_ATTACK && e.b === 0 && e.c === 0).length;
    assert.ok(zeroOnTank > 0);
  });
});
