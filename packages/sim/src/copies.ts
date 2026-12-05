/**
 * Copies: the survivors the player owns. A copy is a character plus a rarity,
 * 6 rolled attributes and a level (handoff doc 09, sections 1-5).
 *
 * Rolling happens outside the battle (chest opening, decided by the server),
 * but uses the same seeded Rng so it can be replayed and audited.
 */
import { BP } from './math.ts';
import { Rng } from './rng.ts';
import { ATTRS } from './types.ts';
import type { Attr, Attrs, Content, SurvivorDef } from './types.ts';

export interface RarityDef {
  /** 1..7 */
  tier: number;
  /** survivor name of the tier */
  name: string;
  /** item name of the same tier (doc 09, section 3) */
  itemName: string;
  color: string;
  /** multiplies status and abilities (bp) */
  multBp: number;
  /** highest value an attribute can roll */
  cap: number;
}

export const RARITIES: readonly RarityDef[] = [
  { tier: 1, name: 'Civil', itemName: 'Sucata', color: 'cinza', multBp: 10000, cap: 50 },
  { tier: 2, name: 'Calejado', itemName: 'Improvisado', color: 'verde', multBp: 11500, cap: 60 },
  { tier: 3, name: 'Veterano', itemName: 'Comercial', color: 'azul', multBp: 13000, cap: 70 },
  { tier: 4, name: 'Especialista', itemName: 'Policial', color: 'roxo', multBp: 15000, cap: 80 },
  { tier: 5, name: 'Elite', itemName: 'Militar', color: 'dourado', multBp: 17500, cap: 90 },
  { tier: 6, name: 'Lenda', itemName: 'Forças Especiais', color: 'vermelho', multBp: 20000, cap: 100 },
  { tier: 7, name: 'Mito', itemName: 'Protótipo', color: 'furta-cor', multBp: 25000, cap: 100 },
];
export const MAX_RARITY = RARITIES.length;

export function rarityDef(tier: number): RarityDef {
  const r = RARITIES[Math.min(MAX_RARITY, Math.max(1, Math.trunc(tier))) - 1];
  if (r === undefined) throw new Error(`bad rarity ${tier}`);
  return r;
}

/** Attributes of a copy that did not roll any: 50 everywhere, the ×1.0 reference. */
export const NEUTRAL_ATTRS: Readonly<Attrs> = Object.freeze({
  vigor: 50,
  resistance: 50,
  strength: 50,
  aim: 50,
  handling: 50,
  technique: 50,
});

/** `0.5 + attribute / 100` in bp: 0 → ×0.5 · 50 → ×1.0 · 100 → ×1.5 */
export function attrFactorBp(value: number): number {
  return 5000 + Math.max(0, Math.min(100, value)) * 100;
}

/**
 * Speed from Handling, for fire rate, reload and throw cooldown. Half the swing
 * of the other attributes (×0.75 .. ×1.25): with the full ×0.5 a Handling-0 copy
 * would shoot at half the rate, which outweighs everything else on the sheet.
 */
export function handlingSpeedBp(value: number): number {
  return 7500 + Math.max(0, Math.min(100, value)) * 50;
}

/** Potential 0..100 (integer): weighted average of the attributes, the ★ weighs most. */
export function potential(def: Pick<SurvivorDef, 'weights'>, attrs: Attrs): number {
  let num = 0;
  let den = 0;
  for (const a of ATTRS) {
    const w = def.weights[a];
    num += w * attrs[a];
    den += w * 100;
  }
  return den === 0 ? 0 : Math.trunc((num * 100) / den);
}

export const POTENTIAL_TIERS = [
  { min: 98, name: 'Perfeito' },
  { min: 90, name: 'Fenomenal' },
  { min: 75, name: 'Excelente' },
  { min: 60, name: 'Ótimo' },
  { min: 40, name: 'Bom' },
  { min: 0, name: 'Fraco' },
] as const;

export function potentialTier(p: number): string {
  return POTENTIAL_TIERS.find((t) => p >= t.min)!.name;
}

export interface CopyRoll {
  survivorId: string;
  rarity: number;
  attrs: Attrs;
}

/** Each attribute is rolled from 0 to the rarity cap, independently. */
export function rollAttrs(rng: Rng, rarity: number): Attrs {
  const cap = rarityDef(rarity).cap;
  const out = {} as Attrs;
  for (const a of ATTRS) out[a] = rng.int(cap + 1);
  return out;
}

export function rollCopy(rng: Rng, survivorId: string, rarity: number): CopyRoll {
  return { survivorId, rarity, attrs: rollAttrs(rng, rarity) };
}

// ---------------------------------------------------------------- chests

export const CHESTS = ['backpack', 'tactical', 'military', 'airdrop'] as const;
export type Chest = (typeof CHESTS)[number];

export interface ChestDef {
  id: Chest;
  name: string;
  /** chance per rarity tier 1..7, in bp; sums to 10000 */
  oddsBp: readonly [number, number, number, number, number, number, number];
  /** chance the chest holds a radio (a survivor) instead of an item */
  radioBp: number;
  /** at most one every N seconds */
  minGapS: number;
}

/** doc 10, section 1 */
export const CHEST_DEFS: Record<Chest, ChestDef> = {
  backpack: { id: 'backpack', name: 'Mochila abandonada', oddsBp: [7800, 1700, 400, 80, 20, 0, 0], radioBp: 300, minGapS: 3 * 60 },
  tactical: { id: 'tactical', name: 'Bolsa tática', oddsBp: [2000, 3000, 3800, 1000, 160, 40, 0], radioBp: 1000, minGapS: 8 * 60 },
  military: { id: 'military', name: 'Caixa militar', oddsBp: [0, 0, 3000, 4000, 2450, 500, 50], radioBp: 2000, minGapS: 15 * 60 },
  airdrop: { id: 'airdrop', name: 'Lançamento aéreo', oddsBp: [0, 0, 0, 5000, 4000, 900, 100], radioBp: 3500, minGapS: 2 * 60 * 60 },
};

export function rollRarity(rng: Rng, chest: Chest): number {
  const odds = CHEST_DEFS[chest].oddsBp;
  let roll = rng.int(BP);
  for (let i = 0; i < odds.length; i++) {
    roll -= odds[i]!;
    if (roll < 0) return i + 1;
  }
  return 1;
}

/** The radio calls a random character with the chest's rarity and fresh attributes. */
export function rollRadio(rng: Rng, content: Content, chest: Chest): CopyRoll {
  const ids = Object.keys(content.survivors).sort();
  const survivorId = ids[rng.int(ids.length)]!;
  return rollCopy(rng, survivorId, rollRarity(rng, chest));
}

export function attrName(a: Attr): string {
  return ATTR_NAMES[a];
}

export const ATTR_NAMES: Record<Attr, string> = {
  vigor: 'Vigor',
  resistance: 'Resistência',
  strength: 'Força',
  aim: 'Pontaria',
  handling: 'Manuseio',
  technique: 'Técnica',
};
