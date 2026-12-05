<script lang="ts">
  import {
    CONTENT,
    DAY_DIFFICULTIES,
    difficultyName,
    difficultyStars,
    globalStage,
    isNight,
    MAP_BONUS_TEXT,
    MAPS,
    recommendedPower,
    stageDef,
    stagePos,
    STAGES_PER_MAP,
    VARIANTS,
  } from '@survidle/sim';
  import type { MapBonus } from '@survidle/sim';
  import { game } from '../game/state.svelte.ts';
  import { LOADOUT_SLOTS, stageLabel } from '../game/progress.ts';
  import { fmt, MOLD_NAMES } from '../game/labels.ts';

  const front = $derived(stagePos(game.data.frontier));
  const here = $derived(stagePos(game.data.stage));

  // what the screen is looking at (starts where the squad is)
  let viewDiff = $state(0);
  let viewMap = $state(0);
  const diff = $derived(viewDiff || here.difficulty);
  const map = $derived(viewMap || here.map);

  const difficulties = $derived(Array.from({ length: front.difficulty }, (_, i) => i + 1));
  const mapDef = $derived(MAPS[map - 1]!);
  const trail = $derived(
    Array.from({ length: STAGES_PER_MAP }, (_, i) => {
      const g = globalStage(diff, map, i + 1);
      return { n: i + 1, g, rec: recommendedPower(g), locked: g > game.data.frontier };
    }),
  );

  /** a map is beaten when its boss fell at this difficulty */
  const beaten = (d: number, m: number) => game.data.frontier > globalStage(d, m, STAGES_PER_MAP);
  const mapLocked = (d: number, m: number) => globalStage(d, m, 1) > game.data.frontier;

  function pick(d: number, m: number) {
    viewDiff = d;
    viewMap = m;
  }

  // "Neste mapa, escopetas rendem +15%. Você tem 2 na mochila"
  function hint(bonus: MapBonus | null): string {
    if (!bonus) return '';
    const items = game.data.items;
    const weaponsOf = (cls: string[]) => items.filter((it) => it.kind === 'weapon' && cls.includes(CONTENT.weapons[it.defId]?.class ?? '')).length;
    switch (bonus) {
      case 'A': {
        const n = weaponsOf(['shotgun']) + items.filter((it) => it.kind === 'melee').length;
        return `Você tem ${n} escopeta(s) e arma(s) corpo a corpo.`;
      }
      case 'B': {
        const n = game.data.roster.filter((c) => CONTENT.survivors[c.survivorId]?.role === 'medic').length;
        return `Você tem ${n} médico(s).`;
      }
      case 'C':
        return `Você tem ${items.filter((it) => it.kind === 'throwable').length} arremessável(is).`;
      case 'D':
        return `Você tem ${weaponsOf(['rifle', 'sniper', 'crossbow'])} fuzil(s), rifle(s) e besta(s).`;
      case 'E':
        return `Você tem ${game.data.ammo.length - 1} munição(ões) especial(is).`;
      default:
        return '';
    }
  }

  const current = $derived(stageDef(game.data.stage));
  const waves = $derived(
    current.waves.map((w) => ({
      mold: MOLD_NAMES[w.mold],
      boss: w.mold === 'boss',
      who: w.groups.map((g) => `${g.count}× ${CONTENT.zombies[g.zombie]?.name ?? g.zombie}`).join(', '),
    })),
  );

  // loadouts (doc 13, section 6)
  const slots = $derived(Array.from({ length: LOADOUT_SLOTS }, (_, i) => game.data.loadouts?.[i] ?? null));
  const linkable = $derived([...new Set(MAPS.map((m) => m.bonus ?? 'none'))] as (MapBonus | 'none')[]);
  const bonusName = (b: MapBonus | 'none') => (b === 'none' ? 'Sem bônus (Subúrbio)' : `${b} · ${MAP_BONUS_TEXT[b]}`);
  let names = $state(['Padrão', 'Alternativo']);
</script>

<section class="card">
  <div class="diffs">
    <span class="muted small">☀️ Dia</span>
    {#each difficulties.filter((d) => !isNight(d)) as d (d)}
      <button class:active={d === diff} onclick={() => pick(d, d === here.difficulty ? here.map : 1)}>
        {difficultyName(d)} <span class="stars">{'★'.repeat(difficultyStars(d))}</span>
      </button>
    {/each}
    {#if front.difficulty > DAY_DIFFICULTIES}
      <span class="muted small">🌙 Noite</span>
      {#each difficulties.filter((d) => isNight(d)) as d (d)}
        <button class="night" class:active={d === diff} onclick={() => pick(d, d === here.difficulty ? here.map : 1)}>
          {difficultyName(d)} <span class="stars">{'★'.repeat(difficultyStars(d))}</span>
        </button>
      {/each}
    {/if}
  </div>

  <div class="maps">
    {#each MAPS as m (m.id)}
      {@const locked = mapLocked(diff, m.id)}
      <button class:active={m.id === map} disabled={locked} onclick={() => pick(diff, m.id)}>
        <b>{locked ? '🔒' : ''} {m.id}. {m.name}</b>
        {#if diff === here.difficulty && m.id === here.map}<span class="here">AQUI</span>{/if}
        {#if beaten(diff, m.id)}<span class="star">★</span>{/if}
        <small class="muted">{m.bonus ? `Bônus ${m.bonus}` : 'Sem bônus'}</small>
      </button>
    {/each}
  </div>

  <h2>{difficultyName(diff)} · {mapDef.name}</h2>
  {#if mapDef.bonus}
    <p class="bonus small">⬆ <b>Bônus {mapDef.bonus}</b>: {MAP_BONUS_TEXT[mapDef.bonus]}. <span class="muted">{hint(mapDef.bonus)}</span></p>
  {/if}
  {#if isNight(diff)}
    <p class="small muted">🌙 Noite: 6 ondas por fase, zumbis mais fortes, baús com metade do tempo de espera.</p>
  {/if}

  <div class="stages">
    {#each trail as t (t.n)}
      {@const ok = game.power >= t.rec}
      <button
        class:active={t.g === game.data.stage}
        class:boss={t.n === STAGES_PER_MAP}
        class:ok={!t.locked && ok}
        class:low={!t.locked && !ok}
        disabled={t.locked}
        onclick={() => game.goToStage(t.g)}
        title={t.locked ? 'Vença a fase anterior para liberar' : `${mapDef.streets[t.n - 1]!.street} · poder recomendado ${t.rec}`}
      >
        <span>{t.locked ? '🔒' : t.n === STAGES_PER_MAP ? '☠' : t.n}</span>
        <small class="mono">⚡{fmt(t.rec)}</small>
      </button>
    {/each}
  </div>
  <p class="small muted">⚡ = poder recomendado: <span class="ok-t">verde</span> o esquadrão alcança, <span class="low-t">laranja</span> está abaixo. 1ª vitória contra o chefe dá baú dourado ou vermelho; depois, só se ele estiver à sua altura.</p>

  <label class="row">
    <input type="checkbox" bind:checked={game.data.autoAdvance} />
    <span>Avançar sozinho ao vencer (atravessa mapas e dificuldades)</span>
  </label>
  <div class="row buttons">
    <button onclick={() => { viewDiff = 0; viewMap = 0; game.goToStage(game.data.frontier); }}>🚩 Ir para a fronteira</button>
    <button onclick={() => game.restartBattle()} title="Abandona a luta atual (sem prêmio) e começa outra com o loadout novo">↻ Reiniciar luta</button>
  </div>
</section>

<section class="card">
  <h3>Fase atual: {stageLabel(game.data.stage)} · {current.street}</h3>
  <p class="muted small">
    Zumbis com <b class="mono">×{fmt(current.difficultyBp / 10000)}</b> de vida e dano ·
    limite de {Math.round(current.timeLimit / 20)}s · até {current.noiseSpawnCap} atraídos pelo barulho (¼ pelas costas)
    {#if (current.variantBp ?? 0) > 0}
      · {((current.variantBp ?? 0) / 100).toLocaleString('pt-BR')}% de chance de variante ({VARIANTS.length} tipos, valem o dobro)
    {/if}
  </p>
  <ol class="enemies">
    {#each waves as w, i (i)}
      <li class:bad={w.boss}><b>{w.mold}</b> · {w.who}</li>
    {/each}
  </ol>
</section>

<section class="card">
  <h3>Loadouts salvos</h3>
  <p class="small muted">Salva o esquadrão inteiro (quem, ordem, itens, habilidades). Ligue um loadout a um bônus: ao entrar num mapa com aquele bônus, o jogo troca sozinho, inclusive avançando sozinho.</p>
  {#each slots as lo, i (i)}
    <div class="slot">
      <input bind:value={names[i]} maxlength="16" aria-label="Nome do loadout" />
      <button onclick={() => game.saveLoadout(i, names[i] || `Loadout ${i + 1}`)}>💾 Salvar atual</button>
      <button disabled={!lo} onclick={() => game.useLoadout(i)}>Usar</button>
      <span class="small muted">{lo ? `${lo.name} · ${lo.squad.length} sobreviventes` : 'vazio'}</span>
    </div>
  {/each}
  <div class="links">
    {#each linkable as b (b)}
      <label class="small">
        {bonusName(b)}
        <select
          value={game.data.bonusLink?.[b] ?? -1}
          onchange={(e) => {
            const v = Number((e.currentTarget as HTMLSelectElement).value);
            game.linkBonus(b, v < 0 ? null : v);
          }}
        >
          <option value={-1}>— não trocar —</option>
          {#each slots as lo, i (i)}
            <option value={i} disabled={!lo}>{lo?.name ?? `Slot ${i + 1} (vazio)`}</option>
          {/each}
        </select>
      </label>
    {/each}
  </div>
  <p class="small muted">Mais slots: VIP (futuro).</p>
</section>

<section class="card tips">
  <h3>Como funciona</h3>
  <ul class="small muted">
    <li>O jogo não acaba: 3 mapas (beta) × 10 fases, repetidos em dificuldades de Dia (5) e de Noite (sem fim). Cada fase é uma rua com 5 ondas (6 à noite); a última é um mini chefe e, na fase 10, o chefe do mapa.</li>
    <li>Cada mapa dá um <b>bônus</b> a um estilo de jogo (+15%). Quem não mexe continua avançando; quem adapta vai mais longe.</li>
    <li>Na caminhada os pentes recarregam, mas a vida não volta: quem cura é o médico. Quem cai fica caído até o fim da fase. Perdeu? Volta uma fase para treinar.</li>
    <li>Tiro faz <b>barulho</b>: barulho atrai mais zumbis (¼ pelas costas). O Gritador para longe e grita: mais barulho.</li>
    <li><b>Variantes</b> (Encouraçado, Faminto, Putrefato, Resistente) aparecem a partir do mapa 2 e valem o dobro de ouro e XP.</li>
  </ul>
</section>

<style>
  section + section {
    margin-top: 10px;
  }
  .diffs,
  .maps {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    margin-bottom: 8px;
  }
  .diffs button {
    padding: 4px 8px;
    font-size: 12px;
  }
  .diffs button.night {
    background: #1b2333;
  }
  .stars {
    color: #e2b93b;
    font-size: 10px;
  }
  .maps button {
    flex: 1;
    min-width: 90px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    position: relative;
  }
  .here {
    position: absolute;
    top: 2px;
    right: 4px;
    font-size: 9px;
    color: #e2b93b;
    font-weight: 700;
  }
  .star {
    position: absolute;
    bottom: 2px;
    right: 4px;
    color: #e2b93b;
  }
  .bonus {
    margin: 0 0 8px;
  }
  .stages {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 6px;
    margin-bottom: 6px;
  }
  .stages button {
    padding: 6px 0;
    font-family: var(--mono);
    font-weight: 700;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .stages button small {
    font-size: 9px;
    font-weight: 400;
  }
  .stages button.ok small,
  .ok-t {
    color: #6fcf6f;
  }
  .stages button.low small,
  .low-t {
    color: #e8913a;
  }
  .stages button.boss:not(:disabled) {
    border-color: var(--danger);
  }
  .row {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-top: 6px;
  }
  .buttons button {
    flex: 1;
  }
  .small {
    font-size: 12px;
  }
  .enemies {
    margin: 0;
    padding-left: 18px;
    columns: 2;
  }
  .slot {
    display: flex;
    gap: 6px;
    align-items: center;
    margin-top: 6px;
    flex-wrap: wrap;
  }
  .slot input {
    width: 110px;
  }
  .links {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 8px;
  }
  .links label {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    align-items: center;
  }
  .tips ul {
    margin: 0;
    padding-left: 18px;
  }
  .tips li + li {
    margin-top: 4px;
  }
</style>
