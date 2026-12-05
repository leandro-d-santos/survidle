<script lang="ts">
  import { onMount } from 'svelte';
  import { game, revealTier } from './game/state.svelte.ts';
  import type { Tab } from './game/state.svelte.ts';
  import { stageLabel } from './game/progress.ts';
  import { CHEST_DEFS, potentialTier, rarityDef } from '@survidle/sim';
  import { rarityColor } from './game/labels.ts';
  import BattleView from './ui/BattleView.svelte';
  import SquadHud from './ui/SquadHud.svelte';
  import StagesTab from './ui/StagesTab.svelte';
  import SquadTab from './ui/SquadTab.svelte';
  import InventoryTab from './ui/InventoryTab.svelte';
  import SettingsTab from './ui/SettingsTab.svelte';

  onMount(() => game.start());

  // chest opening: plays by itself in game state (state.svelte.ts), also with the modal closed
  const shown = $derived(game.revealShown);
  /** end of an opening with more than one box: how many of each rarity */
  const tally = $derived.by(() => {
    if (!game.revealDone || game.reveals.length < 2) return [];
    const n = new Map<number, number>();
    for (const rv of game.reveals) if (!rv.radio) n.set(revealTier(rv), (n.get(revealTier(rv)) ?? 0) + 1);
    return [...n].sort((a, b) => b[0] - a[0]);
  });

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'battle', label: 'Batalha', icon: '⚔' },
    { id: 'squad', label: 'Esquadrão', icon: '☰' },
    { id: 'inventory', label: 'Mochila', icon: '🎒' },
    { id: 'settings', label: 'Ajustes', icon: '⚙' },
  ];
</script>

<div class="shell">
  <header>
    <div class="logo mono">SURVIDLE <small>proto</small></div>
    <div class="stat mono" title="Ouro">💰 {game.data.gold.toLocaleString('pt-BR')}</div>
    <div class="stat mono" title="Poder do esquadrão">⚡ {game.power.toLocaleString('pt-BR')}</div>
    <div class="stat mono" title="Fronteira (fase global {game.data.frontier})">🚩 {stageLabel(game.data.frontier)}</div>
    {#if game.speed > 1}
      <button class="stat mono speed" title="Velocidade de teste (Ajustes → Teste)" onclick={() => (game.tab = 'settings')}>⏩ {game.speed}×</button>
    {/if}
  </header>

  <BattleView />
  <SquadHud />

  <main>
    {#if game.tab === 'battle'}
      <StagesTab />
    {:else if game.tab === 'squad'}
      <SquadTab />
    {:else if game.tab === 'inventory'}
      <InventoryTab />
    {:else}
      <SettingsTab />
    {/if}
  </main>

  <nav>
    {#each tabs as t (t.id)}
      <button class:active={game.tab === t.id} onclick={() => (game.tab = t.id)}>
        <span class="icon">{t.icon}</span>
        <span>{t.label}</span>
      </button>
    {/each}
  </nav>

  {#if game.offline}
    <div class="modal-bg">
      <div class="modal card">
        <h2>Enquanto você esteve fora</h2>
        <p>
          O esquadrão defendeu o abrigo por <b>{game.offline.minutes} min</b> e juntou
          <b class="mono">💰 {game.offline.gold.toLocaleString('pt-BR')}</b>.
        </p>
        <p class="muted small">Fora do jogo rende 50% do ritmo recente, até 8 h.</p>
        <button class="primary" onclick={() => (game.offline = null)}>Pegar</button>
      </div>
    </div>
  {/if}

  {#if !game.offline && game.arrivals.length}
    {@const a = game.arrivals[0]!}
    <div class="modal-bg">
      <div class="modal card radio" style="border-color:{rarityColor(a.rarity)}">
        <p class="muted small mono">📻 {a.chest} · chiado no rádio… "alguém na escuta?"</p>
        <h2>{a.name}</h2>
        <p>
          <b style="color:{rarityColor(a.rarity)}">{rarityDef(a.rarity).name}</b> · potencial
          <b class="mono">{a.potential}</b> ({potentialTier(a.potential)})
        </p>
        <p class="muted small">Chegou ao abrigo. Coloque no esquadrão pela aba Esquadrão.</p>
        <div class="row">
          <button class="primary" onclick={() => (game.arrivals = game.arrivals.slice(1))}>
            {game.arrivals.length > 1 ? `Próximo (${game.arrivals.length - 1})` : 'Ok'}
          </button>
          <button onclick={() => { game.arrivals = []; game.tab = 'squad'; }}>Ver no esquadrão</button>
        </div>
      </div>
    </div>
  {/if}

  {#if game.reveals.length && !game.revealOpen}
    <button class="opening mono" onclick={() => game.showReveals()}>🎁 Abrindo {game.revealAt + 1}/{game.reveals.length}</button>
  {/if}

  {#if game.reveals.length && game.revealOpen}
    {@const rv = game.reveals[game.revealAt]!}
    {@const tier = revealTier(rv)}
    <div class="modal-bg">
      <div class="modal card reveal" class:big={shown && (tier >= 4 || !!rv.radio)} style="border-color:{shown ? rarityColor(tier) : 'var(--line)'}">
        <button class="close" title="Fechar (a abertura continua)" aria-label="Fechar" onclick={() => game.hideReveals()}>✕</button>
        <p class="muted small mono rhead">{CHEST_DEFS[rv.chest].name} · {game.revealAt + 1}/{game.reveals.length}</p>
        {#if !shown}
          <div class="box shake">🎁</div>
        {:else if rv.radio}
          <p class="muted small mono">📻 chiado… "alguém na escuta?"</p>
          <h2>{rv.radio.name}</h2>
          <p><b style="color:{rarityColor(rv.radio.rarity)}">{rarityDef(rv.radio.rarity).name}</b> · potencial <b class="mono">{rv.radio.potential}</b> ({potentialTier(rv.radio.potential)})</p>
        {:else if rv.item}
          <h2 style="color:{rarityColor(rv.item.rarity)}">{rv.item.name}</h2>
          <p class="mono">{rv.item.kind === 'ammo' ? 'Munição nova liberada' : `${rarityDef(rv.item.rarity).itemName} · nível ${rv.item.level}`}</p>
        {/if}
        {#if tally.length}
          <p class="mono small">
            {#each tally as [r, k] (r)}<span class="tally" style="color:{rarityColor(r)}">{rarityDef(r).itemName} ×{k}</span>{/each}
          </p>
          <ul class="list small mono">
            {#each game.reveals as x, i (i)}
              <li style="color:{rarityColor(revealTier(x))}">
                {x.radio ? `📻 ${x.radio.name} (${rarityDef(x.radio.rarity).name})` : x.item?.kind === 'ammo' ? `Munição: ${x.item.name}` : `${x.item?.name} · nv ${x.item?.level}`}
              </li>
            {/each}
          </ul>
        {/if}
        <div class="row">
          {#if game.revealDone}
            <button class="primary" onclick={() => game.closeReveals()}>Fechar</button>
          {:else}
            <button onclick={() => game.skipReveals()}>Pular</button>
          {/if}
        </div>
      </div>
    </div>
  {/if}

  {#if game.error}
    <button class="error" onclick={() => (game.error = null)}>⚠ {game.error} <small>(toque para fechar)</small></button>
  {/if}
</div>

<style>
  .shell {
    max-width: 520px;
    margin: 0 auto;
    min-height: 100dvh;
    padding-bottom: calc(64px + env(safe-area-inset-bottom));
  }
  header {
    position: sticky;
    top: 0;
    z-index: 5;
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 8px 10px;
    padding-top: calc(8px + env(safe-area-inset-top));
    background: var(--bg);
    border-bottom: 1px solid var(--line);
  }
  .logo {
    flex: 1;
    font-weight: 800;
    color: var(--accent);
    letter-spacing: 0.08em;
  }
  .logo small {
    color: var(--muted);
    font-weight: 400;
    font-size: 10px;
  }
  .stat {
    font-size: 13px;
  }
  .speed {
    padding: 2px 6px;
    color: var(--warn);
    border-color: var(--warn);
  }
  main {
    padding: 10px;
  }
  nav {
    position: fixed;
    left: 50%;
    bottom: 0;
    transform: translateX(-50%);
    width: 100%;
    max-width: 520px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
    padding: 6px;
    padding-bottom: calc(6px + env(safe-area-inset-bottom));
    background: #0f0e0b;
    border-top: 1px solid var(--line);
    z-index: 10;
  }
  nav button {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 6px 4px;
    font-size: 11px;
  }
  .icon {
    font-size: 17px;
    line-height: 1;
  }
  .reveal {
    text-align: center;
    transition: box-shadow 0.3s;
  }
  .reveal {
    position: relative;
  }
  .close {
    position: absolute;
    top: 6px;
    right: 6px;
    padding: 2px 8px;
  }
  .rhead {
    padding: 0 28px;
  }
  .tally + .tally {
    margin-left: 8px;
  }
  .list {
    max-height: 30vh;
    overflow-y: auto;
    text-align: left;
    margin: 0 0 10px;
    padding-left: 18px;
  }
  .opening {
    position: fixed;
    right: 12px;
    bottom: calc(72px + env(safe-area-inset-bottom));
    z-index: 15;
    border-color: var(--accent);
  }
  .reveal.big {
    box-shadow: 0 0 24px currentColor;
  }
  .box {
    font-size: 56px;
    margin: 18px 0;
  }
  .shake {
    animation: shake 0.3s infinite;
  }
  @keyframes shake {
    0%, 100% { transform: rotate(0); }
    25% { transform: rotate(-8deg); }
    75% { transform: rotate(8deg); }
  }
  .modal-bg {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: grid;
    place-items: center;
    z-index: 20;
    padding: 20px;
  }
  .modal {
    max-width: 360px;
  }
  .radio {
    border-width: 2px;
  }
  .row {
    display: flex;
    gap: 6px;
  }
  .small {
    font-size: 12px;
  }
  .error {
    position: fixed;
    left: 50%;
    bottom: 80px;
    transform: translateX(-50%);
    width: calc(100% - 20px);
    max-width: 500px;
    background: #4a1a14;
    border-color: var(--danger);
    z-index: 15;
    text-align: left;
  }
</style>
