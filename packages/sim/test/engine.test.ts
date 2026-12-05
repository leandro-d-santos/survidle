import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Battle, buildSurvivor, CONTENT, EV, HALT_TICKS, mitigate, Rng, runBattle, SQUAD_SPEED } from '../src/index.ts';
import type { BattleInput, SquadMember } from '../src/index.ts';
import { geared, starterSquad } from '../scripts/squads.ts';

const input = (seed: number, stageId = 'z1_s3', squad: SquadMember[] = starterSquad(3)): BattleInput => ({
  seed,
  stageId,
  squad,
});

describe('determinism', () => {
  it('same input produces the same result and hash', () => {
    const a = runBattle(CONTENT, input(42));
    const b = runBattle(CONTENT, input(42));
    assert.deepEqual(a, b);
  });

  it('different seeds diverge', () => {
    const a = runBattle(CONTENT, input(1));
    const b = runBattle(CONTENT, input(2));
    assert.notEqual(a.hash, b.hash);
  });

  it('recording events does not change the outcome (client render == server validation)', () => {
    const headless = runBattle(CONTENT, input(7));
    const live = new Battle(CONTENT, input(7), { recordEvents: true });
    let events = 0;
    while (!live.done) {
      live.step();
      events += live.drainEvents().length;
    }
    assert.deepEqual(live.result(), headless);
    assert.ok(events > 100);
  });

  it('fast-forward in chunks equals running straight through', () => {
    const straight = runBattle(CONTENT, input(9));
    const b = new Battle(CONTENT, input(9));
    while (!b.done) b.fastForward(137);
    assert.deepEqual(b.result(), straight);
  });

  it('does not touch Math.random', () => {
    const original = Math.random;
    Math.random = () => {
      throw new Error('Math.random used inside the sim');
    };
    try {
      runBattle(CONTENT, input(3));
    } finally {
      Math.random = original;
    }
  });
});

describe('battle flow', () => {
  it('starts walking toward wave 1 and ends with an END event', () => {
    const b = new Battle(CONTENT, input(5), { recordEvents: true });
    const all = [];
    while (!b.done) {
      b.step();
      all.push(...b.drainEvents());
    }
    assert.equal(all[0]?.type, EV.WALK);
    assert.equal(all[1]?.type, EV.SPAWN);
    assert.equal(all.at(-1)?.type, EV.END);
  });

  it('a strong squad clears an early stage with everyone alive', () => {
    const r = runBattle(CONTENT, input(11, 'z1_s1', geared(20)));
    assert.equal(r.outcome, 'victory');
    assert.ok(r.survivors.every((s) => s.alive));
  });

  it('a weak squad loses the final boss stage', () => {
    const r = runBattle(CONTENT, input(11, 'z1_s10', starterSquad(1)));
    assert.notEqual(r.outcome, 'victory');
  });

  it('kills per kind add up to total kills', () => {
    const r = runBattle(CONTENT, input(13, 'z1_s6', geared(10)));
    const sum = Object.values(r.killsByKind).reduce((a, b) => a + b, 0);
    assert.equal(sum, r.kills);
  });
});

describe('loadout', () => {
  const base = starterSquad(1)[1]!;

  it('attachments change weapon stats', () => {
    const plain = buildSurvivor(CONTENT, base);
    const ext = buildSurvivor(CONTENT, {
      ...base,
      loadout: { ...base.loadout, primary: { defId: 'rifle_ar', attachments: ['mag_extended'] } },
    });
    assert.equal(ext.primary.magSize, Math.trunc(plain.primary.magSize * 1.5));
    assert.ok(ext.primary.reload > plain.primary.reload);
  });

  it('suppressor + subsonic make the weapon quieter', () => {
    const loud = buildSurvivor(CONTENT, base);
    const quiet = buildSurvivor(CONTENT, {
      ...base,
      loadout: { ...base.loadout, ammo: 'subsonic', primary: { defId: 'rifle_ar', attachments: ['suppressor'] } },
    });
    assert.ok(quiet.primary.noise < loud.primary.noise / 3);
  });

  it('a loud squad attracts more zombies than a quiet one', () => {
    const quietSquad = starterSquad(20).map((m) => ({
      ...m,
      loadout: { ...m.loadout, primary: { defId: 'crossbow', attachments: [] } },
    }));
    const loudSquad = starterSquad(20).map((m) => ({
      ...m,
      loadout: { ...m.loadout, primary: { defId: 'shotgun_pump', attachments: [] } },
    }));
    const quiet = runBattle(CONTENT, input(21, 'z1_s5', quietSquad));
    const loud = runBattle(CONTENT, input(21, 'z1_s5', loudSquad));
    assert.ok(loud.attracted > quiet.attracted, `${loud.attracted} > ${quiet.attracted}`);
  });

  it('rejects an attachment the weapon has no slot for', () => {
    assert.throws(
      () =>
        buildSurvivor(CONTENT, {
          ...base,
          loadout: { ...base.loadout, primary: { defId: 'revolver_38', attachments: ['suppressor'] } },
        }),
      /does not fit/,
    );
  });

  it('rejects two attachments in the same slot', () => {
    assert.throws(
      () =>
        buildSurvivor(CONTENT, {
          ...base,
          loadout: { ...base.loadout, primary: { defId: 'rifle_ar', attachments: ['red_dot', 'scope_4x'] } },
        }),
      /duplicate optic/,
    );
  });

  it('rejects two pieces of gear in the same slot', () => {
    assert.throws(
      () =>
        buildSurvivor(CONTENT, {
          ...base,
          loadout: { ...base.loadout, gear: [{ defId: 'vest_kevlar' }, { defId: 'vest_plate' }] },
        }),
      /duplicate gear slot vest/,
    );
  });

  it('rejects unknown ids and bad squad sizes', () => {
    assert.throws(() => runBattle(CONTENT, input(1, 'nope')), /unknown stage/);
    assert.throws(() => runBattle(CONTENT, { seed: 1, stageId: 'z1_s1', squad: [] }), /1 to 5/);
  });
});

describe('math and rng', () => {
  it('armor never blocks all damage', () => {
    assert.equal(mitigate(1, 10_000, 0), 1);
    assert.equal(mitigate(100, 0, 0), 100);
    assert.equal(mitigate(100, 100, 0), 50);
    assert.equal(mitigate(100, 100, 10000), 100);
  });

  it('rng stays in range and is roughly uniform', () => {
    const rng = new Rng(99);
    const buckets = new Array<number>(10).fill(0);
    for (let i = 0; i < 100_000; i++) {
      const v = rng.int(10);
      assert.ok(v >= 0 && v < 10);
      buckets[v]!++;
    }
    for (const b of buckets) assert.ok(b > 9_000 && b < 11_000, `bucket ${b}`);
  });

  it('rng sequence is stable across versions (golden values)', () => {
    const rng = new Rng(12345);
    const seq = [rng.next(), rng.next(), rng.next()];
    assert.deepEqual(seq, GOLDEN_RNG_12345);
  });
});

// Locks the RNG output: if this changes, every saved replay and server validation breaks.
const GOLDEN_RNG_12345 = [518667457, 440444462, 4232892992];

describe('waves and walking', () => {
  const collect = (inp: BattleInput) => {
    const b = new Battle(CONTENT, inp, { recordEvents: true });
    const all = [];
    while (!b.done) {
      b.step();
      all.push(...b.drainEvents());
    }
    return { b, all, r: b.result() };
  };

  it('a won stage walks, meets and clears every wave in order', () => {
    const { all, r } = collect(input(11, 'z1_s1', geared(20)));
    assert.equal(r.outcome, 'victory');
    const waves = CONTENT.stages['d1_m1_s1']!.waves.length;
    assert.equal(r.waves, waves);
    const flow = all.filter((e) => e.type === EV.WALK || e.type === EV.WAVE || e.type === EV.WAVE_CLEAR);
    assert.equal(flow.length, waves * 3);
    flow.forEach((e, i) => {
      assert.equal(e.type, [EV.WALK, EV.WAVE, EV.WAVE_CLEAR][i % 3]);
      assert.equal(e.a, Math.floor(i / 3));
    });
  });

  it('nobody fights before the first wave wakes up', () => {
    const { all } = collect(input(5, 'z1_s3'));
    const wave = all.find((e) => e.type === EV.WAVE)!;
    const firstShot = all.find((e) => e.type === EV.SHOT || e.type === EV.HIT || e.type === EV.Z_ATTACK)!;
    assert.ok(firstShot.t >= wave.t + HALT_TICKS, `${firstShot.t} >= ${wave.t} + ${HALT_TICKS}`);
  });

  it('the first walk takes walkDist / speed ticks', () => {
    const { all } = collect(input(5, 'z1_s1'));
    const wave = all.find((e) => e.type === EV.WAVE)!;
    assert.equal(wave.t, Math.ceil(CONTENT.stages['d1_m1_s1']!.walkDist / SQUAD_SPEED) - 1);
  });

  it('the squad walks at the pace of its slowest member', () => {
    const squad = starterSquad(3);
    squad[2] = { ...squad[2]!, loadout: { ...squad[2]!.loadout, gear: [{ defId: 'backpack_hiking', bonusMods: [{ stat: 'speed', pctBp: -5000 }] }] } };
    const fast = collect(input(5, 'z1_s1')).all.find((e) => e.type === EV.WALK)!;
    const slow = collect(input(5, 'z1_s1', squad)).all.find((e) => e.type === EV.WALK)!;
    assert.equal(fast.b, SQUAD_SPEED);
    assert.equal(slow.b, SQUAD_SPEED / 2);
  });

  it('noise brings zombies from behind, and they go for the last one in line', () => {
    let rear = 0;
    let rearAttacks = 0;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const { b, all, r } = collect(input(seed, 'z1_s7', starterSquad(10)));
      rear += r.attractedRear;
      const rearUids = new Set(all.filter((e) => e.type === EV.SPAWN && e.c < b.survivors.at(-1)!.x).map((e) => e.a));
      const standing = new Set(b.survivors.map((s) => s.idx));
      for (const e of all) {
        if (e.type === EV.DOWN) standing.delete(e.a);
        if (e.type === EV.Z_ATTACK && rearUids.has(e.a)) {
          rearAttacks++;
          // melee from behind lands on the rearmost survivor still standing at that moment
          assert.equal(e.b, Math.max(...standing));
        }
      }
    }
    assert.ok(rear > 0, 'no zombie came from behind');
    assert.ok(rearAttacks > 0, 'rear zombies never reached the squad');
  });

  it('a downed survivor stays down for the rest of the stage', () => {
    const { all } = collect(input(11, 'z1_s9', starterSquad(1)));
    const downed = new Set(all.filter((e) => e.type === EV.DOWN).map((e) => e.a));
    assert.ok(downed.size > 0);
    for (const e of all) {
      if (e.type === EV.DOWN) continue;
      if ((e.type === EV.SHOT || e.type === EV.HEAL) && downed.has(e.a)) {
        const downAt = all.find((d) => d.type === EV.DOWN && d.a === e.a)!.t;
        assert.ok(e.t <= downAt, `survivor ${e.a} acted at ${e.t} after going down at ${downAt}`);
      }
    }
  });
});
