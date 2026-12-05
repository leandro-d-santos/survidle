import { LINE_BY_ID } from '@survidle/sim';
import type { AttachmentSlot, Mod, Role, StatKey, WaveMold } from '@survidle/sim';

export const MOLD_NAMES: Record<WaveMold, string> = {
  horde: 'Bando',
  ambush: 'Emboscada',
  wall: 'Muralha',
  gas: 'Gás',
  boss: 'Chefe',
};

export const ROLE_NAMES: Record<Role, string> = {
  tank: 'Tanque',
  shooter: 'Atirador',
  medic: 'Médico',
  engineer: 'Engenheiro',
  scout: 'Batedor',
};

export const ROLE_COLORS: Record<Role, number> = {
  tank: 0x4f6b8a,
  shooter: 0x8a5a3a,
  medic: 0xd8d8d0,
  engineer: 0xc7a03a,
  scout: 0x55704a,
};

export const SLOT_NAMES: Record<AttachmentSlot, string> = {
  optic: 'Mira',
  magazine: 'Carregador',
  muzzle: 'Cano',
  stock: 'Coronha',
  grip: 'Empunhadura',
  mod: 'Modificação (corpo a corpo)',
};

/** 'bp' values are basis points shown as percent; 'flat' are raw numbers. */
const STAT_LABELS: Record<StatKey, { name: string; unit: 'bp' | 'flat'; lowerIsBetter?: boolean }> = {
  hp: { name: 'Vida', unit: 'flat' },
  armor: { name: 'Armadura', unit: 'flat' },
  abilityPower: { name: 'Poder de habilidade', unit: 'flat' },
  heal: { name: 'Cura', unit: 'flat' },
  cooldown: { name: 'Recarga de habilidade', unit: 'flat', lowerIsBetter: true },
  damage: { name: 'Dano', unit: 'flat' },
  fireInterval: { name: 'Intervalo de tiro', unit: 'flat', lowerIsBetter: true },
  magSize: { name: 'Pente', unit: 'flat' },
  reload: { name: 'Tempo de recarga', unit: 'flat', lowerIsBetter: true },
  range: { name: 'Alcance', unit: 'flat' },
  critChance: { name: 'Chance de crítico', unit: 'bp' },
  critMult: { name: 'Dano crítico', unit: 'bp' },
  noise: { name: 'Barulho', unit: 'flat', lowerIsBetter: true },
  armorPen: { name: 'Perfuração', unit: 'bp' },
  burn: { name: 'Queimadura', unit: 'bp' },
  speed: { name: 'Velocidade', unit: 'bp' },
  weight: { name: 'Peso', unit: 'bp', lowerIsBetter: true },
  fireTaken: { name: 'Dano de fogo e explosão', unit: 'bp', lowerIsBetter: true },
  acidTaken: { name: 'Dano de ácido e gás', unit: 'bp', lowerIsBetter: true },
};

export interface ModLine {
  text: string;
  good: boolean;
}

export function describeMods(mods: Mod[]): ModLine[] {
  const out: ModLine[] = [];
  for (const m of mods) {
    const l = STAT_LABELS[m.stat];
    // rolled item lines show their name first ("Gatilho ajustado: −5% Intervalo de tiro")
    const pre = m.line ? `${LINE_BY_ID[m.line]?.name ?? m.line}: ` : '';
    if (m.flat) {
      const v = l.unit === 'bp' ? `${m.flat / 100}%` : `${m.flat}`;
      const sign = m.flat > 0 ? '+' : '';
      out.push({ text: `${pre}${sign}${v} ${l.name}`, good: (m.flat > 0) !== !!l.lowerIsBetter });
    }
    if (m.pctBp) {
      const sign = m.pctBp > 0 ? '+' : '';
      out.push({ text: `${pre}${sign}${+(m.pctBp / 100).toFixed(1)}% ${l.name}`, good: (m.pctBp > 0) !== !!l.lowerIsBetter });
    }
  }
  return out;
}

export const ZOMBIE_LOOK: Record<string, { color: number; w: number; h: number }> = {
  walker: { color: 0x6f7d5c, w: 14, h: 40 },
  runner: { color: 0x8c8a5a, w: 12, h: 36 },
  armored: { color: 0x3d4a5c, w: 20, h: 44 },
  spitter: { color: 0x5f8f3a, w: 14, h: 38 },
  bloater: { color: 0x9a7a4a, w: 26, h: 36 },
  brute: { color: 0x5a3a3a, w: 30, h: 64 },
  matriarch: { color: 0x6a2a4a, w: 40, h: 88 },
  screamer: { color: 0x7a6a8a, w: 12, h: 40 },
  charred: { color: 0x2a2220, w: 15, h: 40 },
  firefighter: { color: 0x8a3a1a, w: 30, h: 62 },
  torch: { color: 0x3a1a10, w: 40, h: 86 },
  patient: { color: 0xb8c0c8, w: 11, h: 34 },
  bleeder: { color: 0x7a2a2a, w: 15, h: 40 },
  stretcher: { color: 0x4a7a8a, w: 32, h: 60 },
  patient_zero: { color: 0xc8c8b8, w: 38, h: 84 },
};

/** Rarity colors 1..7 (doc 09, section 3): grey, green, blue, purple, gold, red, iridescent. */
export const RARITY_COLORS = ['#a8a59a', '#56c85a', '#4a9ae0', '#b070f0', '#e0b24a', '#e8503a', '#7af0e0'] as const;

export function rarityColor(tier: number): string {
  return RARITY_COLORS[Math.min(7, Math.max(1, tier)) - 1]!;
}

/** Big numbers the genre way: 12,4 mil · 3,2 mi · 1,1 bi (doc 13, section 8). */
export function fmt(n: number): string {
  const a = Math.abs(n);
  const short = (v: number, unit: string) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: v < 10 ? 1 : 0 })} ${unit}`;
  if (a >= 1e12) return short(n / 1e12, 'tri');
  if (a >= 1e9) return short(n / 1e9, 'bi');
  if (a >= 1e6) return short(n / 1e6, 'mi');
  if (a >= 1e5) return short(n / 1e3, 'mil');
  return Math.round(n).toLocaleString('pt-BR');
}
