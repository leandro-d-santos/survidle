<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from '../game/state.svelte.ts';
  import NumbersPanel from './NumbersPanel.svelte';
  import WaveBar from './WaveBar.svelte';
  import { CHEST_DEFS } from '@survidle/sim';
  import { rarityColor } from '../game/labels.ts';
  import { stageLabel } from '../game/progress.ts';

  let host: HTMLDivElement;

  onMount(() => {
    game.scene.mount(host).then(() => game.scene.setActive(game.mode === 'anim'));
  });

  $effect(() => {
    const r = game.lastReward;
    if (!r) return;
    const t = setTimeout(() => {
      if (game.lastReward === r) game.lastReward = null;
    }, 3500);
    return () => clearTimeout(t);
  });
</script>

<section class="battle">
  <div class="stage" class:hidden={game.mode !== 'anim'} bind:this={host}></div>
  {#if game.mode === 'numbers'}
    <NumbersPanel />
  {/if}

  {#if game.hud && game.mode === 'anim'}
    <div class="overlay mono">
      <span class="tag">{game.hud.stageName} · {game.hud.street}</span>
      <span class="tag">☠ {game.hud.kills}</span>
      <span class="tag">⏱ {game.hud.seconds}s</span>
      <div class="waves"><WaveBar hud={game.hud} /></div>
      {#if game.switched}
        <span class="tag">⇄ Loadout "{game.switched}" (bônus do mapa)</span>
      {/if}
      {#if game.hud.boss}
        <div class="boss">
          <span>{game.hud.boss.name}</span>
          <div class="bar"><i style="width:{(game.hud.boss.hp / game.hud.boss.maxHp) * 100}%; background:#d23a3a"></i></div>
        </div>
      {/if}
    </div>
  {/if}

  {#if game.lastReward}
    {@const r = game.lastReward}
    <div class="reward mono" class:win={r.outcome === 'victory'}>
      {#if r.outcome === 'victory'}
        ★ Vitória · {stageLabel(r.stage)} · +{r.gold.toLocaleString('pt-BR')} 💰
        {#each r.chests as c, i (i)}
          <br />🎁 Baú: <b>{CHEST_DEFS[c].name}</b> (abra na Mochila)
        {/each}
        {#each r.items as it, i (i)}
          <br />🎁 {it.kind === 'ammo' ? 'Munição nova' : 'Achou'}: <b style="color:{rarityColor(it.rarity)}">{it.name}</b>{#if it.kind !== 'ammo'}&nbsp;<span class="small">nv {it.level}</span>{/if}
        {/each}
        {#each r.radios as c (c.uid)}<br />📻 Rádio: <b>{c.name}</b> respondeu{/each}
        {#if r.newFrontier}<br />🚩 Nova fase liberada!{/if}
      {:else}
        ✖ {r.outcome === 'timeout' ? 'Tempo esgotado' : 'Esquadrão caiu'} · volta para treinar
      {/if}
      {#if r.levelUps.length}<br />⬆ Subiu de nível: {r.levelUps.join(', ')}{/if}
    </div>
  {/if}

  <div class="modes">
    <button class:active={game.mode === 'anim'} onclick={() => game.setMode('anim')}>🎬 Animação</button>
    <button class:active={game.mode === 'numbers'} onclick={() => game.setMode('numbers')}>📊 Números</button>
    <button
      class:active={game.barOpen}
      onclick={() => game.toggleBar()}
      title={game.barSupported ? 'Janela fina sempre por cima' : 'Só no Chrome/Edge do computador'}
    >
      📌 Barra
    </button>
  </div>
</section>

<style>
  .battle {
    position: relative;
    background: #0c0b09;
    border-bottom: 1px solid var(--line);
  }
  .stage {
    width: 100%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
  }
  .stage.hidden {
    display: none;
  }
  .overlay {
    position: absolute;
    top: 6px;
    left: 6px;
    right: 6px;
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    pointer-events: none;
    font-size: 11px;
  }
  .tag {
    background: rgba(0, 0, 0, 0.55);
    padding: 2px 6px;
    border-radius: 4px;
  }
  .waves {
    flex-basis: 100%;
    max-width: 260px;
    background: rgba(0, 0, 0, 0.55);
    padding: 4px 6px;
    border-radius: 4px;
  }
  .boss {
    flex-basis: 100%;
    background: rgba(0, 0, 0, 0.55);
    padding: 3px 6px;
    border-radius: 4px;
    color: #ff8a7a;
  }
  .reward {
    position: absolute;
    left: 50%;
    top: 34%;
    transform: translateX(-50%);
    background: rgba(40, 14, 10, 0.92);
    border: 1px solid var(--danger);
    padding: 8px 12px;
    border-radius: 6px;
    font-size: 12px;
    text-align: center;
    pointer-events: none;
    min-width: 60%;
  }
  .reward.win {
    background: rgba(30, 26, 10, 0.92);
    border-color: var(--accent);
  }
  .modes {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 6px;
  }
  .modes button {
    padding: 6px;
    font-size: 12px;
  }
</style>
