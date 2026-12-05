<script lang="ts">
  import { CHEST_DEFS, CHESTS } from '@survidle/sim';
  import { game } from '../game/state.svelte.ts';
  import { SPEEDS } from '../game/clock.ts';

  let confirmReset = $state(false);
</script>

<section class="card">
  <h2>Estatísticas</h2>
  <div class="kv mono">
    <span>Vitórias</span><b>{game.data.stats.victories}</b>
    <span>Derrotas</span><b>{game.data.stats.defeats}</b>
    <span>Abates</span><b>{game.data.stats.kills.toLocaleString('pt-BR')}</b>
    <span>Itens achados</span><b>{game.data.stats.drops}</b>
    <span>Sobreviventes pelo rádio</span><b>{game.data.stats.radios}</b>
    <span>Itens vendidos</span><b>{game.data.stats.sold}</b>
    <span>Ouro/min (recente)</span><b>{game.data.goldPerMin}</b>
  </div>
</section>

<section class="card">
  <h2>Modos de ver a luta</h2>
  <ul class="small muted">
    <li><b>Animação:</b> a cena completa.</li>
    <li><b>Números:</b> a mesma luta ao vivo, só com números. Quase não gasta bateria.</li>
    <li>
      <b>Barra:</b> uma janela fina sempre por cima dos outros programas (Chrome/Edge no computador).
      {#if !game.barSupported}<span class="bad">Este navegador não suporta.</span>{/if}
    </li>
    <li>Com a aba em segundo plano a luta continua; com o jogo fechado rende 50% por até 8 h.</li>
  </ul>
</section>

<section class="card">
  <h2>🔧 Teste (só no protótipo)</h2>
  <p class="small muted">
    Velocidade do tempo: acelera as lutas, o intervalo entre elas e o tempo mínimo entre baús. Não salva: ao recarregar a
    página, volta para 1×. O ganho offline e os limites diários seguem o relógio real.
  </p>
  <div class="row">
    {#each SPEEDS as s (s)}
      <button class:on={game.speed === s} aria-pressed={game.speed === s} onclick={() => game.setSpeed(s)}>⏩ {s}×</button>
    {/each}
  </div>
  <p class="small muted">Abre um rádio na hora, com a tabela de raridade do baú escolhido. Serve para testar cópias sem farmar; some na versão real.</p>
  <div class="row">
    {#each CHESTS as c (c)}
      <button onclick={() => game.callTestRadio(c)}>📻 {CHEST_DEFS[c].name}</button>
    {/each}
  </div>
  <p class="small muted">Abre 10 itens na hora, com a tabela do baú escolhido (aparecem no fim da luta e no Inventário).</p>
  <div class="row">
    {#each CHESTS as c (c)}
      <button onclick={() => game.callTestItems(c)}>🎁 {CHEST_DEFS[c].name}</button>
    {/each}
  </div>
</section>

<section class="card">
  <h2>Save</h2>
  <p class="small muted">Protótipo: o progresso fica só neste navegador (salva a cada 10 s).</p>
  <div class="row">
    <button onclick={() => game.save()}>Salvar agora</button>
    {#if !confirmReset}
      <button onclick={() => (confirmReset = true)}>Apagar progresso…</button>
    {:else}
      <button class="danger" onclick={() => { game.resetSave(); confirmReset = false; }}>Confirmar: apagar tudo</button>
      <button onclick={() => (confirmReset = false)}>Cancelar</button>
    {/if}
  </div>
</section>

<p class="muted small center mono">Survidle protótipo 0.1 · arte provisória</p>

<style>
  section + section {
    margin-top: 10px;
  }
  .small {
    font-size: 12px;
  }
  .kv {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 3px 10px;
  }
  .kv span {
    color: var(--muted);
  }
  ul {
    margin: 0;
    padding-left: 18px;
  }
  li + li {
    margin-top: 4px;
  }
  .row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }
  .on {
    border-color: var(--accent);
    font-weight: bold;
  }
  .danger {
    background: #4a1a14;
    border-color: var(--danger);
  }
  .center {
    text-align: center;
    margin-top: 16px;
  }
</style>
