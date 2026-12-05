import { setMapOfStage } from './items.ts';
import type {
  AmmoDef,
  AttachmentDef,
  Attrs,
  Content,
  GearDef,
  MapBonus,
  MeleeDef,
  StageDef,
  SetDef,
  SurvivorDef,
  ThrowableDef,
  WaveDef,
  WaveGroup,
  WaveMold,
  WeaponDef,
  ZombieDef,
} from './types.ts';

/**
 * Starter content for the prototype. Numbers are first-pass balance, meant to be
 * tuned with the bench script. Content will move to versioned JSON later
 * (client and server must run the same version).
 */

const byId = <T extends { id: string }>(list: T[]): Record<string, T> =>
  Object.fromEntries(list.map((x) => [x.id, x]));

/** potential weights, in the order of ATTRS: vigor, resistance, strength, aim, handling, technique */
const w = (vigor: number, resistance: number, strength: number, aim: number, handling: number, technique: number): Attrs => ({
  vigor,
  resistance,
  strength,
  aim,
  handling,
  technique,
});

/**
 * The 15 characters (doc 09, sections 7-12): base status at level 1, Civil,
 * attributes at 50. Their own passives and 5-ability kits are not in the engine
 * yet: until then each one uses its role's ability, and `traits` holds the
 * prototype passives of the original five.
 */
const survivors: SurvivorDef[] = [
  // tank
  { id: 'nery', name: 'Nery', profession: 'Cabo do batalhão de choque', role: 'tank', star: 'resistance', weights: w(3, 4, 1, 1, 1, 1), gunBp: 8000, meleeBp: 10000, baseHp: 850, baseArmor: 60, basePower: 25, traits: [] },
  { id: 'bruto', name: 'Bruto', profession: 'Segurança de boate', role: 'tank', star: 'strength', weights: w(3, 1, 4, 0, 2, 1), gunBp: 9000, meleeBp: 13000, baseHp: 950, baseArmor: 35, basePower: 30, traits: [] },
  { id: 'graca', name: 'Graça', profession: 'Mestre de obras', role: 'tank', star: 'technique', weights: w(2, 2, 1, 1, 1, 4), gunBp: 10000, meleeBp: 10000, baseHp: 800, baseArmor: 40, basePower: 40, traits: [] },
  // shooter
  { id: 'kaio', name: 'Kaio', profession: 'Atirador do Exército', role: 'shooter', star: 'aim', weights: w(1, 1, 0, 4, 2, 1), gunBp: 10000, meleeBp: 8000, baseHp: 420, baseArmor: 12, basePower: 20, traits: [{ stat: 'critChance', flat: 500 }, { stat: 'critMult', flat: 3000 }] },
  { id: 'duda', name: 'Duda', profession: 'Atiradora esportiva', role: 'shooter', star: 'handling', weights: w(1, 1, 0, 2, 4, 1), gunBp: 9500, meleeBp: 9000, baseHp: 400, baseArmor: 10, basePower: 20, traits: [{ stat: 'reload', pctBp: -2000 }] },
  { id: 'tiao', name: 'Tião', profession: 'Caçador de javali', role: 'shooter', star: 'strength', weights: w(2, 1, 4, 2, 1, 0), gunBp: 10000, meleeBp: 11000, baseHp: 520, baseArmor: 20, basePower: 20, traits: [] },
  // medic
  { id: 'cida', name: 'Dona Cida', profession: 'Enfermeira aposentada', role: 'medic', star: 'vigor', weights: w(4, 1, 0, 1, 1, 2), gunBp: 8000, meleeBp: 7000, baseHp: 460, baseArmor: 10, basePower: 45, traits: [{ stat: 'heal', pctBp: 1500 }] },
  { id: 'jessica', name: 'Jéssica', profession: 'Socorrista do SAMU', role: 'medic', star: 'handling', weights: w(2, 1, 0, 1, 4, 2), gunBp: 8500, meleeBp: 8000, baseHp: 430, baseArmor: 14, basePower: 35, traits: [] },
  { id: 'osvaldo', name: 'Seu Osvaldo', profession: 'Farmacêutico', role: 'medic', star: 'technique', weights: w(1, 1, 0, 1, 2, 4), gunBp: 8000, meleeBp: 7000, baseHp: 380, baseArmor: 8, basePower: 40, traits: [] },
  // engineer
  { id: 'tina', name: 'Tina Solda', profession: 'Soldadora', role: 'engineer', star: 'technique', weights: w(2, 2, 1, 1, 1, 4), gunBp: 9000, meleeBp: 10000, baseHp: 450, baseArmor: 18, basePower: 22, traits: [] },
  { id: 'valdir', name: 'Seu Valdir', profession: 'Dono de loja de caça', role: 'engineer', star: 'handling', weights: w(1, 1, 0, 2, 4, 1), gunBp: 10000, meleeBp: 8000, baseHp: 440, baseArmor: 14, basePower: 25, traits: [] },
  { id: 'cris', name: 'Cris', profession: 'Técnica de rádio', role: 'engineer', star: 'aim', weights: w(1, 1, 0, 4, 1, 2), gunBp: 8500, meleeBp: 7000, baseHp: 380, baseArmor: 10, basePower: 22, traits: [] },
  // scout
  { id: 'rato', name: 'Rato', profession: 'Motoboy', role: 'scout', star: 'technique', weights: w(2, 1, 0, 1, 2, 4), gunBp: 9000, meleeBp: 9000, baseHp: 380, baseArmor: 8, basePower: 18, traits: [] },
  { id: 'iara', name: 'Iara', profession: 'Guia de mato', role: 'scout', star: 'aim', weights: w(1, 1, 1, 4, 2, 1), gunBp: 10000, meleeBp: 9000, baseHp: 400, baseArmor: 10, basePower: 22, traits: [] },
  { id: 'ze', name: 'Zé Fogueteiro', profession: 'Fogueteiro', role: 'scout', star: 'handling', weights: w(1, 1, 1, 1, 4, 2), gunBp: 8500, meleeBp: 8000, baseHp: 410, baseArmor: 10, basePower: 25, traits: [] },
];

const weapons: WeaponDef[] = [
  { id: 'pistol_9mm', name: 'Pistola 9mm', class: 'pistol', damage: 30, pellets: 1, fireInterval: 10, magSize: 15, reload: 30, range: 6000, critChance: 500, critMult: 15000, noise: 40, armorPen: 0, usesAmmo: true, slots: ['optic', 'magazine', 'muzzle'], weight: 1 },
  { id: 'revolver_38', name: 'Revólver .38', class: 'pistol', damage: 55, pellets: 1, fireInterval: 16, magSize: 6, reload: 45, range: 6500, critChance: 1000, critMult: 16000, noise: 60, armorPen: 1500, usesAmmo: true, slots: ['optic'], weight: 1 },
  { id: 'smg_compact', name: 'Submetralhadora', class: 'smg', damage: 16, pellets: 1, fireInterval: 3, magSize: 30, reload: 40, range: 5000, critChance: 300, critMult: 15000, noise: 35, armorPen: 0, usesAmmo: true, slots: ['optic', 'magazine', 'muzzle', 'stock', 'grip'], weight: 3 },
  { id: 'rifle_ar', name: 'Fuzil de assalto', class: 'rifle', damage: 38, pellets: 1, fireInterval: 5, magSize: 30, reload: 45, range: 8500, critChance: 500, critMult: 15000, noise: 60, armorPen: 1500, usesAmmo: true, slots: ['optic', 'magazine', 'muzzle', 'stock', 'grip'], weight: 4 },
  { id: 'shotgun_pump', name: 'Escopeta de bomba', class: 'shotgun', damage: 20, pellets: 6, fireInterval: 18, magSize: 6, reload: 60, range: 3500, critChance: 300, critMult: 15000, noise: 80, armorPen: 0, usesAmmo: true, slots: ['optic', 'magazine', 'stock', 'grip'], weight: 4 },
  { id: 'sniper_bolt', name: 'Rifle de ferrolho', class: 'sniper', damage: 220, pellets: 1, fireInterval: 40, magSize: 5, reload: 70, range: 12000, critChance: 2500, critMult: 20000, noise: 100, armorPen: 5000, usesAmmo: true, slots: ['optic', 'magazine', 'muzzle', 'stock'], weight: 5 },
  { id: 'crossbow', name: 'Besta', class: 'crossbow', damage: 90, pellets: 1, fireInterval: 30, magSize: 1, reload: 25, range: 7500, critChance: 1500, critMult: 18000, noise: 4, armorPen: 3000, usesAmmo: false, slots: ['optic', 'stock'], weight: 3 },
];

const melee: MeleeDef[] = [
  { id: 'machete', name: 'Facão', damage: 60, interval: 14, range: 400, critChance: 800, weight: 1 },
  { id: 'bat_nails', name: 'Taco com pregos', damage: 85, interval: 22, range: 420, critChance: 500, weight: 2 },
  { id: 'fire_axe', name: 'Machado de bombeiro', damage: 120, interval: 30, range: 450, critChance: 1000, weight: 3 },
];

const throwables: ThrowableDef[] = [
  { id: 'grenade', name: 'Granada caseira', kind: 'grenade', damage: 140, radius: 600, cooldown: 300, range: 7000, stun: 0, weight: 1 },
  { id: 'molotov', name: 'Coquetel molotov', kind: 'molotov', damage: 180, radius: 700, cooldown: 260, range: 6500, stun: 0, weight: 1 },
  { id: 'flashbang', name: 'Bomba de luz', kind: 'flashbang', damage: 15, radius: 900, cooldown: 240, range: 6500, stun: 40, weight: 1 },
];

const attachments: AttachmentDef[] = [
  { id: 'red_dot', name: 'Mira red dot', slot: 'optic', mods: [{ stat: 'critChance', flat: 300 }, { stat: 'range', pctBp: 1000 }] },
  { id: 'scope_4x', name: 'Luneta 4x', slot: 'optic', mods: [{ stat: 'critChance', flat: 800 }, { stat: 'range', pctBp: 4000 }, { stat: 'fireInterval', pctBp: 1000 }] },
  { id: 'mag_extended', name: 'Carregador estendido', slot: 'magazine', mods: [{ stat: 'magSize', pctBp: 5000 }, { stat: 'reload', pctBp: 1500 }] },
  { id: 'mag_quick', name: 'Carregador rápido', slot: 'magazine', mods: [{ stat: 'reload', pctBp: -3000 }] },
  { id: 'suppressor', name: 'Supressor', slot: 'muzzle', mods: [{ stat: 'noise', pctBp: -6000 }, { stat: 'damage', pctBp: -800 }] },
  { id: 'compensator', name: 'Compensador', slot: 'muzzle', mods: [{ stat: 'critChance', flat: 200 }, { stat: 'fireInterval', pctBp: -500 }] },
  { id: 'stock_tactical', name: 'Coronha tática', slot: 'stock', mods: [{ stat: 'reload', pctBp: -1000 }, { stat: 'critChance', flat: 200 }] },
  { id: 'grip_vertical', name: 'Empunhadura vertical', slot: 'grip', mods: [{ stat: 'fireInterval', pctBp: -800 }] },
  // melee modifications (doc 11, section 8): any melee weapon takes one
  { id: 'mod_nails', name: 'Pregos', slot: 'mod', mods: [{ stat: 'damage', pctBp: 1000 }], meleeFx: { bleedBp: 2000 } },
  { id: 'mod_wire', name: 'Arame farpado', slot: 'mod', mods: [], meleeFx: { bleedBp: 3500, slowBp: 1500 } },
  { id: 'mod_gas_rag', name: 'Pano com gasolina', slot: 'mod', mods: [], meleeFx: { burnBp: 3000 } },
  { id: 'mod_serrated', name: 'Lâmina serrilhada', slot: 'mod', mods: [{ stat: 'critChance', flat: 500 }], meleeFx: { bleedBp: 3000, bleedOnCrit: true } },
  { id: 'mod_tape', name: 'Fita no cabo', slot: 'mod', mods: [{ stat: 'fireInterval', pctBp: -1000 }] },
  { id: 'mod_taser', name: 'Taser na lâmina', slot: 'mod', mods: [], meleeFx: { stunBp: 1500 } },
  { id: 'mod_sledge', name: 'Cabeça de marreta', slot: 'mod', mods: [{ stat: 'damage', pctBp: 1500 }], meleeFx: { push: 100 } },
];

const ammo: AmmoDef[] = [
  { id: 'fmj', name: 'Comum (FMJ)', mods: [] },
  { id: 'ap', name: 'Perfurante', mods: [{ stat: 'armorPen', flat: 4000 }, { stat: 'damage', pctBp: -1000 }] },
  { id: 'incendiary', name: 'Incendiária', mods: [{ stat: 'burn', flat: 3000 }, { stat: 'damage', pctBp: -500 }] },
  { id: 'hollow', name: 'Expansiva', mods: [{ stat: 'damage', pctBp: 2000 }, { stat: 'armorPen', flat: -3000 }] },
  { id: 'subsonic', name: 'Subsônica', mods: [{ stat: 'noise', pctBp: -5000 }, { stat: 'damage', pctBp: -500 }] },
];

const gear: GearDef[] = [
  { id: 'helmet_moto', name: 'Capacete de moto', slot: 'helmet', mods: [{ stat: 'armor', flat: 10 }, { stat: 'hp', flat: 40 }], weight: 2 },
  { id: 'vest_kevlar', name: 'Colete de kevlar', slot: 'vest', mods: [{ stat: 'armor', flat: 25 }], weight: 3 },
  { id: 'vest_plate', name: 'Colete com placa', slot: 'vest', mods: [{ stat: 'armor', flat: 45 }, { stat: 'reload', pctBp: 800 }], weight: 8 },
  { id: 'pants_cargo', name: 'Calça cargo', slot: 'pants', mods: [{ stat: 'hp', flat: 60 }, { stat: 'magSize', pctBp: 1000 }], weight: 1 },
  { id: 'boots_military', name: 'Coturno', slot: 'boots', mods: [{ stat: 'hp', flat: 50 }, { stat: 'armor', flat: 5 }], weight: 2 },
  { id: 'backpack_hiking', name: 'Mochila de trilha', slot: 'backpack', mods: [{ stat: 'hp', flat: 30 }], weight: 1, capacity: 8 },
  { id: 'gadget_radio', name: 'Rádio', slot: 'gadget', mods: [{ stat: 'cooldown', pctBp: -1500 }], weight: 1 },
  { id: 'gadget_medkit', name: 'Kit médico', slot: 'gadget', mods: [{ stat: 'heal', pctBp: 3000 }], weight: 1, set: 'socorrista' },
  { id: 'gadget_earplugs', name: 'Abafador', slot: 'gadget', mods: [{ stat: 'critChance', flat: 400 }], weight: 1 },
  // sets of the beta maps (doc 11, section 9). Obra: Subúrbio
  { id: 'helmet_obra', name: 'Capacete de obra', slot: 'helmet', mods: [{ stat: 'armor', flat: 8 }, { stat: 'hp', flat: 30 }], weight: 1, set: 'obra' },
  { id: 'vest_obra', name: 'Colete refletivo', slot: 'vest', mods: [{ stat: 'armor', flat: 15 }, { stat: 'hp', flat: 20 }], weight: 1, set: 'obra' },
  { id: 'pants_obra', name: 'Calça de brim', slot: 'pants', mods: [{ stat: 'hp', flat: 60 }], weight: 1, set: 'obra' },
  { id: 'boots_obra', name: 'Botina', slot: 'boots', mods: [{ stat: 'hp', flat: 45 }, { stat: 'armor', flat: 6 }], weight: 2, set: 'obra' },
  { id: 'backpack_obra', name: 'Cinto de ferramentas', slot: 'backpack', mods: [{ stat: 'hp', flat: 20 }], weight: 1, capacity: 6, set: 'obra' },
  { id: 'gadget_obra', name: 'Furadeira', slot: 'gadget', mods: [{ stat: 'abilityPower', pctBp: 1000 }], weight: 2, set: 'obra' },
  // Bombeiro: Centro
  { id: 'helmet_fire', name: 'Capacete de bombeiro', slot: 'helmet', mods: [{ stat: 'armor', flat: 12 }, { stat: 'hp', flat: 30 }], weight: 2, set: 'bombeiro' },
  { id: 'vest_fire', name: 'Jaqueta antichamas', slot: 'vest', mods: [{ stat: 'armor', flat: 20 }, { stat: 'fireTaken', pctBp: -1000 }], weight: 3, set: 'bombeiro' },
  { id: 'pants_fire', name: 'Calça antichamas', slot: 'pants', mods: [{ stat: 'hp', flat: 50 }, { stat: 'fireTaken', pctBp: -500 }], weight: 2, set: 'bombeiro' },
  { id: 'boots_fire', name: 'Bota de bombeiro', slot: 'boots', mods: [{ stat: 'hp', flat: 50 }, { stat: 'armor', flat: 6 }], weight: 2, set: 'bombeiro' },
  { id: 'backpack_fire', name: 'Cilindro de ar', slot: 'backpack', mods: [{ stat: 'hp', flat: 30 }, { stat: 'acidTaken', pctBp: -1000 }], weight: 3, capacity: 5, set: 'bombeiro' },
  { id: 'gadget_fire', name: 'Lanterna de bombeiro', slot: 'gadget', mods: [{ stat: 'critChance', flat: 400 }], weight: 1, set: 'bombeiro' },
  // Socorrista: Hospital (the Kit médico above is its gadget)
  { id: 'helmet_med', name: 'Boné do SAMU', slot: 'helmet', mods: [{ stat: 'hp', flat: 40 }], weight: 1, set: 'socorrista' },
  { id: 'vest_med', name: 'Jaqueta refletiva', slot: 'vest', mods: [{ stat: 'armor', flat: 12 }, { stat: 'hp', flat: 30 }], weight: 1, set: 'socorrista' },
  { id: 'pants_med', name: 'Calça de socorrista', slot: 'pants', mods: [{ stat: 'hp', flat: 60 }], weight: 1, set: 'socorrista' },
  { id: 'boots_med', name: 'Tênis de plantão', slot: 'boots', mods: [{ stat: 'hp', flat: 40 }, { stat: 'speed', pctBp: 500 }], weight: 1, set: 'socorrista' },
  { id: 'backpack_med', name: 'Bolsa de socorro', slot: 'backpack', mods: [{ stat: 'heal', pctBp: 1000 }], weight: 1, capacity: 7, set: 'socorrista' },
];

/** Sets of the beta maps (doc 11, section 9). Choque, Caçador and Militar come with their maps. */
export const SETS: SetDef[] = [
  {
    id: 'obra',
    name: 'Obra',
    map: 1,
    tiers: [
      { pieces: 2, text: '+20% de vida da barricada', mods: [], special: { barricadeBp: 2000 } },
      { pieces: 4, text: '+15% de armadura', mods: [{ stat: 'armor', pctBp: 1500 }] },
      { pieces: 6, text: 'A barricada começa com um reforço extra (+50% de vida)', mods: [], special: { barricadeBp: 5000 } },
    ],
  },
  {
    id: 'bombeiro',
    name: 'Bombeiro',
    map: 2,
    tiers: [
      { pieces: 2, text: '−30% de dano de fogo e explosão', mods: [{ stat: 'fireTaken', pctBp: -3000 }] },
      { pieces: 4, text: '+15% de vida', mods: [{ stat: 'hp', pctBp: 1500 }] },
      { pieces: 6, text: 'Imune a queimadura; +20% de dano com machado', mods: [], special: { burnImmune: true, axeBp: 2000 } },
    ],
  },
  {
    id: 'socorrista',
    name: 'Socorrista',
    map: 3,
    tiers: [
      { pieces: 2, text: '+10% de cura', mods: [{ stat: 'heal', pctBp: 1000 }] },
      { pieces: 4, text: '+15% de vida', mods: [{ stat: 'hp', pctBp: 1500 }] },
      { pieces: 6, text: 'Curas também dão vida temporária de 20% do valor curado', mods: [], special: { healTempBp: 2000 } },
    ],
  },
];
export const SET_BY_ID: Record<string, SetDef> = Object.fromEntries(SETS.map((s) => [s.id, s]));

const zombies: ZombieDef[] = [
  { id: 'walker', name: 'Andarilho', hp: 160, armor: 0, speed: 30, damage: 22, attackInterval: 20, range: 150, traits: [] },
  { id: 'runner', name: 'Corredor', hp: 100, armor: 0, speed: 85, damage: 16, attackInterval: 12, range: 150, traits: [] },
  { id: 'armored', name: 'Blindado', hp: 380, armor: 90, speed: 24, damage: 34, attackInterval: 24, range: 150, traits: [] },
  { id: 'spitter', name: 'Cuspidor', hp: 180, armor: 0, speed: 26, damage: 30, attackInterval: 40, range: 4500, traits: ['ranged'] },
  { id: 'bloater', name: 'Inchado', hp: 260, armor: 10, speed: 20, damage: 160, attackInterval: 1, range: 200, traits: ['exploder'] },
  { id: 'brute', name: 'Brutamontes', hp: 2200, armor: 45, speed: 20, damage: 70, attackInterval: 30, range: 200, traits: ['boss'] },
  { id: 'matriarch', name: 'Matriarca', hp: 9000, armor: 60, speed: 16, damage: 110, attackInterval: 26, range: 250, traits: ['boss'] },
  // map 2 · Centro (doc 13, section 4): speed in m/s × 5, attack interval in s × 20
  { id: 'screamer', name: 'Gritador', hp: 140, armor: 0, speed: 22, damage: 10, attackInterval: 30, range: 150, traits: ['screamer'] },
  { id: 'charred', name: 'Carbonizado', hp: 200, armor: 20, speed: 35, damage: 24, attackInterval: 20, range: 150, traits: ['igniter'], fireTakenBp: 5000 },
  { id: 'firefighter', name: 'Bombeiro', hp: 2600, armor: 55, speed: 20, damage: 75, attackInterval: 30, range: 200, traits: ['boss', 'igniter'], fireTakenBp: 5000 },
  { id: 'torch', name: 'Tocha', hp: 9000, armor: 60, speed: 16, damage: 100, attackInterval: 26, range: 250, traits: ['boss', 'igniter'], fireTakenBp: 5000, fireAura: 400 },
  // map 3 · Hospital
  { id: 'patient', name: 'Paciente', hp: 70, armor: 0, speed: 75, damage: 10, attackInterval: 16, range: 150, traits: [] },
  { id: 'bleeder', name: 'Hemorrágico', hp: 220, armor: 0, speed: 30, damage: 26, attackInterval: 20, range: 150, traits: ['pool'] },
  { id: 'stretcher', name: 'Maqueiro', hp: 2400, armor: 40, speed: 40, damage: 65, attackInterval: 24, range: 200, traits: ['boss'] },
  { id: 'patient_zero', name: 'Paciente Zero', hp: 10000, armor: 40, speed: 18, damage: 105, attackInterval: 26, range: 250, traits: ['boss'], regen: true, summon: { zombie: 'patient', count: 4 } },
];

// ---------- stages: each one is a street with 5 waves (handoff doc 12) ----------

/** 1 m of game = 100 units; the Walker moves 6 m/s */
const M = 100;
const WALK_DIST = 36 * M;
const FAR: Pick<WaveDef, 'minDist' | 'maxDist'> = { minDist: 70 * M, maxDist: 110 * M };

/** Wave of a given mold, sized by the stage number `f` (doc 12, section 4) and flavored by the map (doc 13). */
function wave(mold: WaveMold, f: number, map: MapDef, zoneBoss = false): WaveDef {
  const half = Math.floor(f / 2);
  const third = Math.floor(f / 3);
  const m = map.id;
  let w: WaveDef;
  switch (mold) {
    case 'horde':
      w = { mold, ...FAR, groups: [{ zombie: 'walker', count: 3 + Math.ceil(f / 2) }, { zombie: 'runner', count: 1 + third }] };
      // the Screamer joins the horde from map 2 on
      if (m >= 2 && f >= 2) w.groups.push({ zombie: 'screamer', count: 1 + Math.floor(f / 6) });
      break;
    case 'ambush':
      w = { mold, minDist: 40 * M, maxDist: 48 * M, groups: [{ zombie: 'runner', count: 3 + half }] };
      // Patients come in big bands (map 3 on)
      if (m >= 3) w.groups = [{ zombie: 'runner', count: 1 + third }, { zombie: 'patient', count: 4 + f }];
      break;
    case 'wall': {
      w = { mold, ...FAR, groups: [{ zombie: 'armored', count: 1 + Math.floor(f / 4) }, { zombie: 'walker', count: 2 }] };
      // the Spitter only shows up from stage 4 on
      if (f >= 4 || m >= 2) w.groups.push({ zombie: 'spitter', count: 1 + Math.floor(f / 5) });
      if (m >= 2) w.groups.push({ zombie: 'charred', count: 1 + Math.floor(f / 4) });
      break;
    }
    case 'gas':
      w = { mold, ...FAR, groups: [{ zombie: 'walker', count: 3 + third }, { zombie: 'bloater', count: 1 + Math.floor(f / 5) }] };
      if (m >= 3) w.groups.push({ zombie: 'bleeder', count: 1 + Math.floor(f / 3) });
      break;
    case 'boss':
      w = zoneBoss
        ? { mold, minDist: 90 * M, maxDist: 110 * M, groups: [{ zombie: map.boss, count: 1 }, { zombie: 'walker', count: 4 }, { zombie: 'armored', count: 2 }] }
        : { mold, minDist: 90 * M, maxDist: 110 * M, groups: [{ zombie: map.mini, count: 1 }, { zombie: 'walker', count: 2 + third }] };
      break;
  }
  return w;
}

type Molds = [WaveMold, WaveMold, WaveMold, WaveMold];

/** One map of the endless run (doc 13, section 3). Beta: maps 1-3. */
export interface MapDef {
  id: number;
  name: string;
  bonus: MapBonus | null;
  /** zombies it introduces (they stay in the maps after it) */
  newZombies: string[];
  mini: string;
  boss: string;
  streets: { street: string; molds: Molds }[];
}

/** What each map bonus does, for the UI (doc 13, section 2). */
export const MAP_BONUS_TEXT: Record<MapBonus, string> = {
  A: 'Escopeta e corpo a corpo +15% de dano',
  B: 'Cura +15% e habilidades de PROTEGER +15%',
  C: 'Arremessáveis +15% de dano',
  D: 'Fuzil, rifle e besta +15% de dano',
  E: 'Munições especiais +15% de efeito',
  F: '+15% de dano crítico',
  G: 'Habilidades recarregam 15% mais rápido',
  H: '+15% de armadura',
  I: '−15% de barulho',
  J: '+15% de velocidade de deslocamento',
};

const ROUTE: Molds[] = [
  ['horde', 'horde', 'horde', 'horde'],
  ['horde', 'horde', 'ambush', 'horde'],
  ['horde', 'ambush', 'horde', 'wall'],
  ['horde', 'ambush', 'wall', 'horde'],
  ['horde', 'gas', 'ambush', 'wall'],
  ['ambush', 'gas', 'wall', 'horde'],
  ['horde', 'wall', 'gas', 'ambush'],
  ['gas', 'ambush', 'wall', 'wall'],
  ['wall', 'gas', 'ambush', 'wall'],
  ['horde', 'wall', 'gas', 'ambush'],
];
const streets = (names: string[]): MapDef['streets'] => names.map((street, i) => ({ street, molds: ROUTE[i]! }));

export const MAPS: MapDef[] = [
  {
    id: 1,
    name: 'Subúrbio',
    bonus: null,
    newZombies: [],
    mini: 'brute',
    boss: 'matriarch',
    streets: streets([
      'Rua do mercadinho', 'Praça da igreja', 'Escola municipal', 'Ponto de ônibus', 'Posto de gasolina',
      'Feira livre', 'Campo de várzea', 'Oficina mecânica', 'Viaduto', 'Terminal de ônibus',
    ]),
  },
  {
    id: 2,
    name: 'Centro',
    bonus: 'A',
    newZombies: ['screamer', 'charred'],
    mini: 'firefighter',
    boss: 'torch',
    streets: streets([
      'Calçadão', 'Galeria comercial', 'Camelódromo', 'Rodoviária velha', 'Cinema antigo',
      'Prefeitura', 'Catedral', 'Agência bancária', 'Prédio de escritórios', 'Quartel dos bombeiros',
    ]),
  },
  {
    id: 3,
    name: 'Hospital',
    bonus: 'B',
    newZombies: ['patient', 'bleeder'],
    mini: 'stretcher',
    boss: 'patient_zero',
    streets: streets([
      'Estacionamento', 'Recepção', 'Pronto-socorro', 'Corredor da enfermaria', 'Farmácia',
      'Raio-x', 'Centro cirúrgico', 'UTI', 'Necrotério', 'Ala de isolamento',
    ]),
  },
];
export const MAP_COUNT = MAPS.length;
setMapOfStage((g) => stagePos(g).map);
export const STAGES_PER_MAP = 10;

/** Doc 13, section 7: 5 of Day, then Night without end. */
const DIFFICULTY_NAMES = ['Normal', 'Alerta', 'Surto', 'Epidemia', 'Colapso', 'Anoitecer', 'Meia-noite', 'Madrugada', 'Breu', 'Sem amanhecer'];
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export const DAY_DIFFICULTIES = 5;

export function difficultyName(d: number): string {
  if (d <= DIFFICULTY_NAMES.length) return DIFFICULTY_NAMES[d - 1]!;
  const n = d - DIFFICULTY_NAMES.length + 1;
  return `Sem amanhecer ${ROMAN[n] ?? n}`;
}
export const isNight = (d: number): boolean => d > DAY_DIFFICULTIES;
/** ★ shown next to the difficulty: 1-5 inside each group */
export const difficultyStars = (d: number): number => (isNight(d) ? Math.min(5, d - DAY_DIFFICULTIES) : d);

export interface StagePos {
  difficulty: number;
  map: number;
  /** 1-10 inside the map */
  stage: number;
  night: boolean;
}

/** Global stage G (1, 2, 3... without end) → difficulty, map and stage (doc 13, section 8). */
export function stagePos(global: number): StagePos {
  const g = Math.max(1, Math.floor(global)) - 1;
  const perDifficulty = MAP_COUNT * STAGES_PER_MAP;
  const difficulty = Math.floor(g / perDifficulty) + 1;
  const inDiff = g % perDifficulty;
  return { difficulty, map: Math.floor(inDiff / STAGES_PER_MAP) + 1, stage: (inDiff % STAGES_PER_MAP) + 1, night: isNight(difficulty) };
}

export function globalStage(difficulty: number, map: number, stage: number): number {
  return (difficulty - 1) * MAP_COUNT * STAGES_PER_MAP + (map - 1) * STAGES_PER_MAP + stage;
}

export const stageIdOf = (global: number): string => {
  const p = stagePos(global);
  return `d${p.difficulty}_m${p.map}_s${p.stage}`;
};

/**
 * Zombie hp/damage multiplier (bp), map 1 of Normal. Waves split the horde and refill mags between
 * fights, so zombies hit harder than in the single-horde version. Stages 7-10 grow
 * an extra ×1.2 each: the wall where a new item or a better copy is needed
 * (progression sim: zone 1 boss after ~8 h of open game, doc 03).
 * Stage 10 then takes ×0.6: its boss is the wall, and with the kits (doc 09)
 * the boss needs a tank that protects (Nery, Graça) or better gear, not just levels.
 * 130% on stage 1 · 430% on stage 6 · 1303% on stage 9 · 1102% on stage 10. Integer math only.
 */
function suburbDifficulty(n: number): number {
  let d = 13000 + (n - 1) * 3000 + (n - 1) * (n - 1) * 600;
  for (let k = 6; k < n; k++) d = Math.trunc((d * 12) / 10);
  if (n === 10) d = Math.trunc((d * 6) / 10);
  return d;
}

/**
 * After map 1 of Normal the curve runs on its own, through every map and difficulty
 * (doc 13, section 8): each new map starts at the top of the one before × MAP_STEP,
 * and inside a map each stage is × STAGE_STEP; the boss stage takes × BOSS (its boss is the wall).
 * Tuned with the progression sim (doc 03, 05/12): doc 13 started at ×1.10 / +7% / ×1.0, which made
 * map 2's boss a 12 h wall and map 3 a short 8 h. Now map 1 ~9 h, map 2 ~+12 h, map 3 ~+15 h.
 */
export const CURVE = { mapStepBp: 12000, stageStepBp: 10800, bossBp: 8500 };
const mapStart: number[] = [];
/** `k` = maps played before this one in the endless run (0 = map 1 of Normal) */
function mapStartBp(k: number): number {
  if (k === 0) return 13000;
  if (mapStart[k] !== undefined) return mapStart[k]!;
  const prevTop = k === 1 ? suburbDifficulty(9) : stageInMap(k - 1, STAGES_PER_MAP - 1);
  return (mapStart[k] = Math.trunc((prevTop * CURVE.mapStepBp) / 10000));
}
function stageInMap(k: number, n: number): number {
  let d = mapStartBp(k);
  for (let i = 1; i < n; i++) d = Math.trunc((d * CURVE.stageStepBp) / 10000);
  return d;
}
export function difficultyBpOf(global: number): number {
  const p = stagePos(global);
  const k = (p.difficulty - 1) * MAP_COUNT + (p.map - 1);
  if (k === 0) return suburbDifficulty(p.stage);
  const d = stageInMap(k, p.stage);
  return p.stage === STAGES_PER_MAP ? Math.trunc((d * CURVE.bossBp) / 10000) : d;
}
/** clears the cache after the sim changes CURVE */
export function resetCurve(): void {
  mapStart.length = 0;
  stageCache.clear();
  for (let g = 1; g <= MAP_COUNT * STAGES_PER_MAP; g++) CONTENT.stages[stageIdOf(g)] = stageDef(g);
}

/**
 * Squad Power that usually beats a stage (doc 13, section 7: the trail shows it green
 * or orange). Fitted on the progression sim (05/12): Power when the bot first won each
 * wall stage ≈ 333 × strength^1.11; a boss stage asks ~1.55× that. UI only, never in the engine.
 */
export const POWER_FIT = { coef: 333, exp: 1.11, min: 1500, bossBp: 15500 };
export function recommendedPower(global: number): number {
  const d = difficultyBpOf(global) / 10000;
  const p = Math.max(POWER_FIT.min, Math.round(POWER_FIT.coef * Math.pow(d, POWER_FIT.exp)));
  return stagePos(global).stage === STAGES_PER_MAP ? Math.round((p * POWER_FIT.bossBp) / 10000) : p;
}

/** Doc 13, section 5: 0% on map 1, +1% per map, +5% per difficulty, double at Night, at most 40%. */
export function variantChanceBp(p: StagePos): number {
  const v = (p.map - 1) * 100 + (p.difficulty - 1) * 500;
  return Math.min(4000, p.night ? v * 2 : v);
}

const stageCache = new Map<number, StageDef>();

export function stageDef(global: number): StageDef {
  const g = Math.max(1, Math.floor(global));
  const hit = stageCache.get(g);
  if (hit) return hit;
  const p = stagePos(g);
  const map = MAPS[p.map - 1]!;
  const street = map.streets[p.stage - 1]!;
  const molds: WaveMold[] = [...street.molds];
  // Night: 6 waves (5 + boss), doc 13, section 7
  if (p.night) molds.push(ROUTE[(p.stage + 3) % ROUTE.length]![p.stage % 4]!);
  const st: StageDef = {
    id: `d${p.difficulty}_m${p.map}_s${p.stage}`,
    name: `${map.name} · Fase ${p.stage}`,
    street: street.street,
    difficultyBp: difficultyBpOf(g),
    timeLimit: Math.trunc((20 * 240 * (molds.length + 1)) / 5),
    walkDist: WALK_DIST,
    waves: [...molds.map((m) => wave(m, p.stage, map)), wave('boss', p.stage, map, p.stage === STAGES_PER_MAP)],
    noiseSpawnCap: 10 + p.stage * 2,
    map: p.map,
    difficulty: p.difficulty,
    global: g,
    night: p.night,
    bonus: map.bonus,
    variantBp: variantChanceBp(p),
  };
  stageCache.set(g, st);
  return st;
}

/** Stage ids: d{difficulty}_m{map}_s{stage}; the old z1_s{n} still means map 1 of Normal. */
export function parseStageId(id: string): number | undefined {
  const legacy = /^z1_s(\d+)$/.exec(id);
  if (legacy) {
    const n = Number(legacy[1]);
    return n >= 1 && n <= STAGES_PER_MAP ? n : undefined;
  }
  const m = /^d(\d+)_m(\d+)_s(\d+)$/.exec(id);
  if (!m) return undefined;
  const [d, mp, n] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (d < 1 || mp < 1 || mp > MAP_COUNT || n < 1 || n > STAGES_PER_MAP) return undefined;
  return globalStage(d, mp, n);
}

export const CONTENT: Content = {
  survivors: byId(survivors),
  weapons: byId(weapons),
  melee: byId(melee),
  throwables: byId(throwables),
  attachments: byId(attachments),
  ammo: byId(ammo),
  gear: byId(gear),
  zombies: byId(zombies),
  sets: SET_BY_ID,
  // Normal of every map; the rest of the endless run is built on demand
  stages: byId(Array.from({ length: MAP_COUNT * STAGES_PER_MAP }, (_, i) => stageDef(i + 1))),
  stageGen: (id) => {
    const g = parseStageId(id);
    return g === undefined ? undefined : stageDef(g);
  },
};
