<script lang="ts">
  import type { Hud } from '../game/runner.ts';
  import { MOLD_NAMES } from '../game/labels.ts';

  let { hud }: { hud: Hud } = $props();
</script>

<!-- the street: one marker per wave, the current one lit, a skull on the boss -->
<div class="wavebar mono" title={hud.street}>
  <div class="track">
    {#each hud.molds as mold, i (i)}
      <span
        class="dot"
        class:done={i < hud.wave || hud.intermission}
        class:now={i === hud.wave && !hud.intermission}
        class:fight={i === hud.wave && hud.phase !== 'walk' && !hud.intermission}
        title="Onda {i + 1}: {MOLD_NAMES[mold]}">{mold === 'boss' ? '☠' : i + 1}</span
      >
      {#if i < hud.molds.length - 1}<i class="seg" class:done={i < hud.wave}></i>{/if}
    {/each}
  </div>
  {#if hud.status}<div class="status" class:walk={hud.phase === 'walk'}>{hud.status}</div>{/if}
</div>

<style>
  .wavebar {
    display: flex;
    flex-direction: column;
    gap: 3px;
    font-size: 11px;
  }
  .track {
    display: flex;
    align-items: center;
  }
  .dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--panel-2);
    border: 1px solid var(--line);
    color: var(--muted);
    font-size: 9px;
  }
  .dot.done {
    background: #3a4a2a;
    color: var(--ok);
  }
  .dot.now {
    border-color: var(--accent);
    color: var(--accent);
  }
  .dot.fight {
    background: var(--accent);
    color: #1a1608;
  }
  .seg {
    flex: 1;
    min-width: 8px;
    height: 2px;
    background: var(--line);
  }
  .seg.done {
    background: var(--ok);
  }
  .status {
    color: var(--text);
  }
  .status.walk {
    color: var(--muted);
    font-style: italic;
  }
</style>
