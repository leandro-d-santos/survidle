import type { SquadMember } from '../src/index.ts';

/** Reference squads used by demo, bench and tests. */

export function starterSquad(level = 1): SquadMember[] {
  return [
    { survivorId: 'bruto', level, loadout: { primary: { defId: 'shotgun_pump', attachments: [] }, melee: 'machete', ammo: 'fmj', gear: [{ defId: 'vest_kevlar' }] } },
    { survivorId: 'kaio', level, loadout: { primary: { defId: 'rifle_ar', attachments: [] }, ammo: 'fmj', gear: [] } },
    { survivorId: 'cida', level, loadout: { primary: { defId: 'pistol_9mm', attachments: [] }, ammo: 'fmj', gear: [] } },
    { survivorId: 'tina', level, loadout: { primary: { defId: 'smg_compact', attachments: [] }, ammo: 'fmj', gear: [] } },
    { survivorId: 'rato', level, loadout: { primary: { defId: 'crossbow', attachments: [] }, gear: [] } },
  ];
}

export function geared(level = 10): SquadMember[] {
  return [
    {
      survivorId: 'bruto',
      level,
      loadout: {
        primary: { defId: 'shotgun_pump', attachments: ['red_dot', 'mag_extended', 'stock_tactical', 'grip_vertical'] },
        secondary: { defId: 'revolver_38', attachments: ['red_dot'] },
        melee: 'fire_axe',
        throwable: 'flashbang',
        ammo: 'hollow',
        gear: [{ defId: 'helmet_moto' }, { defId: 'vest_plate' }, { defId: 'pants_cargo' }, { defId: 'boots_military' }],
      },
    },
    {
      survivorId: 'kaio',
      level,
      loadout: {
        primary: { defId: 'rifle_ar', attachments: ['scope_4x', 'mag_extended', 'compensator', 'stock_tactical', 'grip_vertical'] },
        secondary: { defId: 'pistol_9mm', attachments: ['red_dot'] },
        throwable: 'grenade',
        ammo: 'ap',
        gear: [{ defId: 'vest_kevlar' }, { defId: 'gadget_earplugs' }],
      },
    },
    {
      survivorId: 'cida',
      level,
      loadout: {
        primary: { defId: 'pistol_9mm', attachments: ['red_dot', 'mag_quick', 'suppressor'] },
        ammo: 'fmj',
        gear: [{ defId: 'vest_kevlar' }, { defId: 'gadget_medkit' }],
      },
    },
    {
      survivorId: 'tina',
      level,
      loadout: {
        primary: { defId: 'smg_compact', attachments: ['red_dot', 'mag_extended', 'suppressor', 'grip_vertical'] },
        throwable: 'molotov',
        ammo: 'incendiary',
        gear: [{ defId: 'vest_kevlar' }, { defId: 'gadget_radio' }],
      },
    },
    {
      survivorId: 'rato',
      level,
      loadout: {
        primary: { defId: 'sniper_bolt', attachments: ['scope_4x', 'mag_quick', 'suppressor', 'stock_tactical'] },
        ammo: 'subsonic',
        gear: [{ defId: 'vest_kevlar' }, { defId: 'gadget_radio' }],
      },
    },
  ];
}
