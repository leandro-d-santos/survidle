/**
 * Data definitions (content) and player inputs (squad + loadout).
 *
 * Units:
 *  - time: ticks (TPS = 20, 1 tick = 50 ms)
 *  - distance: units (squad front line ~2000, zombie spawn ~20000)
 *  - percentages: basis points (10000 = 100%)
 */

export const ROLES = ['tank', 'shooter', 'medic', 'engineer', 'scout'] as const;
export type Role = (typeof ROLES)[number];

export const STAT_KEYS = [
  'hp',
  'armor',
  'abilityPower',
  'heal',
  'cooldown',
  'damage',
  'fireInterval',
  'magSize',
  'reload',
  'range',
  'critChance',
  'critMult',
  'noise',
  'armorPen',
  'burn',
  /** walking speed (pct only); the squad walks at the pace of its slowest member */
  'speed',
  /** item weight (pct only, on the item's own lines: "Leve") */
  'weight',
  /** fire and explosion damage taken (pct, lower is better: "Antichamas") */
  'fireTaken',
  /** acid and gas damage taken (pct, lower is better: "Antiácido") */
  'acidTaken',
] as const;
export type StatKey = (typeof STAT_KEYS)[number];

/** flat is added first, then pctBp is applied: (base + flat) * (10000 + pctBp) / 10000. */
export interface Mod {
  stat: StatKey;
  flat?: number;
  pctBp?: number;
  /** id of the rolled line this came from (UI only; the engine ignores it) */
  line?: string;
}

/** The 6 attributes every copy rolls (handoff doc 09, section 4). */
export const ATTRS = ['vigor', 'resistance', 'strength', 'aim', 'handling', 'technique'] as const;
export type Attr = (typeof ATTRS)[number];
/** 0 up to the rarity's cap; never changes after the copy is rolled */
export type Attrs = Record<Attr, number>;

/** A character (one of 15). Each copy the player owns adds rarity, attributes and level on top. */
export interface SurvivorDef {
  id: string;
  name: string;
  /** subtitle shown under the name */
  profession: string;
  role: Role;
  /** the attribute abilities scale with; heaviest weight in the potential */
  star: Attr;
  /** potential weights per attribute */
  weights: Attrs;
  /** firearm damage multiplier (bp) */
  gunBp: number;
  /** melee damage multiplier (bp) */
  meleeBp: number;
  baseHp: number;
  baseArmor: number;
  basePower: number;
  traits: Mod[];
}

export const WEAPON_CLASSES = ['pistol', 'smg', 'rifle', 'shotgun', 'sniper', 'crossbow'] as const;
export type WeaponClass = (typeof WEAPON_CLASSES)[number];

/** 'mod': the one modification slot of a melee weapon (doc 11, section 8: the "gambiarra") */
export const ATTACHMENT_SLOTS = ['optic', 'magazine', 'muzzle', 'stock', 'grip', 'mod'] as const;
export type AttachmentSlot = (typeof ATTACHMENT_SLOTS)[number];

export interface WeaponDef {
  id: string;
  name: string;
  class: WeaponClass;
  damage: number;
  pellets: number;
  fireInterval: number;
  magSize: number;
  reload: number;
  range: number;
  critChance: number;
  critMult: number;
  noise: number;
  armorPen: number;
  usesAmmo: boolean;
  slots: AttachmentSlot[];
  /** carry weight (doc 11, section 6) */
  weight: number;
}

export interface MeleeDef {
  id: string;
  name: string;
  damage: number;
  interval: number;
  range: number;
  critChance: number;
  weight: number;
}

export type ThrowableKind = 'grenade' | 'molotov' | 'flashbang';

export interface ThrowableDef {
  id: string;
  name: string;
  kind: ThrowableKind;
  damage: number;
  radius: number;
  cooldown: number;
  range: number;
  /** grenade: instant damage · molotov: burn over 3 s · flashbang: stun ticks */
  stun: number;
  weight: number;
}

export interface AttachmentDef {
  id: string;
  name: string;
  slot: AttachmentSlot;
  mods: Mod[];
  /** melee modifications: what each hit does on top (bp values grow with the rarity) */
  meleeFx?: MeleeFx;
}

export interface MeleeFx {
  /** bleeding: this share of the hit again over 3 s */
  bleedBp?: number;
  /** only critical hits bleed */
  bleedOnCrit?: boolean;
  /** slows the zombie this much for 1.5 s */
  slowBp?: number;
  /** sets it on fire: this share of the hit over 3 s */
  burnBp?: number;
  /** chance to stun for 0.5 s */
  stunBp?: number;
  /** pushes it back (units) */
  push?: number;
}

export interface AmmoDef {
  id: string;
  name: string;
  mods: Mod[];
}

export const GEAR_SLOTS = ['helmet', 'vest', 'pants', 'boots', 'backpack', 'gadget'] as const;
export type GearSlot = (typeof GEAR_SLOTS)[number];

export interface GearDef {
  id: string;
  name: string;
  slot: GearSlot;
  mods: Mod[];
  weight: number;
  /** extra carry capacity (backpacks) */
  capacity?: number;
  /** set it belongs to (doc 11, section 9): bonus at 2, 4 and 6 pieces of any rarity */
  set?: string;
}

/** Effects of a set that are not plain stats. */
export interface SetSpecial {
  /** Obra: the barricade this survivor builds has more life (bp) */
  barricadeBp?: number;
  /** Bombeiro 6: never catches fire */
  burnImmune?: boolean;
  /** Bombeiro 6: fire axe damage (bp) */
  axeBp?: number;
  /** Socorrista 6: heals also give temporary life, this share of the amount (bp) */
  healTempBp?: number;
}

export interface SetDef {
  id: string;
  name: string;
  /** map whose chests drop the pieces */
  map: number;
  /** what 2, 4 and 6 pieces add (each tier adds to the one before) */
  tiers: { pieces: 2 | 4 | 6; text: string; mods: Mod[]; special?: SetSpecial }[];
}

/**
 * ranged: shoots from afar, its hit leaves acid · exploder: blows up on contact ·
 * boss: control lasts half, never a variant · screamer: stops at 60 m and screams
 * (noise), then walks in · igniter: its hit sets the survivor on fire ·
 * pool: leaves a puddle of weak acid where it dies (doc 13, section 4)
 */
export const ZOMBIE_TRAITS = ['ranged', 'exploder', 'boss', 'screamer', 'igniter', 'pool'] as const;
export type ZombieTrait = (typeof ZOMBIE_TRAITS)[number];

/** Elite versions of a common zombie: same sprite, one effect on top (doc 13, section 5). */
export const VARIANTS = ['encouracado', 'faminto', 'putrefato', 'resistente'] as const;
export type Variant = (typeof VARIANTS)[number];

/** Map bonus codes (doc 13, section 2): each map favors one play style by 15%. */
export const MAP_BONUSES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'] as const;
export type MapBonus = (typeof MAP_BONUSES)[number];

export interface ZombieDef {
  id: string;
  name: string;
  hp: number;
  armor: number;
  speed: number;
  damage: number;
  attackInterval: number;
  range: number;
  traits: ZombieTrait[];
  /** fire damage taken (bp, 5000 = half); nothing is immune (doc 13, principle 4) */
  fireTakenBp?: number;
  /** boss: burns the survivors within this distance (units) every second */
  fireAura?: number;
  /** regenerates 1% of its life per second after 3 s without taking damage */
  regen?: boolean;
  /** boss: calls this group each time it loses 25% of its life */
  summon?: { zombie: string; count: number };
}

export const WAVE_MOLDS = ['horde', 'ambush', 'wall', 'gas', 'boss'] as const;
export type WaveMold = (typeof WAVE_MOLDS)[number];

export interface WaveGroup {
  zombie: string;
  count: number;
}

export interface WaveDef {
  mold: WaveMold;
  groups: WaveGroup[];
  /** where the group waits, measured ahead of the front line (units; each zombie rolls its spot from the seed) */
  minDist: number;
  maxDist: number;
}

/**
 * A stage is a stretch of street: the squad walks `walkDist`, stops, fights a
 * wave, and repeats until every wave is cleared.
 */
export interface StageDef {
  id: string;
  name: string;
  /** street name, used by the UI and the art (one backdrop per street) */
  street: string;
  /** multiplies zombie hp and damage (bp) */
  difficultyBp: number;
  /** ticks; past this the stage is lost */
  timeLimit: number;
  /** distance walked before each wave (units) */
  walkDist: number;
  waves: WaveDef[];
  /** cap on extra zombies attracted by noise, for the whole stage */
  noiseSpawnCap: number;
  /** where it sits in the endless run (doc 13, sections 7-8); missing on hand-made test stages */
  map?: number;
  /** 1-5 Day, 6+ Night */
  difficulty?: number;
  /** global stage number G: 1, 2, 3... (item level and ranking follow it) */
  global?: number;
  night?: boolean;
  bonus?: MapBonus | null;
  /** chance of a common zombie spawning as a variant (bp) */
  variantBp?: number;
}

export interface Content {
  survivors: Record<string, SurvivorDef>;
  weapons: Record<string, WeaponDef>;
  melee: Record<string, MeleeDef>;
  throwables: Record<string, ThrowableDef>;
  attachments: Record<string, AttachmentDef>;
  ammo: Record<string, AmmoDef>;
  gear: Record<string, GearDef>;
  zombies: Record<string, ZombieDef>;
  stages: Record<string, StageDef>;
  /** gear sets (doc 11, section 9); missing = none */
  sets?: Record<string, SetDef>;
  /** builds stages that are not in `stages` (the endless run); undefined = unknown id */
  stageGen?: (id: string) => StageDef | undefined;
}

// ---------- player input ----------

/**
 * What makes one item different from another of the same base (doc 11, section 2).
 * Decided when the item drops (by the server) and never changes. Missing = Sucata,
 * level 1, no lines.
 */
export interface ItemRoll {
  /** 1 Sucata .. 7 Protótipo */
  rarity?: number;
  /** stage where it dropped */
  level?: number;
  /** rolled extra lines, final values */
  lines?: Mod[];
}

export interface ItemInstance extends ItemRoll {
  defId: string;
}

/** A plain id is shorthand for a Sucata level-1 item with no lines. */
export type ItemRef = string | ItemInstance;

export interface WeaponInstance extends ItemRoll {
  defId: string;
  attachments: ItemRef[];
  /** extra mods from outside the item (kept for tests and tools) */
  bonusMods?: Mod[];
}

export interface GearInstance extends ItemRoll {
  defId: string;
  bonusMods?: Mod[];
}

export interface Loadout {
  primary: WeaponInstance;
  secondary?: WeaponInstance;
  melee?: ItemRef;
  /** modification on the melee weapon (an attachment with slot 'mod') */
  meleeMod?: ItemRef;
  throwable?: ItemRef;
  /** ammo has no rarity: it is a type the player unlocked (doc 11, section 10) */
  ammo?: string;
  gear: GearInstance[];
}

/** One copy in the squad. Rarity and attributes come from the copy (decided by the server). */
export interface SquadMember {
  survivorId: string;
  level: number;
  /** 1 (Civil) .. 7 (Mito); default 1 */
  rarity?: number;
  /** default: 50 in everything (×1.0) */
  attrs?: Attrs;
  loadout: Loadout;
  /** the 2 kit abilities taken into battle (doc 09, section 6); default: the first two */
  abilities?: string[];
}

export interface BattleInput {
  seed: number;
  stageId: string;
  /** order = formation, first member stands at the front line */
  squad: SquadMember[];
}
