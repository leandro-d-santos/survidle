<script lang="ts">
  import { CHEST_DEFS, CHESTS, CONTENT, PROTOTYPE_RARITY, PROTOTYPE_UNIQUE, SET_BY_ID, itemFixedBp, itemPctBp, RARITIES, rarityDef, scaleItemMods, TPS } from '@survidle/sim';
  import { game } from '../game/state.svelte.ts';
  import { bagCount, GEAR_SLOT_NAMES, holderOf, sellPrice } from '../game/progress.ts';
  import type { ItemData, ItemKind } from '../game/progress.ts';
  import { describeMods, rarityColor, SLOT_NAMES } from '../game/labels.ts';
  import type { ModLine } from '../game/labels.ts';

  type Tab = ItemKind | 'ammo';
  const TABS: { kind: Tab; title: string }[] = [
    { kind: 'weapon', title: 'Armas' },
    { kind: 'attachment', title: 'Acessórios' },
    { kind: 'gear', title: 'Equipamento' },
    { kind: 'melee', title: 'Corpo a corpo' },
    { kind: 'throwable', title: 'Arremessáveis' },
    { kind: 'ammo', title: 'Munição' },
  ];
  let tab = $state<Tab>('weapon');

  const count = (k: Tab) => (k === 'ammo' ? game.data.ammo.length : game.data.items.filter((i) => i.kind === k).length);

  const list = $derived(
    tab === 'ammo'
      ? []
      : game.data.items.filter((i) => i.kind === tab).sort((a, b) => b.rarity - a.rarity || b.level - a.level || a.defId.localeCompare(b.defId)),
  );

  const sc = (v: number, it: ItemData) => Math.trunc((v * itemFixedBp(it)) / 10000);

  interface View {
    name: string;
    sub: string;
    base: ModLine[];
  }

  function view(it: ItemData): View {
    switch (it.kind) {
      case 'weapon': {
        const w = CONTENT.weapons[it.defId]!;
        const dmg = sc(w.damage, it);
        return {
          name: w.name,
          sub: `encaixes: ${w.slots.map((s) => SLOT_NAMES[s]).join(', ') || 'nenhum'} · ${w.weight / 10} kg`,
          base: [
            { text: `Dano ${w.pellets > 1 ? `${dmg}×${w.pellets}` : dmg} · ${(TPS / w.fireInterval).toFixed(1)} tiros/s`, good: true },
            { text: `Pente ${w.magSize} · recarga ${(w.reload / TPS).toFixed(1)}s · alcance ${Math.round(w.range / 100)} m`, good: true },
            { text: `Barulho ${w.noise}${w.armorPen ? ` · perfura ${w.armorPen / 100}%` : ''}`, good: w.noise < 40 },
          ],
        };
      }
      case 'attachment': {
        const a = CONTENT.attachments[it.defId]!;
        const fx = a.meleeFx ?? {};
        const k = itemPctBp(it.rarity) / 10000;
        const pct = (v: number) => `${Math.round((v * k) / 100)}%`;
        const extra: ModLine[] = [
          ...(fx.bleedBp ? [{ text: `${fx.bleedOnCrit ? 'Crítico causa sangramento' : 'Sangramento'} (${pct(fx.bleedBp)} em 3 s)`, good: true }] : []),
          ...(fx.slowBp ? [{ text: `Zumbi ${pct(fx.slowBp)} mais lento`, good: true }] : []),
          ...(fx.burnBp ? [{ text: `Põe fogo (${pct(fx.burnBp)} em 3 s)`, good: true }] : []),
          ...(fx.stunBp ? [{ text: `${pct(fx.stunBp)} de chance de atordoar 0,5 s`, good: true }] : []),
          ...(fx.push ? [{ text: `Empurra ${fx.push / 100} m`, good: true }] : []),
        ];
        return { name: a.name, sub: SLOT_NAMES[a.slot], base: [...describeMods(scaleItemMods(a.mods, it)), ...extra] };
      }
      case 'gear': {
        const g = CONTENT.gear[it.defId]!;
        const bag = g.capacity ? [{ text: `+${g.capacity} kg de carga`, good: true }] : [];
        return { name: g.name, sub: `${GEAR_SLOT_NAMES[g.slot]} · ${g.weight / 10} kg${g.set ? ` · conjunto ${SET_BY_ID[g.set]?.name ?? g.set}` : ''}`, base: [...describeMods(scaleItemMods(g.mods, it)), ...bag] };
      }
      case 'melee': {
        const m = CONTENT.melee[it.defId]!;
        return { name: m.name, sub: `corpo a corpo · ${m.weight / 10} kg`, base: [{ text: `Dano ${sc(m.damage, it)} a cada ${(m.interval / TPS).toFixed(1)}s`, good: true }] };
      }
      case 'throwable': {
        const t = CONTENT.throwables[it.defId]!;
        const what = t.kind === 'molotov' ? `queima a área (${sc(t.damage, it)})` : t.kind === 'flashbang' ? `atordoa por ${(t.stun / TPS).toFixed(1)}s` : `${sc(t.damage, it)} de dano em área`;
        return { name: t.name, sub: `arremessável · ${t.weight / 10} kg`, base: [{ text: `${what} · a cada ${(t.cooldown / TPS).toFixed(0)}s`, good: true }] };
      }
    }
  }

  function holderName(it: ItemData): string | null {
    const c = holderOf(game.data, it.uid);
    return c ? CONTENT.survivors[c.survivorId]!.name : null;
  }

  /** Free Sucata items (not equipped, not locked) of the current tab. */
  const junk = $derived(list.filter((i) => i.rarity === 1 && !i.locked && !holderOf(game.data, i.uid)));
  const junkGold = $derived(junk.reduce((s, i) => s + sellPrice(i), 0));
  let odds = $state<string | null>(null);
</script>

<section class="card chests">
  <h3>Baús</h3>
  <p class="muted small">Só caem jogando. Cada abertura tem animação e segue sozinha; "Abrir 10" é abrir um dez vezes. Dá para fechar a janela: a abertura continua.</p>
  {#each CHESTS as c (c)}
    {@const n = bagCount(game.data, c)}
    <div class="chest">
      <div class="cname">
        <b>{CHEST_DEFS[c].name}</b> <span class="mono">×{n}</span>
        <button class="link small" onclick={() => (odds = odds === c ? null : c)}>chances</button>
      </div>
      <div class="cbtns">
        <button disabled={n < 1} onclick={() => game.openChests(c, 1)}>Abrir</button>
        <button disabled={n < 2} onclick={() => game.openChests(c, 10)}>Abrir {n < 2 ? 10 : Math.min(10, n)}</button>
        <button disabled={n < 1} title="Abre todos de uma vez, só a tela de resumo. Liberado no protótipo para teste; VIP no lançamento" onclick={() => game.openChests(c, n, true)}>🔧 Todos</button>
      </div>
      {#if odds === c}
        <div class="odds small mono">
          {#each CHEST_DEFS[c].oddsBp as bp, i (i)}
            {#if bp > 0}<span style="color:{rarityColor(i + 1)}">{RARITIES[i]!.itemName} {(bp / 100).toLocaleString('pt-BR')}%</span>{/if}
          {/each}
          <span>📻 rádio {(CHEST_DEFS[c].radioBp / 100).toLocaleString('pt-BR')}%</span>
        </div>
      {/if}
    </div>
  {/each}
</section>

<p class="muted small intro">Cada item é um exemplar: raridade, nível e linhas nunca mudam. Um item fica com uma pessoa por vez.</p>

<div class="tabs">
  {#each TABS as t (t.kind)}
    <button class="chip" class:on={tab === t.kind} onclick={() => (tab = t.kind)}>{t.title} <span class="mono">{count(t.kind)}</span></button>
  {/each}
</div>

{#if tab === 'ammo'}
  <section class="card">
    <h2>Munição <span class="muted mono small">{game.data.ammo.length}/{Object.keys(CONTENT.ammo).length}</span></h2>
    <p class="small muted">Munição não tem raridade: achar um tipo libera ele para todo mundo.</p>
    {#each game.data.ammo as id (id)}
      {@const a = CONTENT.ammo[id]!}
      <div class="item">
        <div><b>{a.name}</b></div>
        <div class="lines small">
          {#each a.mods.length ? describeMods(a.mods) : [{ text: 'sem modificadores', good: true }] as l, i (i)}<span class:good={l.good} class:bad={!l.good}>{l.text}</span>{/each}
        </div>
      </div>
    {/each}
  </section>
{:else}
  <section class="card">
    {#if junk.length}
      <div class="row junk">
        <button onclick={() => junk.forEach((i) => game.sellItem(i.uid))}>Vender {junk.length} Sucata livre{junk.length > 1 ? 's' : ''} · +{junkGold} 💰 <small>(VIP no lançamento)</small></button>
      </div>
    {/if}
    {#each list as it (it.uid)}
      {@const v = view(it)}
      {@const who = holderName(it)}
      <div class="item">
        <div class="head">
          <div>
            <b style="color:{rarityColor(it.rarity)}">{v.name}</b>
            <span class="small" style="color:{rarityColor(it.rarity)}">{rarityDef(it.rarity).itemName}</span>
            <span class="muted small mono">nv {it.level}</span>
            {#if who}<span class="tag small">com {who}</span>{/if}
          </div>
          <div class="acts">
            <button class="mini" title={it.locked ? 'Destravar' : 'Travar (não vende)'} onclick={() => game.toggleItemLock(it.uid)}>{it.locked ? '🔒' : '🔓'}</button>
            <button class="mini" disabled={it.locked || !!who} title={who ? 'Equipado' : it.locked ? 'Travado' : 'Vender'} onclick={() => game.sellItem(it.uid)}>
              Vender {sellPrice(it)} 💰
            </button>
          </div>
        </div>
        <div class="muted small">{v.sub}</div>
        <div class="lines small">
          {#each v.base as l, i (i)}<span class:good={l.good} class:bad={!l.good}>{l.text}</span>{/each}
        </div>
        {#if it.lines.length}
          <div class="lines small extra">
            {#each describeMods(it.lines) as l, i (i)}<span class:good={l.good} class:bad={!l.good}>◆ {l.text}</span>{/each}
          </div>
        {/if}
        {#if it.rarity >= PROTOTYPE_RARITY && PROTOTYPE_UNIQUE[it.defId]}
          {@const u = PROTOTYPE_UNIQUE[it.defId]!}
          <div class="lines small extra"><span class="good">★ {u.name}: {u.desc}</span></div>
        {/if}
      </div>
    {:else}
      <p class="muted small">Nada ainda. Baús aparecem nas vitórias.</p>
    {/each}
  </section>
{/if}

<style>
  .chests {
    margin-bottom: 10px;
  }
  .chest {
    border-top: 1px solid var(--line);
    padding: 6px 0;
  }
  .chest .cname {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .cbtns {
    display: flex;
    gap: 6px;
    margin-top: 4px;
  }
  .cbtns button {
    flex: 1;
  }
  .link {
    background: none;
    border: none;
    color: var(--muted);
    text-decoration: underline;
    padding: 0;
  }
  .odds {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 4px;
  }
  .intro {
    margin: 0 0 8px;
  }
  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 8px;
  }
  .chip {
    padding: 3px 8px;
    font-size: 12px;
  }
  .chip.on {
    background: var(--accent);
    color: #111;
  }
  .small {
    font-size: 12px;
  }
  .item {
    padding: 6px 0;
    border-top: 1px solid var(--line);
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .acts {
    display: flex;
    gap: 4px;
    flex-shrink: 0;
  }
  .mini {
    padding: 2px 6px;
    font-size: 12px;
  }
  .tag {
    margin-left: 4px;
    padding: 0 5px;
    border: 1px solid var(--line);
    border-radius: 4px;
  }
  .lines {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;
  }
  .extra {
    margin-top: 2px;
  }
  .junk {
    margin-bottom: 6px;
  }
</style>
