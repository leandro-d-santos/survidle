import { attrFactorBp, handlingSpeedBp, NEUTRAL_ATTRS, rarityDef } from './copies.ts';
import { boostGood, itemFixedBp, itemPctBp, normalizeItem, PROTOTYPE_RARITY, PROTOTYPE_UNIQUE, scaleItemMods } from './items.ts';
import { kitScaleBp, normalizeAbilities } from './kits.ts';
import { armorReductionBp, BP, clamp, mulBp } from './math.ts';
import { ATTRS } from './types.ts';
import type {
  Attrs,
  Content,
  ItemRoll,
  MapBonus,
  MeleeFx,
  Mod,
  Role,
  SetDef,
  SetSpecial,
  SquadMember,
  StatKey,
  ThrowableDef,
  WeaponInstance,
} from './types.ts';

/** Fire intervals are kept in hundredths of a tick so small % changes still count. */
export const CT = 100;

export interface WeaponStats {
  defId: string;
  damage: number;
  pellets: number;
  /** hundredths of a tick between shots (CT = 1 tick) */
  fireIntervalCt: number;
  magSize: number;
  reload: number;
  range: number;
  critChance: number;
  critMult: number;
  noise: number;
  armorPen: number;
  burnBp: number;
  /** Protótipo effect of this weapon (doc 11, section 5) */
  unique?: 'thermal' | 'experimental';
}

export interface MeleeStats {
  defId: string;
  damage: number;
  interval: number;
  range: number;
  critChance: number;
  /** from the modification, already grown with its rarity */
  fx: MeleeFx;
}

export interface SurvivorStats {
  survivorId: string;
  role: Role;
  level: number;
  rarity: number;
  attrs: Attrs;
  hp: number;
  armor: number;
  abilityPower: number;
  heal: number;
  /** multiplier applied to ability cooldowns (bp, lower = faster) */
  cooldownBp: number;
  /** walking speed multiplier (bp), after overweight; the squad walks at its slowest member's pace */
  speedBp: number;
  primary: WeaponStats;
  secondary: WeaponStats | null;
  melee: MeleeStats | null;
  /** with its damage already scaled by the item's rarity and level */
  throwable: ThrowableDef | null;
  /** ticks between throws, after Handling */
  throwCooldown: number;
  /** carried weight and capacity, in tenths (35 = 3.5) */
  weightDeci: number;
  capacityDeci: number;
  /** weight ÷ capacity (bp) */
  loadBp: number;
  /** fire/explosion and acid/gas damage taken (bp, 10000 = full; at least 50%) */
  fireTakenBp: number;
  acidTakenBp: number;
  /** Protótipo effects of the gear worn */
  uniqueGear: { ceramic?: boolean; kevlarSole?: boolean };
  /** pieces worn per set, and what the sets do beyond stats (doc 11, section 9) */
  sets: Record<string, number>;
  setSpecial: SetSpecial;
  /** fire rate and reload slowdown from overweight (bp) */
  overweightBp: number;
  /** the 2 kit abilities taken into battle */
  abilities: string[];
  /** how much the kit's ↑ numbers grow: 0.6 + 0.4 × rarity × ★ factor (bp) */
  kitScaleBp: number;
}

/** Team-wide effects that change a member's sheet (passives of other members). */
/** Set bonuses for the pieces worn: every tier reached adds its mods and specials. */
export function setBonuses(sets: Record<string, number>, defs: Record<string, SetDef>): { mods: Mod[]; special: SetSpecial } {
  const mods: Mod[] = [];
  const special: SetSpecial = {};
  for (const [id, n] of Object.entries(sets)) {
    const def = defs[id];
    if (!def) continue;
    for (const t of def.tiers) {
      if (n < t.pieces) continue;
      mods.push(...t.mods);
      const sp = t.special;
      if (!sp) continue;
      if (sp.barricadeBp) special.barricadeBp = (special.barricadeBp ?? 0) + sp.barricadeBp;
      if (sp.burnImmune) special.burnImmune = true;
      if (sp.axeBp) special.axeBp = (special.axeBp ?? 0) + sp.axeBp;
      if (sp.healTempBp) special.healTempBp = (special.healTempBp ?? 0) + sp.healTempBp;
    }
  }
  return { mods, special };
}

export interface TeamContext {
  /** Tina's "Gambiarra": weapon attachments of the whole team (bp, 10000 = none) */
  attachmentBp?: number;
  /** bonus of the map being played (doc 13, section 2) */
  mapBonus?: MapBonus | null;
}

/** Every map bonus is worth 15% (doc 13, principle 4: nothing moves more than 15%). */
export const MAP_BONUS_BP = 1500;

/** Base ability cooldown per role, in ticks (before gear and attributes). */
export const ROLE_ABILITY_COOLDOWN: Record<Role, number> = {
  tank: 40,
  shooter: 100,
  medic: 50,
  engineer: 240,
  scout: 80,
};
/** the engineer's turret: how long it lasts and how often it shoots (ticks) */
export const TURRET_DURATION = 160;
export const TURRET_INTERVAL = 8;

/** Level multiplier: +4% per level. */
export function levelMultBp(level: number): number {
  return BP + (Math.max(1, level) - 1) * 400;
}

/** Aim adds up to +5% crit (bp): 0 → +0 · 100 → +500. */
export function aimCritBp(aim: number): number {
  return clamp(aim, 0, 100) * 5;
}

function sumMods(mods: Mod[], stat: StatKey): { flat: number; pct: number } {
  let flat = 0;
  let pct = 0;
  for (const m of mods) {
    if (m.stat !== stat) continue;
    flat += m.flat ?? 0;
    pct += m.pctBp ?? 0;
  }
  return { flat, pct };
}

export function applyMods(base: number, mods: Mod[], stat: StatKey): number {
  const { flat, pct } = sumMods(mods, stat);
  return Math.trunc(((base + flat) * (BP + pct)) / BP);
}

/** `value / speed`: faster handling = shorter interval. */
const bySpeed = (value: number, speedBp: number): number => Math.trunc((value * BP) / speedBp);

function need<T>(record: Record<string, T>, id: string, kind: string): T {
  const v = record[id];
  if (v === undefined) throw new Error(`unknown ${kind}: ${id}`);
  return v;
}

// ----------------------------------------------------------------- weight

/**
 * Overweight (doc 11, section 6). Capacity = 20 + Strength ÷ 5 + backpack.
 * Up to 50% load: no effect. 50–100%: walking drops up to −20%. Above 100%:
 * −2% walking (down to −50%) and −2% fire rate/reload (down to −40%) per
 * point of weight over the capacity.
 */
export function overweight(weightDeci: number, capacityDeci: number): { loadBp: number; walkBp: number; fireBp: number } {
  const cap = Math.max(1, capacityDeci);
  const loadBp = Math.trunc((weightDeci * BP) / cap);
  if (loadBp <= 5000) return { loadBp, walkBp: 0, fireBp: 0 };
  if (loadBp <= BP) return { loadBp, walkBp: Math.trunc(((loadBp - 5000) * 2000) / 5000), fireBp: 0 };
  const excess = Math.ceil((weightDeci - cap) / 10);
  return { loadBp, walkBp: Math.min(5000, 2000 + excess * 200), fireBp: Math.min(4000, excess * 200) };
}

/** weight of one item in tenths, after its own "Leve" lines */
const itemWeightDeci = (base: number, roll: ItemRoll): number =>
  Math.max(0, applyMods(base * 10, roll.lines ?? [], 'weight'));

// ---------------------------------------------------------------- weapons

interface Scale {
  /** level × rarity of the copy (bp) */
  growBp: number;
  attrs: Attrs;
  survivorId: string;
  attachmentBp: number;
  /** Handling × overweight (bp) */
  speedBp: number;
  gunBp: number;
  bonus: MapBonus | null;
}

function buildWeapon(
  content: Content,
  inst: WeaponInstance,
  ammoId: string | undefined,
  globalMods: Mod[],
  sc: Scale,
): WeaponStats {
  const def = need(content.weapons, inst.defId, 'weapon');
  // the weapon's own lines only count for this weapon
  const mods: Mod[] = [...globalMods, ...(inst.lines ?? []), ...(inst.bonusMods ?? [])];

  const usedSlots = new Set<string>();
  for (const ref of inst.attachments) {
    const a = normalizeItem(ref);
    const att = need(content.attachments, a.defId, 'attachment');
    if (!def.slots.includes(att.slot)) {
      throw new Error(`attachment ${a.defId} (${att.slot}) does not fit ${def.id}`);
    }
    if (usedSlots.has(att.slot)) throw new Error(`duplicate ${att.slot} on ${def.id}`);
    usedSlots.add(att.slot);
    const scaled = scaleItemMods(att.mods, a);
    mods.push(...(sc.attachmentBp !== BP ? boostGood(scaled, sc.attachmentBp) : scaled));
  }

  if (def.usesAmmo && ammoId !== undefined) {
    const ammoMods = need(content.ammo, ammoId, 'ammo').mods;
    // map bonus E: special ammo effects +15%
    mods.push(...(sc.bonus === 'E' ? boostGood(ammoMods, BP + MAP_BONUS_BP) : ammoMods));
  }

  // map bonus A (shotgun), D (rifle, sniper rifle, crossbow), F (crit damage)
  const classBonus =
    (sc.bonus === 'A' && def.class === 'shotgun') || (sc.bonus === 'D' && (def.class === 'rifle' || def.class === 'sniper' || def.class === 'crossbow'));
  if (classBonus) mods.push({ stat: 'damage', pctBp: MAP_BONUS_BP });
  if (sc.bonus === 'F') mods.push({ stat: 'critMult', flat: MAP_BONUS_BP });

  // passives that touch one weapon class (doc 09)
  const tiaoShotgun = sc.survivorId === 'tiao' && def.class === 'shotgun';
  const iaraCrossbow = sc.survivorId === 'iara' && def.class === 'crossbow';
  if (iaraCrossbow) mods.push({ stat: 'damage', pctBp: 2000 }, { stat: 'noise', pctBp: -BP });

  // firearm damage = weapon × item (rarity, level) × character's gun multiplier × copy (level, rarity) × Aim
  // (Tião's "Aguenta o coice": a shotgun uses Strength instead of Aim)
  const itemDamage = mulBp(def.damage, itemFixedBp(inst));
  const aimAttr = tiaoShotgun ? sc.attrs.strength : sc.attrs.aim;
  const baseDamage = mulBp(mulBp(mulBp(itemDamage, sc.gunBp), sc.growBp), attrFactorBp(aimAttr));

  return {
    defId: def.id,
    damage: Math.max(1, applyMods(baseDamage, mods, 'damage')),
    pellets: def.pellets + (tiaoShotgun ? 1 : 0),
    fireIntervalCt: Math.max(CT / 2, bySpeed(applyMods(def.fireInterval * CT, mods, 'fireInterval'), sc.speedBp)),
    magSize: Math.max(1, applyMods(def.magSize, mods, 'magSize')),
    reload: Math.max(1, bySpeed(applyMods(def.reload, mods, 'reload'), sc.speedBp)),
    range: Math.max(100, applyMods(def.range, mods, 'range')),
    critChance: clamp(applyMods(def.critChance + aimCritBp(sc.attrs.aim), mods, 'critChance'), 0, BP),
    critMult: Math.max(BP, applyMods(def.critMult, mods, 'critMult')),
    noise: Math.max(0, applyMods(def.noise, mods, 'noise')),
    armorPen: clamp(applyMods(def.armorPen, mods, 'armorPen'), 0, BP),
    burnBp: Math.max(0, applyMods(0, mods, 'burn')),
    ...weaponUnique(inst),
  };
}

function weaponUnique(inst: WeaponInstance): { unique?: 'thermal' | 'experimental' } {
  if ((inst.rarity ?? 1) < PROTOTYPE_RARITY) return {};
  const u = PROTOTYPE_UNIQUE[inst.defId]?.id;
  return u === 'thermal' || u === 'experimental' ? { unique: u } : {};
}

/**
 * Status of one copy (doc 09, section 4):
 *   final = base × (1 + 0.04 × (level − 1)) × rarity × attribute factor, then gear.
 * Vigor → life, Resistance → armor, Aim → firearm damage (+ up to 5% crit),
 * Strength → melee damage and carry capacity, Handling → fire rate/reload/throws,
 * ★ → ability power. Items scale with their own rarity and level (doc 11).
 */
export function buildSurvivor(content: Content, member: SquadMember, team: TeamContext = {}): SurvivorStats {
  const def = need(content.survivors, member.survivorId, 'survivor');
  const level = Math.max(1, member.level);
  const rarity = rarityDef(member.rarity ?? 1);
  const attrs = member.attrs ?? NEUTRAL_ATTRS;
  for (const a of ATTRS) {
    const v = attrs[a];
    if (!Number.isInteger(v) || v < 0 || v > rarity.cap) throw new Error(`attribute ${a}=${v} out of range for ${rarity.name}`);
  }
  const growBp = mulBp(levelMultBp(level), rarity.multBp);
  const grow = (base: number, attrValue: number): number => mulBp(mulBp(base, growBp), attrFactorBp(attrValue));
  const lo = member.loadout;

  // gear: base mods scaled by the piece's rarity/level, plus its rolled lines
  let weightDeci = 0;
  let capacity = 0;
  const usedGear = new Set<string>();
  const globalMods: Mod[] = [...def.traits];
  for (const g of lo.gear) {
    const gd = need(content.gear, g.defId, 'gear');
    if (usedGear.has(gd.slot)) throw new Error(`duplicate gear slot ${gd.slot}`);
    usedGear.add(gd.slot);
    globalMods.push(...scaleItemMods(gd.mods, g), ...(g.lines ?? []).filter((m) => m.stat !== 'weight'), ...(g.bonusMods ?? []));
    weightDeci += itemWeightDeci(gd.weight, g);
    capacity += gd.capacity ?? 0;
  }

  const primaryDef = need(content.weapons, lo.primary.defId, 'weapon');
  weightDeci += itemWeightDeci(primaryDef.weight, lo.primary);
  if (lo.secondary) weightDeci += itemWeightDeci(need(content.weapons, lo.secondary.defId, 'weapon').weight, lo.secondary);
  const meleeRef = lo.melee !== undefined ? normalizeItem(lo.melee) : null;
  const meleeDef = meleeRef ? need(content.melee, meleeRef.defId, 'melee') : null;
  if (meleeRef && meleeDef) weightDeci += itemWeightDeci(meleeDef.weight, meleeRef);
  const throwRef = lo.throwable !== undefined ? normalizeItem(lo.throwable) : null;
  const throwDef = throwRef ? need(content.throwables, throwRef.defId, 'throwable') : null;
  if (throwRef && throwDef) weightDeci += itemWeightDeci(throwDef.weight, throwRef);

  // sets: pieces of any rarity count (doc 11, section 9)
  const sets: Record<string, number> = {};
  for (const g of lo.gear) {
    const set = content.gear[g.defId]?.set;
    if (set) sets[set] = (sets[set] ?? 0) + 1;
  }
  const setFx = setBonuses(sets, content.sets ?? {});
  globalMods.push(...setFx.mods);

  const capacityDeci = 200 + Math.trunc(attrs.strength / 5) * 10 + capacity * 10;
  const ow = overweight(weightDeci, capacityDeci);

  const speedBp = mulBp(handlingSpeedBp(attrs.handling), BP - ow.fireBp);
  const sc: Scale = { growBp, attrs, speedBp, gunBp: def.gunBp, survivorId: def.id, attachmentBp: team.attachmentBp ?? BP, bonus: team.mapBonus ?? null };
  const bonus = sc.bonus;
  const pct = (on: boolean): number => (on ? BP + MAP_BONUS_BP : BP);
  const abilityPower = Math.max(1, applyMods(grow(def.basePower, attrs[def.star]), globalMods, 'abilityPower'));

  let melee: MeleeStats | null = null;
  if (meleeRef && meleeDef) {
    // the modification: its stats count for this weapon only, its effects grow with its rarity
    let fx: MeleeFx = {};
    let own: Mod[] = meleeRef.lines;
    if (lo.meleeMod !== undefined) {
      const modRef = normalizeItem(lo.meleeMod);
      const md = need(content.attachments, modRef.defId, 'attachment');
      if (md.slot !== 'mod') throw new Error(`${md.id} is not a melee modification`);
      own = [...own, ...scaleItemMods(md.mods, modRef)];
      const k = itemPctBp(modRef.rarity);
      fx = { ...md.meleeFx };
      for (const key of ['bleedBp', 'slowBp', 'burnBp', 'stunBp'] as const) {
        const v = fx[key];
        if (v) fx[key] = mulBp(v, k);
      }
    }
    // map bonus A: melee +15%
    const axe = meleeDef.id === 'fire_axe' && setFx.special.axeBp ? BP + setFx.special.axeBp : BP;
    const dmg = mulBp(mulBp(mulBp(grow(mulBp(meleeDef.damage, itemFixedBp(meleeRef)), attrs.strength), def.meleeBp), pct(bonus === 'A')), axe);
    melee = {
      defId: meleeDef.id,
      damage: Math.max(1, applyMods(dmg, own, 'damage')),
      interval: Math.max(1, applyMods(meleeDef.interval, own, 'fireInterval')),
      range: meleeDef.range,
      critChance: clamp(applyMods(meleeDef.critChance, own, 'critChance'), 0, BP),
      fx,
    };
  }

  const throwable: ThrowableDef | null =
    throwRef && throwDef ? { ...throwDef, damage: Math.max(1, mulBp(mulBp(throwDef.damage, itemFixedBp(throwRef)), pct(bonus === 'C'))) } : null;

  return {
    survivorId: def.id,
    role: def.role,
    level,
    rarity: rarity.tier,
    attrs: { ...attrs },
    hp: Math.max(1, applyMods(grow(def.baseHp, attrs.vigor), globalMods, 'hp')),
    armor: mulBp(Math.max(0, applyMods(grow(def.baseArmor, attrs.resistance), globalMods, 'armor')), pct(bonus === 'H')),
    abilityPower,
    heal: mulBp(Math.max(0, applyMods(abilityPower, globalMods, 'heal')), pct(bonus === 'B')),
    // Jéssica's "Atendimento rápido": her abilities come back 25% sooner
    // map bonus G: abilities come back 15% sooner
    cooldownBp: clamp(mulBp(mulBp(BP + sumMods(globalMods, 'cooldown').pct, def.id === 'jessica' ? 7500 : BP), bonus === 'G' ? BP - MAP_BONUS_BP : BP), 3000, 20000),
    speedBp: clamp(BP + sumMods(globalMods, 'speed').pct - ow.walkBp + (bonus === 'J' ? MAP_BONUS_BP : 0), 5000, 15000),
    primary: buildWeapon(content, lo.primary, lo.ammo, globalMods, sc),
    secondary: lo.secondary ? buildWeapon(content, lo.secondary, lo.ammo, globalMods, sc) : null,
    melee,
    throwable,
    // Zé's "Pavio curto": throws 25% sooner
    throwCooldown: throwable ? Math.max(1, mulBp(bySpeed(throwable.cooldown, speedBp), def.id === 'ze' ? 7500 : BP)) : 0,
    weightDeci,
    capacityDeci,
    loadBp: ow.loadBp,
    overweightBp: ow.fireBp,
    sets,
    setSpecial: setFx.special,
    uniqueGear: {
      ...(lo.gear.some((g) => (g.rarity ?? 1) >= PROTOTYPE_RARITY && PROTOTYPE_UNIQUE[g.defId]?.id === 'ceramic') ? { ceramic: true } : {}),
      ...(lo.gear.some((g) => (g.rarity ?? 1) >= PROTOTYPE_RARITY && PROTOTYPE_UNIQUE[g.defId]?.id === 'kevlarSole') ? { kevlarSole: true } : {}),
    },
    fireTakenBp: clamp(BP + sumMods(globalMods, 'fireTaken').pct, 5000, BP),
    acidTakenBp: clamp(BP + sumMods(globalMods, 'acidTaken').pct, 5000, BP),
    abilities: normalizeAbilities(def.id, member.abilities),
    kitScaleBp: kitScaleBp(rarity.tier, attrs[def.star]),
  };
}

/** Sustained damage per second of a weapon, counting crits and reloads (no armor). */
export function weaponDps(w: WeaponStats): number {
  const avgHit = w.damage * w.pellets * (1 + (w.critChance / BP) * (w.critMult / BP - 1));
  const cycleTicks = (w.magSize * w.fireIntervalCt) / CT + w.reload;
  return (avgHit * w.magSize * 20) / cycleTicks;
}

export interface PowerBreakdown {
  dps: number;
  effectiveHp: number;
  healPerSec: number;
  support: number;
  power: number;
}

/**
 * Poder (doc 09, section 5), for UI, "best squad" and matchmaking. Not used by
 * the combat itself:
 *   Poder = DPS × 2 + effective life × 0.2 + healing/s × 2 + support × 2
 * Support today is the engineer's turret damage per second; the other team
 * bonuses join it as the 15 kits come in.
 */
export function powerBreakdown(s: SurvivorStats): PowerBreakdown {
  const dps = weaponDps(s.primary);
  const effectiveHp = (s.hp * BP) / (BP - armorReductionBp(s.armor));
  const cooldownS = Math.max(1, mulBp(ROLE_ABILITY_COOLDOWN[s.role], s.cooldownBp)) / 20;
  const healPerSec = s.role === 'medic' ? s.heal / cooldownS : 0;
  const support = s.role === 'engineer' ? (s.abilityPower * (TURRET_DURATION / TURRET_INTERVAL)) / cooldownS : 0;
  const power = Math.trunc(dps * 2 + effectiveHp * 0.2 + healPerSec * 2 + support * 2);
  return { dps, effectiveHp, healPerSec, support, power };
}

export function powerScore(s: SurvivorStats): number {
  return powerBreakdown(s).power;
}

