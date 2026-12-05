/**
 * The 15 character kits (handoff doc 09, sections 6-12): one passive and five
 * abilities each; a copy equips two. The engine runs each ability by id; this
 * file holds the data and the texts the client shows.
 *
 * Numbers marked ↑ in the doc grow with the copy: value × kitScale, where
 *   kitScale = 0.6 + 0.4 × rarity multiplier × ★ factor
 * (Civil with ★ 50 = ×1.0 · Elite with ★ 30 = ×1.16 · Mito with ★ 100 = ×2.1).
 * Durations and cooldowns never scale.
 *
 * Tuned against the doc after scripts/kits.ts (04/12): Rojão 2×/1× → 4×/2×,
 * Munição incendiária 20% → 30%, Analgésico 3× → 4×, Polivitamínico 1,5× → 2×.
 */
import { attrFactorBp, rarityDef } from './copies.ts';
import { BP } from './math.ts';

export const ABILITY_TAGS = ['PROTEGER', 'CONTROLAR', 'ATACAR', 'CURAR', 'FORTALECER EQUIPE', 'MARCAR'] as const;
export type AbilityTag = (typeof ABILITY_TAGS)[number];

export interface AbilityDef {
  id: string;
  survivorId: string;
  name: string;
  tags: AbilityTag[];
  /** ticks (20 per second), before gear and passives */
  cooldown: number;
  /** noise it makes when used (900 = one attracted zombie) */
  noise?: number;
  desc: string;
}

export interface PassiveDef {
  name: string;
  desc: string;
}

export interface KitDef {
  survivorId: string;
  passive: PassiveDef;
  abilities: AbilityDef[];
  /** the pair a new copy equips: the best one in scripts/kits.ts */
  defaults: [string, string];
}

const s = (seconds: number): number => Math.round(seconds * 20);

const kit = (
  survivorId: string,
  passive: PassiveDef,
  abilities: [string, string, AbilityTag[], number, string, number?][],
  defaults?: [string, string],
): KitDef => ({
  survivorId,
  passive,
  defaults: defaults ?? [abilities[0]![0], abilities[1]![0]],
  abilities: abilities.map(([id, name, tags, cd, desc, noise]) => ({ id, survivorId, name, tags, cooldown: s(cd), desc, ...(noise ? { noise } : {}) })),
});

export const KITS: KitDef[] = [
  // ------------------------------------------------------------------ tanks
  kit('nery', { name: 'Treino de choque', desc: '10% de chance de bloquear um ataque corpo a corpo (dano 0).' }, [
    ['firmar', 'Firmar', ['PROTEGER'], 6, 'Por 3 s, recebe −50% de dano; zumbi que bate nele fica atordoado 0,3 s.'],
    ['golpe_escudo', 'Golpe de escudo', ['CONTROLAR'], 5, 'Atordoa o zumbi mais forte colado por 1,5 s; dano = poder.'],
    ['provocar', 'Provocar', ['CONTROLAR'], 12, 'Por 6 s, os Cuspidores só miram nele.'],
    ['cobertura', 'Cobertura', ['PROTEGER'], 10, 'Por 5 s, 50% de chance de entrar na frente do cuspe que ia num aliado.'],
    ['tartaruga', 'Formação tartaruga', ['FORTALECER EQUIPE'], 16, 'Por 8 s, os aliados ganham 20% da armadura do Nery.'],
  ]),
  kit('bruto', { name: 'Mão pesada', desc: 'Prefere o corpo a corpo sempre que tem zumbi no alcance; +30% de dano corpo a corpo.' }, [
    ['varrida', 'Varrida', ['ATACAR'], 2.5, 'Golpeia todos a até 5 m com 1,5× o dano da arma corpo a corpo.'],
    ['quebra_cranio', 'Quebra-crânio', ['ATACAR'], 8, 'O próximo golpe mata na hora zumbi comum abaixo de 25% de vida; em chefe, dano ×3.'],
    ['furia', 'Fúria', ['ATACAR'], 14, 'Por 6 s, golpes 40% mais rápidos; recebe +15% de dano.'],
    ['adrenalina', 'Adrenalina', ['PROTEGER'], 10, 'Por 6 s, cada abate corpo a corpo dá vida temporária de 3% da vida máxima (até 20%).'],
    ['rasteira', 'Rasteira', ['CONTROLAR'], 6, 'Derruba até 3 zumbis colados por 1 s.'],
  ]),
  kit('graca', { name: 'Barricada', desc: 'A cada onda monta uma barricada 4 m à frente, com vida = 8× o poder. Zumbis comuns param e batem nela; o Cuspidor ignora; o Inchado explode nela.' }, [
    ['empurrao', 'Empurrão', ['CONTROLAR'], 2, 'Dano 2× poder em todos a até 6 m, empurra 4 m e atordoa 0,5 s; conserta 5% da barricada.'],
    ['reforco', 'Reforço', ['PROTEGER'], 10, 'Conserta 25% da barricada.'],
    ['arame', 'Arame farpado', ['CONTROLAR'], 12, 'Por 8 s, quem bate na barricada toma 20% do poder por segundo e fica 15% mais lento.'],
    ['gargalo', 'Gargalo', ['FORTALECER EQUIPE'], 16, 'Por 8 s, zumbis parados na barricada tomam +20%↑ de dano em área.'],
    ['segunda_linha', 'Segunda linha', ['PROTEGER'], 30, 'Se a barricada caiu, monta outra com 50% da vida.'],
  ]),
  // ---------------------------------------------------------------- shooters
  kit('kaio', { name: 'Olho treinado', desc: '+5% de crítico e +30% de dano crítico. Mira primeiro em chefe e Blindado.' }, [
    ['foco', 'Foco', ['ATACAR'], 5, 'Os próximos 3 tiros são crítico garantido.'],
    ['tiro_cabeca', 'Tiro na cabeça', ['ATACAR'], 10, 'O próximo tiro mata na hora um zumbi que não seja chefe; em chefe, dano ×3↑.'],
    ['ponto_fraco', 'Ponto fraco', ['MARCAR'], 10, 'Por 6 s, o zumbi mais blindado perde 50%↑ da armadura (para a equipe toda).'],
    ['respirar', 'Respirar fundo', ['ATACAR'], 12, 'Por 5 s, +50% de alcance e +20%↑ de dano.'],
    ['transfixante', 'Transfixante', ['ATACAR'], 8, 'O próximo tiro atravessa até 3 zumbis em fila (100% / 70% / 50% do dano).'],
  ], ['foco', 'ponto_fraco']),
  kit('duda', { name: 'Troca rápida', desc: 'Troca de arma sem pausa; recarga 20% mais rápida.' }, [
    ['rajada', 'Rajada controlada', ['ATACAR'], 6, 'Por 3 s, +50%↑ de cadência.'],
    ['recarga_tatica', 'Recarga tática', ['ATACAR'], 8, 'Enche o pente na hora; os próximos 5 tiros causam +25%↑ de dano.'],
    ['limpar_frente', 'Limpar a frente', ['ATACAR'], 10, 'Por 4 s, mira sempre no zumbi mais perto do tanque, com +30%↑ de dano.'],
    ['supressao', 'Fogo de supressão', ['CONTROLAR'], 12, 'Por 4 s, os zumbis atingidos ficam 30%↑ mais lentos.'],
    ['pente_extra', 'Pente extra', ['FORTALECER EQUIPE'], 16, 'Por 8 s, a equipe recarrega 20%↑ mais rápido.'],
  ], ['rajada', 'supressao']),
  kit('tiao', { name: 'Aguenta o coice', desc: 'Com escopeta, o dano usa Força no lugar de Pontaria; escopeta ganha +1 bago.' }, [
    ['espalhar', 'Tiro de espalhar', ['CONTROLAR'], 6, 'O próximo tiro de escopeta dobra os bagos e empurra 2 m; com outra arma, acerta em área de 2 m.'],
    ['chumbo_grosso', 'Chumbo grosso', ['ATACAR'], 8, 'O próximo pente inteiro ganha +40%↑ de perfuração.'],
    ['varrer_rua', 'Varrer a rua', ['ATACAR'], 12, 'Por 4 s, cada tiro respinga 40%↑ do dano em quem estiver a até 3 m do alvo.'],
    ['fogo_continuo', 'Fogo contínuo', ['ATACAR'], 12, 'Por 5 s, atira sem precisar recarregar.'],
    ['sem_economia', 'Sem economia', ['ATACAR'], 14, 'Por 6 s, +40%↑ de cadência e +100% de barulho.'],
  ]),
  // ------------------------------------------------------------------ medics
  kit('cida', { name: 'Coração de mãe', desc: 'Poder de habilidade usa Vigor; +15% de cura. Com a mesma % de vida, cuida primeiro de quem está na frente.' }, [
    ['curativo', 'Curativo', ['CURAR'], 2.5, 'Cura 1× no aliado mais ferido.'],
    ['sutura', 'Sutura', ['CURAR'], 8, 'Cura 4× no aliado com a menor % de vida.'],
    ['triagem', 'Triagem', ['CURAR'], 12, 'Cura 1,5× em todos os aliados abaixo de 50% de vida.'],
    ['calma', 'Calma, meu filho', ['PROTEGER'], 14, 'Por 6 s, o aliado mais ferido recebe −30%↑ de dano.'],
    ['soro', 'Soro', ['FORTALECER EQUIPE'], 16, 'Por 8 s, a equipe recebe +25%↑ de cura.'],
  ]),
  kit('jessica', { name: 'Atendimento rápido', desc: 'Habilidades recarregam 25% mais rápido; poder de habilidade usa Manuseio.' }, [
    ['primeiros_socorros', 'Primeiros socorros', ['CURAR'], 1.5, 'Cura 0,6× no aliado mais ferido.'],
    ['correria', 'Correria', ['CURAR'], 12, 'Por 4 s, a cada 0,5 s cura 0,5× um aliado diferente.'],
    ['torniquete', 'Torniquete', ['PROTEGER'], 10, 'O aliado mais ferido ganha vida temporária = 3× a cura (5 s) e perde o ácido.'],
    ['estabilizar', 'Estabilizar', ['PROTEGER'], 20, 'O próximo aliado que cairia fica com 1 de vida e recebe −50% de dano por 2 s.'],
    ['reanimar', 'Reanimar', ['CURAR'], 40, 'Levanta um aliado caído com 30%↑ da vida.'],
  ]),
  kit('osvaldo', { name: 'Receita certa', desc: 'As curas ao longo do tempo dele duram 30% mais e acumulam com as de outros médicos.' }, [
    ['analgesico', 'Analgésico', ['CURAR'], 6, 'O aliado mais ferido recebe 4× a cura ao longo de 6 s.'],
    ['polivitaminico', 'Polivitamínico', ['CURAR'], 12, 'Todos recebem 2× a cura ao longo de 8 s.'],
    ['estimulante', 'Estimulante', ['FORTALECER EQUIPE'], 16, 'Por 8 s, a equipe ganha +10%↑ de dano.'],
    ['anti_inflamatorio', 'Anti-inflamatório', ['FORTALECER EQUIPE'], 14, 'Por 8 s, a equipe recebe −10%↑ de dano.'],
    ['antibiotico', 'Antibiótico', ['PROTEGER'], 18, 'Tira o ácido da equipe e deixa todos imunes ao ácido por 6 s.'],
  ], ['analgesico', 'estimulante']),
  // --------------------------------------------------------------- engineers
  kit('tina', { name: 'Gambiarra', desc: 'Os acessórios de arma de toda a equipe rendem +15%.' }, [
    ['torreta', 'Torreta', ['ATACAR'], 12, 'Torreta por 8 s: atira a cada 0,4 s, dano = poder, alcance 80 m.'],
    ['solda_placa', 'Solda de placa', ['FORTALECER EQUIPE'], 16, 'Por 8 s, a equipe ganha +15↑ de armadura.'],
    ['reparo', 'Reparo', ['PROTEGER'], 10, 'Conserta 20% da barricada; sem barricada, o da frente ganha vida temporária = 3× o poder.'],
    ['armadilha', 'Armadilha de prego', ['CONTROLAR'], 14, 'Faixa no chão 10 m à frente, por 8 s: zumbis 30%↑ mais lentos e 0,5× o poder de dano por segundo.'],
    ['lanca_chamas', 'Lança-chamas caseiro', ['ATACAR'], 12, 'Por 3 s, fogo até 8 m à frente: 1× o poder por segundo em todos e queimadura.'],
  ]),
  kit('valdir', { name: 'Estoque', desc: 'A equipe recarrega a arma 10%↑ mais rápido.' }, [
    ['mun_perfurante', 'Munição perfurante', ['FORTALECER EQUIPE'], 16, 'Por 8 s, os tiros da equipe ganham +30%↑ de perfuração.'],
    ['mun_incendiaria', 'Munição incendiária', ['FORTALECER EQUIPE'], 16, 'Por 8 s, os tiros da equipe queimam: 30%↑ do dano em fogo ao longo de 3 s.'],
    ['ponta_oca', 'Ponta oca', ['FORTALECER EQUIPE'], 16, 'Por 8 s, +15%↑ de dano da equipe contra zumbi sem armadura.'],
    ['carregador_cheio', 'Carregador cheio', ['FORTALECER EQUIPE'], 14, 'Enche na hora o pente de todos.'],
    ['caixa_granada', 'Caixa de granada', ['FORTALECER EQUIPE'], 18, 'Zera a recarga do arremessável de todos.'],
  ], ['mun_perfurante', 'carregador_cheio']),
  kit('cris', { name: 'Comunicação', desc: 'A equipe ganha +5%↑ de cadência.' }, [
    ['coordenar', 'Coordenar fogo', ['FORTALECER EQUIPE'], 16, 'Por 8 s, a equipe ganha +10%↑ de crítico e +15%↑ de dano crítico.'],
    ['ritmo', 'Ritmo', ['FORTALECER EQUIPE'], 14, 'Por 8 s, a equipe ganha +12%↑ de cadência.'],
    ['frequencia', 'Frequência certa', ['FORTALECER EQUIPE'], 20, 'Tira na hora 3 s da recarga de habilidade de todos os aliados.'],
    ['drone', 'Drone de vigia', ['MARCAR', 'ATACAR'], 14, 'Marca os 3 zumbis com mais vida (+10%↑ de dano recebido por 6 s); no fim mergulha no marcado com mais vida e explode: 3× o poder em 4 m.'],
    ['abaixa', 'Abaixa!', ['PROTEGER'], 18, 'Por 4 s, a equipe recebe −20%↑ de dano.'],
  ], ['ritmo', 'drone']),
  // ------------------------------------------------------------------ scouts
  kit('rato', { name: 'Conhece as ruas', desc: '−20%↑ de barulho da equipe.' }, [
    ['marcar', 'Marcar', ['MARCAR'], 4, 'O zumbi com mais vida a até 110 m toma +25%↑ de dano e fica 35%↑ mais lento por 5 s.'],
    ['isca', 'Isca sonora', ['CONTROLAR'], 14, 'Radinho a 40 m: zumbis a até 15 m dele vão até o rádio e ficam lá por 4 s.'],
    ['despistar', 'Despistar', ['CONTROLAR'], 16, 'Por 6 s, o barulho da equipe não atrai zumbi novo.'],
    ['encurralar', 'Encurralar', ['MARCAR'], 10, 'Marca o maior grupo: por 6 s, tomam +30%↑ de dano em área.'],
    ['sumir', 'Sumir', ['PROTEGER'], 20, 'Abaixo de 30% de vida: os zumbis o ignoram por 4 s.'],
  ]),
  kit('iara', { name: 'Silêncio', desc: 'A besta não faz barulho e causa +20% de dano. Os cães só aparecem nas habilidades.' }, [
    ['cao', 'Cão de caça', ['CONTROLAR'], 12, 'O cão segura o zumbi mais rápido em campo por 3 s.'],
    ['flecha_perna', 'Flecha na perna', ['CONTROLAR'], 6, 'O alvo fica 60%↑ mais lento por 4 s.'],
    ['rastro', 'Rastro de sangue', ['MARCAR'], 8, 'O alvo sangra (0,5× o poder por segundo por 4 s) e toma +15%↑ de dano.'],
    ['tocaia', 'Tocaia', ['ATACAR'], 10, 'O próximo tiro, num zumbi que ainda não tomou dano, causa dano ×3↑.'],
    ['matilha', 'Matilha', ['CONTROLAR'], 18, 'Os cães da rua seguram os 3 zumbis mais à frente por 3 s.'],
  ], ['tocaia', 'matilha']),
  kit('ze', { name: 'Pavio curto', desc: 'O arremessável sai 25% mais rápido e ele arremessa com só 2 zumbis agrupados.' }, [
    ['rojao', 'Rojão', ['ATACAR'], 10, 'Foguete em linha: 4× o poder no primeiro zumbi e explosão de 3 m (2× o poder).', 150],
    ['bomba_luz', 'Bomba de luz', ['CONTROLAR'], 10, 'Atordoa todos num raio de 9 m por 2 s.', 100],
    ['traque', 'Traque no chão', ['CONTROLAR'], 8, 'Faixa no chão por 6 s: zumbis 25%↑ mais lentos e 0,3× o poder de dano por segundo.', 80],
    ['fumaca', 'Fumaça', ['PROTEGER'], 12, 'Nuvem na frente por 5 s: o Cuspidor erra 50%↑ dos ataques e quem está dentro anda 15% mais devagar.'],
    ['sao_joao', 'Festa de São João', ['ATACAR'], 20, 'Chuva de bombinhas por 4 s num raio de 10 m: 0,8× o poder por segundo.', 300],
  ], ['bomba_luz', 'traque']),
];

export const KIT_BY_SURVIVOR: Record<string, KitDef> = Object.fromEntries(KITS.map((k) => [k.survivorId, k]));

/** Every ability in a stable order; the ABILITY event carries the index (1-based). */
export const ABILITY_LIST: AbilityDef[] = KITS.flatMap((k) => k.abilities);
export const ABILITY_BY_ID: Record<string, AbilityDef> = Object.fromEntries(ABILITY_LIST.map((a) => [a.id, a]));
export const abilityIndex = (id: string): number => ABILITY_LIST.findIndex((a) => a.id === id) + 1;

/** How many abilities a copy takes into battle. */
export const EQUIPPED_ABILITIES = 2;

/** A new copy equips the first two of its kit. */
export function defaultAbilities(survivorId: string): string[] {
  return [...(KIT_BY_SURVIVOR[survivorId]?.defaults ?? [])];
}

/** Keeps only valid, distinct abilities of this character; fills up with the defaults. */
export function normalizeAbilities(survivorId: string, chosen: readonly string[] | undefined): string[] {
  const kitIds = (KIT_BY_SURVIVOR[survivorId]?.abilities ?? []).map((a) => a.id);
  const out: string[] = [];
  for (const id of chosen ?? []) if (kitIds.includes(id) && !out.includes(id) && out.length < EQUIPPED_ABILITIES) out.push(id);
  for (const id of [...defaultAbilities(survivorId), ...kitIds]) if (out.length < EQUIPPED_ABILITIES && !out.includes(id)) out.push(id);
  return out;
}

/** 0.6 + 0.4 × rarity multiplier × ★ factor (bp). */
export function kitScaleBp(rarity: number, starValue: number): number {
  const prod = Math.trunc((rarityDef(rarity).multBp * attrFactorBp(starValue)) / BP);
  return 6000 + Math.trunc((prod * 4) / 10);
}
