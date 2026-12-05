import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ABILITY_LIST,
  Battle,
  buildSurvivor,
  CONTENT,
  defaultAbilities,
  EV,
  KIT_BY_SURVIVOR,
  KITS,
  kitScaleBp,
  normalizeAbilities,
  runBattle,
} from '../src/index.ts';
import type { SquadMember } from '../src/index.ts';
import { starterSquad } from '../scripts/squads.ts';

const ROLE_SLOT = { tank: 0, shooter: 1, medic: 2, engineer: 3, scout: 4 } as const;

/** The starter squad with one member swapped for `survivorId`, in its role's slot. */
function withMember(survivorId: string, level: number, patch: Partial<SquadMember> = {}): SquadMember[] {
  const squad = starterSquad(level);
  const slot = ROLE_SLOT[CONTENT.survivors[survivorId]!.role];
  squad[slot] = { ...squad[slot]!, survivorId, ...patch };
  return squad;
}

function abilityEvents(squad: SquadMember[], stageId: string, seed: number): { used: Set<string>; types: Set<number> } {
  const b = new Battle(CONTENT, { seed, stageId, squad }, { recordEvents: true });
  const used = new Set<string>();
  const types = new Set<number>();
  while (!b.done) {
    b.step();
    for (const e of b.drainEvents()) {
      types.add(e.type);
      if (e.type === EV.ABILITY) used.add(ABILITY_LIST[e.b - 1]!.id);
    }
  }
  return { used, types };
}

describe('kits: data', () => {
  it('15 characters, each with a passive and 5 distinct abilities', () => {
    assert.equal(KITS.length, 15);
    for (const id of Object.keys(CONTENT.survivors)) assert.ok(KIT_BY_SURVIVOR[id], `kit for ${id}`);
    assert.equal(new Set(ABILITY_LIST.map((a) => a.id)).size, 75);
    for (const k of KITS) {
      assert.equal(k.abilities.length, 5);
      assert.ok(k.passive.name && k.passive.desc);
      for (const a of k.abilities) assert.ok(a.cooldown > 0 && a.desc.length > 10, a.id);
    }
  });

  it('a copy equips two abilities of its own kit; bad picks fall back to the defaults', () => {
    assert.deepEqual(defaultAbilities('kaio'), ['foco', 'ponto_fraco']);
    assert.deepEqual(normalizeAbilities('kaio', ['respirar', 'respirar', 'curativo']), ['respirar', 'foco']);
    assert.deepEqual(normalizeAbilities('kaio', undefined), ['foco', 'ponto_fraco']);
    assert.deepEqual(buildSurvivor(CONTENT, { ...starterSquad(1)[1]!, abilities: ['ponto_fraco', 'transfixante'] }).abilities, ['ponto_fraco', 'transfixante']);
  });

  it('↑ numbers scale as in the doc: Civil ★50 ×1.0, Elite ★30 ×1.16, Mito ★100 ×2.1', () => {
    assert.equal(kitScaleBp(1, 50), 10000);
    assert.equal(kitScaleBp(5, 30), 11600);
    assert.equal(kitScaleBp(7, 100), 21000);
  });
});

describe('kits: passives on the sheet', () => {
  const base = starterSquad(1);
  it("Tião: a shotgun gets one more pellet and uses Strength for damage", () => {
    const strong = { strength: 100, aim: 0, vigor: 50, resistance: 50, handling: 50, technique: 50 };
    const tiao = buildSurvivor(CONTENT, { ...base[0]!, survivorId: 'tiao', rarity: 6, attrs: strong });
    const other = buildSurvivor(CONTENT, { ...base[0]!, survivorId: 'kaio', rarity: 6, attrs: strong });
    assert.equal(tiao.primary.pellets, other.primary.pellets + 1);
    assert.ok(tiao.primary.damage > other.primary.damage);
  });

  it('Iara: the crossbow is silent and hits 20% harder', () => {
    const iara = buildSurvivor(CONTENT, { ...base[4]!, survivorId: 'iara' });
    const kaio = buildSurvivor(CONTENT, { ...base[4]!, survivorId: 'kaio' });
    assert.equal(iara.primary.noise, 0);
    assert.ok(iara.primary.damage > kaio.primary.damage);
  });

  it('Duda reloads 20% faster; Jéssica and Zé come back sooner', () => {
    const duda = buildSurvivor(CONTENT, { ...base[1]!, survivorId: 'duda' });
    const kaio = buildSurvivor(CONTENT, base[1]!);
    assert.ok(duda.primary.reload < kaio.primary.reload);
    assert.equal(buildSurvivor(CONTENT, { ...base[2]!, survivorId: 'jessica' }).cooldownBp, 7500);
    const ze = buildSurvivor(CONTENT, { ...base[4]!, survivorId: 'ze', loadout: { ...base[4]!.loadout, throwable: 'grenade' } });
    const rato = buildSurvivor(CONTENT, { ...base[4]!, loadout: { ...base[4]!.loadout, throwable: 'grenade' } });
    assert.ok(ze.throwCooldown < rato.throwCooldown);
  });

  it("Tina: the team's attachments give 15% more", () => {
    const m: SquadMember = { ...base[1]!, loadout: { ...base[1]!.loadout, primary: { defId: 'rifle_ar', attachments: ['scope_4x'] } } };
    const alone = buildSurvivor(CONTENT, m);
    const withTina = buildSurvivor(CONTENT, m, { attachmentBp: 11500 });
    assert.ok(withTina.primary.critChance > alone.primary.critChance);
  });
});

describe('kits: abilities in battle', () => {
  it('every ability fires in a real fight', () => {
    const missing: string[] = [];
    for (const a of ABILITY_LIST) {
      const kit = KIT_BY_SURVIVOR[a.survivorId]!;
      const partner = kit.abilities.find((x) => x.id !== a.id)!.id;
      // "Caixa de granada" needs someone with a throwable
      const patch: Partial<SquadMember> = { abilities: [a.id, partner] };
      let seen = false;
      for (const [stage, lv] of [['z1_s7', 10], ['z1_s9', 10], ['z1_s4', 5]] as const) {
        for (let seed = 1; seed <= 3 && !seen; seed++) {
          const squad = withMember(a.survivorId, lv, patch);
          if (a.id === 'caixa_granada') squad.forEach((m) => (m.loadout = { ...m.loadout, throwable: 'grenade' }));
          seen = abilityEvents(squad, stage, seed).used.has(a.id);
        }
        if (seen) break;
      }
      if (!seen) missing.push(a.id);
    }
    assert.deepEqual(missing, []);
  });

  it('Graça builds a barricade at every wave', () => {
    const b = new Battle(CONTENT, { seed: 3, stageId: 'z1_s2', squad: withMember('graca', 10) }, { recordEvents: true });
    let built = 0;
    while (!b.done) {
      b.step();
      for (const e of b.drainEvents()) if (e.type === EV.BARRICADE && e.a > 0 && e.a === e.b) built++;
    }
    assert.equal(b.outcome, 'victory');
    assert.ok(built >= b.stage.waves.length, `built ${built}`);
  });

  it('Jéssica brings someone back with "Reanimar"', () => {
    let revived = false;
    for (let seed = 1; seed <= 10 && !revived; seed++) {
      revived = abilityEvents(withMember('jessica', 10, { abilities: ['reanimar', 'primeiros_socorros'] }), 'z1_s8', seed).types.has(EV.REVIVE);
    }
    assert.ok(revived);
  });

  it('kits stay deterministic: same input, same hash', () => {
    const squad: SquadMember[] = [
      { ...starterSquad(8)[0]!, survivorId: 'graca', abilities: ['arame', 'gargalo'] },
      { ...starterSquad(8)[1]!, survivorId: 'tiao', abilities: ['varrer_rua', 'sem_economia'] },
      { ...starterSquad(8)[2]!, survivorId: 'osvaldo', abilities: ['analgesico', 'estimulante'] },
      { ...starterSquad(8)[3]!, survivorId: 'cris', abilities: ['drone', 'frequencia'] },
      { ...starterSquad(8)[4]!, survivorId: 'ze', abilities: ['traque', 'fumaca'] },
    ];
    const a = runBattle(CONTENT, { seed: 77, stageId: 'z1_s6', squad });
    const b = runBattle(CONTENT, { seed: 77, stageId: 'z1_s6', squad });
    assert.equal(a.hash, b.hash);
    assert.equal(a.ticks, b.ticks);
  });
});
