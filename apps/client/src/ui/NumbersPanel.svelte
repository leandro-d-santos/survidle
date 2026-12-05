<script lang="ts">
  import { game } from '../game/state.svelte.ts';
  import WaveBar from './WaveBar.svelte';
</script>

{#if game.hud}
  {@const h = game.hud}
  <div class="numbers mono">
    <div class="grid">
      <div><span class="muted">Fase</span><b>{h.stageName}</b></div>
      <div><span class="muted">Rua</span><b>{h.street}</b></div>
      <div><span class="muted">Tempo</span><b>{h.seconds}s</b></div>
      <div><span class="muted">Abates</span><b>{h.kills}</b></div>
      <div><span class="muted">Zumbis na tela</span><b>{h.zombies}</b></div>
      <div><span class="muted">DPS</span><b>{h.dps}</b></div>
      <div><span class="muted">Atraídos</span><b>{h.attracted}</b></div>
    </div>
    <WaveBar hud={h} />
    <div class="noise">
      <span class="muted">Barulho</span>
      <div class="bar"><i style="width:{h.noisePct}%; background:{h.noisePct > 75 ? '#d4473a' : '#e0a030'}"></i></div>
    </div>
    {#if h.boss}
      <div class="noise">
        <span class="bad">{h.boss.name}</span>
        <div class="bar"><i style="width:{(h.boss.hp / h.boss.maxHp) * 100}%; background:#d23a3a"></i></div>
      </div>
    {/if}
    <ul class="log">
      {#each h.log as line, i (i)}
        <li>{line}</li>
      {:else}
        <li class="muted">{h.intermission ? 'Próxima luta...' : 'Luta em andamento...'}</li>
      {/each}
    </ul>
    <p class="hint muted">Modo números: a luta continua igual, só sem desenho. Gasta bem menos bateria.</p>
  </div>
{/if}

<style>
  .numbers {
    aspect-ratio: 16 / 9;
    padding: 10px;
    font-size: 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    overflow: hidden;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px 10px;
  }
  .grid div {
    display: flex;
    flex-direction: column;
  }
  .grid span {
    font-size: 10px;
  }
  .noise {
    display: grid;
    grid-template-columns: 90px 1fr;
    gap: 8px;
    align-items: center;
  }
  .log {
    list-style: none;
    margin: 0;
    padding: 0;
    flex: 1;
    overflow: hidden;
    font-size: 11px;
    color: #cfc6ae;
  }
  .hint {
    margin: 0;
    font-size: 10px;
  }
</style>
