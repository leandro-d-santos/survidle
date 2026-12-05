import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildSurvivor,
  CHEST_DEFS,
  CONTENT,
  DROP_POOL,
  itemFixedBp,
  itemLevelBp,
  itemPctBp,
  LINES,
  LINES_BY_RARITY,
  overweight,
  Rng,
  rollChestItem,
  rollLines,
  runBattle,
  scaleItemMods,
} from '../src/index.ts';
import type { SquadMember } from '../src/index.ts';
import { starterSquad } from '../scripts/squads.ts';

const kaio = starterSquad(1)[1]!;
const withPrimary = (m: SquadMember, primary: SquadMember['loadout']['primary']): SquadMember => ({
  ...m,
  loadout: { ...m.loadout, primary },
});

describe('items: scaling', () => {
  it('a plain id is a Sucata level-1 item', () => {
    const a = buildSurvivor(CONTENT, kaio);
    const b = buildSurvivor(CONTENT, withPrimary(kaio, { defId: 'rifle_ar', attachments: [], rarity: 1, level: 1, lines: [] }));
    assert.deepEqual(a, b);
  });

  it('level curve: 1.06^(level-1), integer and stable', () => {
    assert.equal(itemLevelBp(1), 10000);
    assert.equal(itemLevelBp(2), 10600);
    assert.ok(Math.abs(itemLevelBp(14) / 10000 - 1.06 ** 13) < 0.002);
  });

  it("doc example: Militar assault rifle, level 14 → 38 × 1.75 × 2.13 ≈ 141", () => {
    const dmg = Math.trunc((38 * itemFixedBp({ rarity: 5, level: 14 })) / 10000);
    assert.ok(dmg >= 140 && dmg <= 142, String(dmg));
  });

  it('weapon damage follows the item rarity and level', () => {
    const base = buildSurvivor(CONTENT, kaio).primary.damage;
    const mil = buildSurvivor(CONTENT, withPrimary(kaio, { defId: 'rifle_ar', attachments: [], rarity: 5, level: 1 })).primary.damage;
    assert.ok(Math.abs(mil - base * 1.75) <= 2, `${mil} vs ${base}`);
  });

  it('percent values grow softly with rarity (0.6 + 0.4 × rarity), never with level', () => {
    assert.equal(itemPctBp(1), 10000);
    assert.equal(itemPctBp(7), 16000);
    const [up] = scaleItemMods([{ stat: 'critChance', flat: 300 }], { rarity: 7, level: 30 });
    assert.equal(up!.flat, 480);
  });

  it('only the good side grows: a scope keeps its -10% fire rate', () => {
    const scope = CONTENT.attachments['scope_4x']!.mods;
    const scaled = scaleItemMods(scope, { rarity: 7 });
    const slow = scaled.find((m) => m.stat === 'fireInterval')!;
    assert.equal(slow.pctBp, 1000);
    assert.ok(scaled.find((m) => m.stat === 'critChance')!.flat! > 800);
  });

  it('armor and life on gear grow with rarity and level', () => {
    const gear = (rarity: number, level: number) =>
      buildSurvivor(CONTENT, { ...kaio, loadout: { ...kaio.loadout, gear: [{ defId: 'vest_kevlar', rarity, level }] } }).armor;
    assert.ok(gear(5, 1) > gear(1, 1));
    assert.ok(gear(1, 10) > gear(1, 1));
  });

  it("a weapon's lines only count for that weapon", () => {
    const lined = withPrimary(kaio, { defId: 'rifle_ar', attachments: [], lines: [{ stat: 'damage', pctBp: 1000, line: 'well_kept' }] });
    lined.loadout.secondary = { defId: 'pistol_9mm', attachments: [] };
    const s = buildSurvivor(CONTENT, lined);
    const plain = buildSurvivor(CONTENT, { ...lined, loadout: { ...lined.loadout, primary: { defId: 'rifle_ar', attachments: [] } } });
    assert.ok(s.primary.damage > plain.primary.damage);
    assert.equal(s.secondary!.damage, plain.secondary!.damage);
  });
});

describe('items: lines', () => {
  it('count follows the rarity and lines never repeat', () => {
    const rng = new Rng(4);
    for (let r = 1; r <= 7; r++) {
      for (let i = 0; i < 50; i++) {
        const lines = rollLines(rng, 'weapon', r, 5);
        assert.equal(lines.length, LINES_BY_RARITY[r - 1]);
        assert.equal(new Set(lines.map((l) => l.line)).size, lines.length);
      }
    }
  });

  it('each line lands in its range × the rarity factor, with the right sign', () => {
    const rng = new Rng(8);
    for (let i = 0; i < 500; i++) {
      const rarity = 2 + rng.int(6);
      for (const m of rollLines(rng, 'gear', rarity, 1)) {
        const def = LINES.find((l) => l.id === m.line)!;
        const v = m.pctBp ?? m.flat!;
        const lo = Math.min(Math.abs(def.min), Math.abs(def.max));
        const hi = Math.max(Math.abs(def.min), Math.abs(def.max));
        const f = itemPctBp(rarity) / 10000;
        assert.equal(Math.sign(v), Math.sign(def.min));
        assert.ok(Math.abs(v) >= Math.floor(lo * f) && Math.abs(v) <= Math.ceil(hi * f), `${m.line} ${v}`);
      }
    }
  });

  it('attachments and throwables have no lines; weapons and gear never get the other group', () => {
    const rng = new Rng(1);
    assert.equal(rollLines(rng, 'attachment', 7, 1).length, 0);
    assert.equal(rollLines(rng, 'throwable', 7, 1).length, 0);
    for (let i = 0; i < 200; i++) {
      for (const m of rollLines(rng, 'weapon', 7, 1)) assert.ok(LINES.find((l) => l.id === m.line)!.groups.includes('firearm'));
      for (const m of rollLines(rng, 'melee', 7, 1)) assert.ok(LINES.find((l) => l.id === m.line)!.groups.includes('melee'));
    }
  });
});

describe('items: weight', () => {
  it('load bands: free up to 50%, slower walk to 100%, everything slower beyond', () => {
    assert.deepEqual(overweight(100, 300), { loadBp: 3333, walkBp: 0, fireBp: 0 });
    assert.equal(overweight(300, 300).walkBp, 2000);
    assert.equal(overweight(300, 300).fireBp, 0);
    const over = overweight(400, 300); // 10 points over
    assert.equal(over.walkBp, 4000);
    assert.equal(over.fireBp, 2000);
    assert.equal(overweight(2000, 300).walkBp, 5000);
    assert.equal(overweight(2000, 300).fireBp, 4000);
  });

  it('capacity = 20 + Strength ÷ 5 + backpack', () => {
    const s = buildSurvivor(CONTENT, kaio);
    assert.equal(s.capacityDeci, (20 + 10) * 10);
    const bag = buildSurvivor(CONTENT, { ...kaio, loadout: { ...kaio.loadout, gear: [{ defId: 'backpack_hiking' }] } });
    assert.equal(bag.capacityDeci, (20 + 10 + 8) * 10);
  });

  it('overweight slows the squad and the trigger; "Leve" helps', () => {
    const heavy: SquadMember = {
      ...kaio,
      loadout: {
        primary: { defId: 'sniper_bolt', attachments: [] },
        secondary: { defId: 'shotgun_pump', attachments: [] },
        melee: 'fire_axe',
        throwable: 'grenade',
        gear: [{ defId: 'vest_plate' }, { defId: 'helmet_moto' }, { defId: 'boots_military' }, { defId: 'pants_cargo' }],
      },
    };
    const light = buildSurvivor(CONTENT, kaio);
    const h = buildSurvivor(CONTENT, heavy);
    assert.ok(h.loadBp > 5000);
    assert.ok(h.speedBp < light.speedBp);
    const lighter = buildSurvivor(CONTENT, {
      ...heavy,
      loadout: { ...heavy.loadout, gear: [{ defId: 'vest_plate', lines: [{ stat: 'weight', pctBp: -2000, line: 'light' }] }, ...heavy.loadout.gear.slice(1)] },
    });
    assert.ok(lighter.weightDeci < h.weightDeci);
  });
});

describe('items: chest drops', () => {
  it('drops respect the stage, the chest rarity table and already unlocked ammo', () => {
    const rng = new Rng(21);
    for (let i = 0; i < 2000; i++) {
      const d = rollChestItem(rng, 'backpack', 1, ['fmj']);
      const entry = DROP_POOL.find((e) => e.id === d.defId)!;
      assert.ok(entry.minStage <= 1);
      if (d.kind !== 'ammo') {
        assert.equal(d.level, 1);
        assert.ok(CHEST_DEFS.backpack.oddsBp[d.rarity - 1]! > 0);
      }
    }
    const all = DROP_POOL.filter((e) => e.kind === 'ammo').map((e) => e.id);
    for (let i = 0; i < 500; i++) assert.notEqual(rollChestItem(rng, 'tactical', 10, all).kind, 'ammo');
  });

  it('every droppable item builds and fights at any rarity', () => {
    const rng = new Rng(5);
    for (let i = 0; i < 40; i++) {
      const d = rollChestItem(rng, 'airdrop', 10);
      if (d.kind !== 'weapon') continue;
      const squad = starterSquad(3).map((m) => withPrimary(m, { defId: d.defId, attachments: [], rarity: d.rarity, level: d.level, lines: d.lines }));
      runBattle(CONTENT, { seed: i, stageId: 'z1_s1', squad });
    }
  });
});
