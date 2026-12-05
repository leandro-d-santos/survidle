/**
 * Items as exemplars (handoff doc 11): base + rarity (provenance) + level (stage
 * where it dropped) + rolled lines. Rolled outside the battle (chest opening,
 * decided by the server) with the seeded Rng.
 */
import { rarityDef, rollRarity } from './copies.ts';
import type { Chest } from './copies.ts';
import { BP, mulBp } from './math.ts';
import { Rng } from './rng.ts';
import type { Content, ItemRef, ItemRoll, Mod, StatKey } from './types.ts';

export const ITEM_KINDS = ['weapon', 'attachment', 'gear', 'melee', 'throwable'] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];
/** what a chest can hold: an item, or a new ammo type (ammo has no rarity) */
export type DropKind = ItemKind | 'ammo';

/** extra lines per rarity tier 1..7 (doc 11, section 3) */
export const LINES_BY_RARITY = [0, 1, 1, 2, 2, 3, 3] as const;
export const MAX_ITEM_LEVEL = 200;

/** Stats where a smaller number is the better one. */
const LOWER_IS_BETTER = new Set<StatKey>(['fireInterval', 'reload', 'noise', 'cooldown', 'weight', 'fireTaken', 'acidTaken']);
/** Fixed values that grow with rarity AND level; everything else is a % that grows only with rarity. */
const FIXED_STATS = new Set<StatKey>(['hp', 'armor']);

/** 1.06^(level − 1) in bp, compounded in integers so every device agrees. */
export function itemLevelBp(level: number): number {
  let bp = BP;
  const n = Math.min(MAX_ITEM_LEVEL, Math.max(1, Math.trunc(level))) - 1;
  for (let i = 0; i < n; i++) bp = Math.trunc((bp * 10600) / BP);
  return bp;
}

/** fixed values (damage, armor, life): base × rarity × 1.06^(level − 1) */
export function itemFixedBp(roll: ItemRoll): number {
  return mulBp(rarityDef(roll.rarity ?? 1).multBp, itemLevelBp(roll.level ?? 1));
}

/** % values (attachments, gadgets, lines): base × (0.6 + 0.4 × rarity); never with level */
export function itemPctBp(rarity: number): number {
  return 6000 + Math.trunc((rarityDef(rarity).multBp * 4) / 10);
}

const isGood = (stat: StatKey, value: number): boolean => (LOWER_IS_BETTER.has(stat) ? value < 0 : value > 0);

/**
 * Scales a base's own mods by the item's rarity and level. Only the good side
 * grows: a scope's −10% fire rate stays −10% on a Protótipo.
 */
export function scaleItemMods(mods: Mod[], roll: ItemRoll): Mod[] {
  const fixed = itemFixedBp(roll);
  const pct = itemPctBp(roll.rarity ?? 1);
  return mods.map((m) => {
    const out: Mod = { ...m };
    if (m.flat !== undefined && isGood(m.stat, m.flat)) out.flat = mulBp(m.flat, FIXED_STATS.has(m.stat) ? fixed : pct);
    if (m.pctBp !== undefined && isGood(m.stat, m.pctBp)) out.pctBp = mulBp(m.pctBp, pct);
    return out;
  });
}

/** Grows only the good side of each mod by `bp` (Tina's passive: team attachments +15%). */
export function boostGood(mods: Mod[], bp: number): Mod[] {
  return mods.map((m) => {
    const out: Mod = { ...m };
    if (m.flat !== undefined && isGood(m.stat, m.flat)) out.flat = mulBp(m.flat, bp);
    if (m.pctBp !== undefined && isGood(m.stat, m.pctBp)) out.pctBp = mulBp(m.pctBp, bp);
    return out;
  });
}

export function normalizeItem(ref: ItemRef): { defId: string } & Required<ItemRoll> {
  if (typeof ref === 'string') return { defId: ref, rarity: 1, level: 1, lines: [] };
  return { defId: ref.defId, rarity: ref.rarity ?? 1, level: ref.level ?? 1, lines: ref.lines ?? [] };
}

// --------------------------------------------------- Protótipo unique lines

/**
 * The named effect every Protótipo of a base carries (doc 11, section 5: fixed per base).
 * The ballistic shield's "Visor blindado" waits for shields.
 */
export const PROTOTYPE_UNIQUE: Record<string, { id: 'thermal' | 'experimental' | 'ceramic' | 'kevlarSole'; name: string; desc: string }> = {
  rifle_ar: { id: 'thermal', name: 'Mira térmica', desc: '+10% de crítico à noite e atira primeiro no Inchado' },
  sniper_bolt: { id: 'experimental', name: 'Munição experimental', desc: 'O tiro atravessa o primeiro zumbi' },
  vest_plate: { id: 'ceramic', name: 'Placa cerâmica', desc: 'O primeiro golpe de cada zumbi é zerado' },
  boots_military: { id: 'kevlarSole', name: 'Solado de kevlar', desc: 'Imune a poças e gás no chão' },
};
export const PROTOTYPE_RARITY = 7;

// ------------------------------------------------------------------ lines

type LineGroup = 'firearm' | 'melee' | 'gear';

export interface LineDef {
  id: string;
  name: string;
  groups: LineGroup[];
  stat: StatKey;
  mode: 'pct' | 'flat';
  /** range before the rarity factor (bp for pct, units for flat); sign = direction */
  min: number;
  max: number;
  /** also grows with the item level (fixed values) */
  byLevel?: boolean;
}

/** doc 11, section 5. */
export const LINES: readonly LineDef[] = [
  { id: 'well_kept', name: 'Bem conservada', groups: ['firearm', 'melee'], stat: 'damage', mode: 'pct', min: 400, max: 800 },
  { id: 'tuned_trigger', name: 'Gatilho ajustado', groups: ['firearm'], stat: 'fireInterval', mode: 'pct', min: -300, max: -600 },
  { id: 'floated_barrel', name: 'Cano flutuado', groups: ['firearm'], stat: 'critChance', mode: 'flat', min: 200, max: 400 },
  { id: 'polished_chamber', name: 'Câmara polida', groups: ['firearm'], stat: 'reload', mode: 'pct', min: -400, max: -800 },
  { id: 'long_barrel', name: 'Cano longo', groups: ['firearm'], stat: 'range', mode: 'pct', min: 500, max: 1000 },
  { id: 'new_rifling', name: 'Raiamento novo', groups: ['firearm'], stat: 'armorPen', mode: 'flat', min: 400, max: 800 },
  { id: 'quiet', name: 'Silenciosa', groups: ['firearm'], stat: 'noise', mode: 'pct', min: -800, max: -1500 },
  { id: 'razor_edge', name: 'Fio de navalha', groups: ['melee'], stat: 'critChance', mode: 'flat', min: 300, max: 500 },
  { id: 'rubber_grip', name: 'Cabo emborrachado', groups: ['melee'], stat: 'fireInterval', mode: 'pct', min: -400, max: -800 },
  { id: 'reinforced_seams', name: 'Costura reforçada', groups: ['gear'], stat: 'armor', mode: 'flat', min: 4, max: 8, byLevel: true },
  { id: 'padded', name: 'Acolchoado', groups: ['gear'], stat: 'hp', mode: 'pct', min: 300, max: 600 },
  { id: 'extra_pockets', name: 'Bolsos extras', groups: ['gear'], stat: 'magSize', mode: 'pct', min: 500, max: 1000 },
  { id: 'snug_fit', name: 'Ajuste firme', groups: ['gear'], stat: 'reload', mode: 'pct', min: -300, max: -600 },
  { id: 'light', name: 'Leve', groups: ['firearm', 'melee', 'gear'], stat: 'weight', mode: 'pct', min: -1000, max: -2000 },
  // fire (Carbonizado, Tocha, Inchado) and acid (Cuspidor, Hemorrágico, Putrefato) from maps 2-3
  { id: 'antiflame', name: 'Antichamas', groups: ['gear'], stat: 'fireTaken', mode: 'pct', min: -800, max: -1500 },
  { id: 'antiacid', name: 'Antiácido', groups: ['gear'], stat: 'acidTaken', mode: 'pct', min: -1000, max: -2000 },
];

export const LINE_BY_ID: Record<string, LineDef> = Object.fromEntries(LINES.map((l) => [l.id, l]));

function lineGroup(kind: ItemKind): LineGroup | null {
  return kind === 'weapon' ? 'firearm' : kind === 'melee' ? 'melee' : kind === 'gear' ? 'gear' : null;
}

/** Rolls the extra lines: count by rarity, never the same line twice, value inside the range × rarity. */
export function rollLines(rng: Rng, kind: ItemKind, rarity: number, level: number): Mod[] {
  const group = lineGroup(kind);
  if (group === null) return [];
  const pool = LINES.filter((l) => l.groups.includes(group));
  const n = Math.min(pool.length, LINES_BY_RARITY[rarityDef(rarity).tier - 1]!);
  const out: Mod[] = [];
  for (let i = 0; i < n; i++) {
    const line = pool.splice(rng.int(pool.length), 1)[0]!;
    const lo = Math.min(Math.abs(line.min), Math.abs(line.max));
    const hi = Math.max(Math.abs(line.min), Math.abs(line.max));
    const sign = line.min < 0 ? -1 : 1;
    let v = mulBp(lo + rng.int(hi - lo + 1), itemPctBp(rarity));
    if (line.byLevel) v = mulBp(v, itemLevelBp(level));
    v = Math.max(1, v) * sign;
    out.push(line.mode === 'pct' ? { stat: line.stat, pctBp: v, line: line.id } : { stat: line.stat, flat: v, line: line.id });
  }
  return out;
}

// ------------------------------------------------------------------ drops

export interface DropEntry {
  kind: DropKind;
  id: string;
  /** first stage it can drop on */
  minStage: number;
  /** only on this map (set pieces: doc 11, section 9) */
  map?: number;
}

/** Bases that chests can hold in Zone 1, unlocked stage by stage. */
export const DROP_POOL: readonly DropEntry[] = [
  { kind: 'weapon', id: 'pistol_9mm', minStage: 1 },
  { kind: 'weapon', id: 'smg_compact', minStage: 1 },
  { kind: 'weapon', id: 'rifle_ar', minStage: 1 },
  { kind: 'weapon', id: 'shotgun_pump', minStage: 1 },
  { kind: 'weapon', id: 'crossbow', minStage: 1 },
  { kind: 'melee', id: 'machete', minStage: 1 },
  { kind: 'gear', id: 'vest_kevlar', minStage: 1 },
  { kind: 'attachment', id: 'red_dot', minStage: 1 },
  { kind: 'attachment', id: 'mag_quick', minStage: 1 },
  { kind: 'gear', id: 'helmet_moto', minStage: 1 },
  { kind: 'gear', id: 'pants_cargo', minStage: 1 },
  { kind: 'attachment', id: 'stock_tactical', minStage: 2 },
  { kind: 'attachment', id: 'grip_vertical', minStage: 2 },
  { kind: 'gear', id: 'boots_military', minStage: 2 },
  { kind: 'gear', id: 'backpack_hiking', minStage: 2 },
  { kind: 'weapon', id: 'revolver_38', minStage: 2 },
  { kind: 'melee', id: 'bat_nails', minStage: 2 },
  { kind: 'ammo', id: 'hollow', minStage: 2 },
  { kind: 'attachment', id: 'compensator', minStage: 3 },
  { kind: 'attachment', id: 'mag_extended', minStage: 3 },
  { kind: 'gear', id: 'gadget_radio', minStage: 3 },
  { kind: 'gear', id: 'gadget_medkit', minStage: 3 },
  { kind: 'throwable', id: 'grenade', minStage: 3 },
  { kind: 'ammo', id: 'subsonic', minStage: 3 },
  { kind: 'attachment', id: 'suppressor', minStage: 4 },
  { kind: 'gear', id: 'vest_plate', minStage: 4 },
  { kind: 'weapon', id: 'sniper_bolt', minStage: 4 },
  { kind: 'throwable', id: 'molotov', minStage: 4 },
  { kind: 'ammo', id: 'ap', minStage: 4 },
  { kind: 'attachment', id: 'scope_4x', minStage: 5 },
  { kind: 'gear', id: 'gadget_earplugs', minStage: 5 },
  { kind: 'throwable', id: 'flashbang', minStage: 5 },
  { kind: 'melee', id: 'fire_axe', minStage: 6 },
  { kind: 'ammo', id: 'incendiary', minStage: 6 },
  // melee modifications
  { kind: 'attachment', id: 'mod_tape', minStage: 3 },
  { kind: 'attachment', id: 'mod_nails', minStage: 4 },
  { kind: 'attachment', id: 'mod_sledge', minStage: 5 },
  { kind: 'attachment', id: 'mod_serrated', minStage: 6 },
  { kind: 'attachment', id: 'mod_gas_rag', minStage: 7 },
  { kind: 'attachment', id: 'mod_wire', minStage: 8 },
  { kind: 'attachment', id: 'mod_taser', minStage: 9 },
  // set pieces drop on their map, any difficulty
  ...['helmet_obra', 'vest_obra', 'pants_obra', 'boots_obra', 'backpack_obra', 'gadget_obra'].map((id) => ({ kind: 'gear' as const, id, minStage: 3, map: 1 })),
  ...['helmet_fire', 'vest_fire', 'pants_fire', 'boots_fire', 'backpack_fire', 'gadget_fire'].map((id) => ({ kind: 'gear' as const, id, minStage: 1, map: 2 })),
  ...['helmet_med', 'vest_med', 'pants_med', 'boots_med', 'backpack_med'].map((id) => ({ kind: 'gear' as const, id, minStage: 1, map: 3 })),
];

/** map of a global stage, without importing the content (MAP_COUNT maps of 10 stages) */
let mapOfStage: (stage: number) => number = () => 1;
export function setMapOfStage(f: (stage: number) => number): void {
  mapOfStage = f;
}

export type ItemDrop =
  | { kind: 'ammo'; defId: string }
  | ({ kind: ItemKind; defId: string } & Required<ItemRoll>);

/**
 * Item inside a chest: base from the stage's pool (ammo types already unlocked
 * are skipped), rarity from the chest's table, level = stage minus 0..ITEM_LEVEL_SPREAD
 * (so a better item is a lucky find, not a given), lines from the seed.
 */
export const ITEM_LEVEL_SPREAD = 3;

export function rollChestItem(rng: Rng, chest: Chest, stage: number, unlockedAmmo: readonly string[] = []): ItemDrop {
  const map = mapOfStage(stage);
  const pool = DROP_POOL.filter((e) => e.minStage <= stage && (e.map === undefined || e.map === map) && !(e.kind === 'ammo' && unlockedAmmo.includes(e.id)));
  const pick = pool[rng.int(pool.length)]!;
  if (pick.kind === 'ammo') return { kind: 'ammo', defId: pick.id };
  const rarity = rollRarity(rng, chest);
  const level = Math.max(1, stage - rng.int(ITEM_LEVEL_SPREAD + 1));
  return { kind: pick.kind, defId: pick.id, rarity, level, lines: rollLines(rng, pick.kind, rarity, level) };
}

/** Name of a base, for any item kind. */
export function itemBaseName(content: Content, kind: DropKind, id: string): string {
  const table = {
    weapon: content.weapons,
    attachment: content.attachments,
    gear: content.gear,
    melee: content.melee,
    throwable: content.throwables,
    ammo: content.ammo,
  }[kind] as Record<string, { name: string }>;
  return table[id]?.name ?? id;
}

