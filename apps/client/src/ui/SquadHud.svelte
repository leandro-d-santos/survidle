<script lang="ts">
  import { game } from '../game/state.svelte.ts';
</script>

{#if game.hud}
  <section class="squad">
    {#each game.hud.survivors as s, i (i)}
      {@const pct = s.maxHp ? Math.max(0, (s.hp / s.maxHp) * 100) : 0}
      <div class="member" class:dead={!s.alive}>
        <div class="name">{s.name}</div>
        <div class="role muted">{s.role}</div>
        <div class="bar"><i style="width:{pct}%; background:{pct < 35 ? '#e0a030' : '#56c85a'}"></i></div>
        <div class="ammo mono" title={s.weapon}>
          {#if !s.alive}
            caído
          {:else if s.reloading}
            <span class="warn">recarr.</span>
          {:else}
            {s.mag}/{s.magSize}
          {/if}
        </div>
      </div>
    {/each}
  </section>
{/if}

<style>
  .squad {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 4px;
    padding: 6px 10px 0;
  }
  .member {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: 6px;
    padding: 4px 5px;
    min-width: 0;
  }
  .member.dead {
    opacity: 0.45;
  }
  .name {
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .role {
    font-size: 9px;
    margin-bottom: 3px;
  }
  .ammo {
    font-size: 10px;
    margin-top: 3px;
    color: #cfc6ae;
  }
  .warn {
    color: var(--warn);
  }
</style>
