/**
 * Combat events. Integer-only so they hash cheaply and serialize small.
 * The client consumes them for effects (damage numbers, sounds, muzzle flash);
 * positions are read straight from the battle state each frame.
 *
 * Field meaning per type:
 *  SPAWN    a=zombieUid  b=kindIdx    c=x          d=hp
 *  SHOT     a=survivor   b=zombieUid  c=weaponSlot (0 primary, 1 secondary)
 *  HIT      a=survivor   b=zombieUid  c=damage     d=flags (HIT_FLAG_*)
 *  KILL     a=survivor   b=zombieUid  c=kindIdx
 *  RELOAD   a=survivor   b=weaponSlot c=ticks
 *  HEAL     a=medic      b=target     c=amount
 *  ABILITY  a=survivor   b=ability index in ABILITY_LIST (1-based)  c=target (zombieUid or survivor, -1 = none)
 *  Z_ATTACK a=zombieUid  b=survivor   c=damage
 *  DOWN     a=survivor   b=zombieUid that dropped them (-1 = acid)
 *  EXPLODE  a=zombieUid  b=x          c=radius     d=1 if it hit survivors
 *  THROW    a=survivor   b=x          c=THROW_*
 *  MELEE    a=survivor   b=zombieUid
 *  END      a=OUTCOME_*
 *  WALK     a=waveIdx    b=speed (units/tick) c=distance
 *  WAVE     a=waveIdx    b=moldIdx (WAVE_MOLDS) c=waveCount   (wave in sight, wakes after HALT_TICKS)
 *  WAVE_CLEAR a=waveIdx
 *  REVIVE   a=survivor   b=hp
 *  BARRICADE a=hp (0 = broke) b=maxHp c=x
 *  VARIANT  a=zombieUid  b=index in VARIANTS (right after its SPAWN)
 *  SCREAM   a=zombieUid  (the Screamer adds noise)
 *  HAZARD   a=x          b=radius     c=ticks      d=0 puddle, 1 gas
 */
export const EV = {
  SPAWN: 1,
  SHOT: 2,
  HIT: 3,
  KILL: 4,
  RELOAD: 5,
  HEAL: 6,
  ABILITY: 7,
  Z_ATTACK: 8,
  DOWN: 9,
  EXPLODE: 10,
  THROW: 11,
  MELEE: 12,
  END: 13,
  WALK: 14,
  WAVE: 15,
  WAVE_CLEAR: 16,
  REVIVE: 17,
  BARRICADE: 18,
  VARIANT: 19,
  SCREAM: 20,
  HAZARD: 21,
} as const;
export type EventType = (typeof EV)[keyof typeof EV];

export const HIT_FLAG = {
  CRIT: 1,
  BURN: 2,
  TURRET: 4,
  BLAST: 8,
  MELEE: 16,
  /** area damage: splashes, flames, ground strips, explosions of abilities */
  AREA: 32,
} as const;

export const THROW = {
  grenade: 1,
  molotov: 2,
  flashbang: 3,
} as const;

export const OUTCOME = {
  victory: 1,
  defeat: 2,
  timeout: 3,
} as const;
export type Outcome = keyof typeof OUTCOME;

export interface BattleEvent {
  t: number;
  type: EventType;
  a: number;
  b: number;
  c: number;
  d: number;
}
