/**
 * Integer-only helpers. Percentages are basis points (10000 = 100%).
 * Every division is truncated, so results never depend on float rounding
 * differences between devices.
 */

export const BP = 10000;

export function mulBp(value: number, bp: number): number {
  return Math.trunc((value * bp) / BP);
}

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/** Damage reduction from armor, in bp. 100 armor = 50% reduction; never reaches 100%. */
export function armorReductionBp(armor: number): number {
  if (armor <= 0) return 0;
  return Math.trunc((armor * BP) / (armor + 100));
}

/** Final damage after armor and armor penetration. Always at least 1. */
export function mitigate(raw: number, armor: number, armorPenBp: number): number {
  const effArmor = Math.max(0, mulBp(armor, BP - clamp(armorPenBp, 0, BP)));
  const dmg = mulBp(raw, BP - armorReductionBp(effArmor));
  return dmg < 1 ? 1 : dmg;
}
