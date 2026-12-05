<script lang="ts">
  import { ATTR_NAMES, ATTRS, buildSurvivor, CONTENT, GEAR_SLOTS, KIT_BY_SURVIVOR, potentialTier, powerBreakdown, rarityDef, ROLES, SET_BY_ID, TPS, CT } from '@survidle/sim';
  import type { Role, SurvivorStats, WeaponStats } from '@survidle/sim';
  import { game } from '../game/state.svelte.ts';
  import {
    BATON_TIERS,
    batonLeft,
    batonQuote,
    copyPotential,
    copyPower,
    totalXp,
    findItem,
    GEAR_SLOT_NAMES,
    holderOf,
    itemLabel,
    SQUAD_MAX,
    toMember,
    trainCost,
    xpToNext,
  } from '../game/progress.ts';
  import type { ItemKind, SaveData } from '../game/progress.ts';
  import { describeMods, rarityColor, ROLE_NAMES, SLOT_NAMES } from '../game/labels.ts';
  import type { Mod } from '@survidle/sim';

  const WEAPON_FIELDS = ['primary', 'secondary'] as const;

  /** copy shown in the sheet below (any copy, in the squad or not) */
  let selectedUid = $state(game.data.squad[0] ?? '');
  /** formation spot a new copy goes into when the squad is full */
  let slotPos = $state(0);
  let roleFilter: Role | 'all' = $state('all');

  const m = $derived(game.data.roster.find((c) => c.uid === selectedUid) ?? game.data.roster[0]);
  const stats = $derived.by((): SurvivorStats | null => {
    if (!m) return null;
    try {
      return buildSurvivor(CONTENT, toMember($state.snapshot(game.data) as SaveData, $state.snapshot(m)));
    } catch {
      return null;
    }
  });
  const breakdown = $derived(stats ? powerBreakdown(stats) : null);
  const loadPct = $derived(stats ? Math.round(stats.loadBp / 100) : 0);

  const roster = $derived(
    game.data.roster
      .filter((c) => roleFilter === 'all' || CONTENT.survivors[c.survivorId]?.role === roleFilter)
      .map((c) => ({ c, power: copyPower(game.data, c), pot: copyPotential(c) }))
      .sort((a, b) => b.power - a.power),
  );
  const full = $derived(game.data.squad.length >= SQUAD_MAX);
  const slotName = $derived.by(() => {
    const c = game.data.roster.find((x) => x.uid === game.data.squad[slotPos]);
    return c ? name(c.survivorId) : '';
  });

  const itemOf = (uid: string | undefined) => findItem(game.data, uid);

  /** Items of a kind for a select: best first; marks who else is using it. */
  function options(kind: ItemKind, forUid: string) {
    return game.data.items
      .filter((i) => i.kind === kind)
      .sort((a, b) => b.rarity - a.rarity || b.level - a.level)
      .map((i) => {
        const h = holderOf(game.data, i.uid);
        const other = h && h.uid !== forUid ? ` (com ${name(h.survivorId)})` : '';
        return { uid: i.uid, defId: i.defId, label: itemLabel(i) + other, lockedHere: !!h && h.uid !== forUid && h.kit.primary === i.uid };
      });
  }

  const name = (id: string) => CONTENT.survivors[id]?.name ?? id;

  /** "Passar o bastão": who receives, and which tier waits for the second tap */
  let batonTo = $state('');
  let batonArmed = $state<number | null>(null);
  const batonTargets = $derived(m ? game.data.roster.filter((c) => c.uid !== m.uid) : []);
  function doBaton(tier: number): void {
    if (!m) return;
    if (batonArmed !== tier) {
      batonArmed = tier;
      return;
    }
    const donor = m.uid;
    const to = batonTo;
    batonArmed = null;
    if (game.passBaton(donor, to, tier)) {
      selectedUid = to;
      batonTo = '';
    }
  }
  const copyOf = (uid: string) => game.data.roster.find((c) => c.uid === uid);

  function pickFromSquad(uid: string, pos: number): void {
    selectedUid = uid;
    slotPos = pos;
  }

  function weaponLines(w: WeaponStats): [string, string][] {
    return [
      ['Dano', w.pellets > 1 ? `${w.damage} × ${w.pellets}` : `${w.damage}`],
      ['Tiros/s', ((TPS * CT) / w.fireIntervalCt).toFixed(1)],
      ['Pente', `${w.magSize}`],
      ['Recarga', `${(w.reload / TPS).toFixed(1)}s`],
      ['Alcance', `${Math.round(w.range / 100)} m`],
      ['Crítico', `${w.critChance / 100}% (×${w.critMult / 10000})`],
      ['Perfuração', `${w.armorPen / 100}%`],
      ['Barulho', `${w.noise}`],
      ...(w.burnBp ? ([['Queimadura', `${w.burnBp / 100}%`]] as [string, string][]) : []),
    ];
  }

</script>

{#snippet lines(mods: Mod[])}
  {#if mods.length}
    <div class="itemlines small">{#each describeMods(mods) as l, i (i)}<span class:good={l.good} class:bad={!l.good}>{l.text}</span>{/each}</div>
  {/if}
{/snippet}

{#snippet badge(tier: number)}
  <span class="badge" style="color:{rarityColor(tier)}; border-color:{rarityColor(tier)}" class:mito={tier === 7}>{rarityDef(tier).name}</span>
{/snippet}

<section class="card">
  <h2>Formação <span class="muted small">{game.data.squad.length}/{SQUAD_MAX}</span></h2>
  <p class="muted small">O primeiro da lista fica na linha de frente e segura a horda; o último fecha a fila (zumbis atraídos pelo barulho chegam por trás).</p>
  <ol class="order">
    {#each game.data.squad as uid, i (uid)}
      {@const c = copyOf(uid)}
      {#if c}
        <li class:sel={uid === selectedUid}>
          <button class="pick" onclick={() => pickFromSquad(uid, i)}>
            <span><b>{name(c.survivorId)}</b> {@render badge(c.rarity)}</span>
            <span class="muted mono">nv {c.level} · ⚡{copyPower(game.data, c)}</span>
          </button>
          <button disabled={i === 0} onclick={() => game.move(i, -1)} aria-label="Subir">▲</button>
          <button disabled={i === game.data.squad.length - 1} onclick={() => game.move(i, 1)} aria-label="Descer">▼</button>
          <button disabled={game.data.squad.length <= 1} onclick={() => game.dismiss(uid)} aria-label="Tirar do esquadrão" title="Tirar do esquadrão">✕</button>
        </li>
      {/if}
    {/each}
  </ol>
  <button class="wide" onclick={() => game.autoSquad()}>⚡ Montar melhor esquadrão (1 de cada função, conta o bônus do mapa)</button>
  <button class="wide" onclick={() => game.equipBestSquad()}>🎒 Equipar melhores itens no esquadrão</button>
</section>

<section class="card">
  <h2>Sobreviventes <span class="muted small">{game.data.roster.length}</span></h2>
  <p class="muted small">Chegam pelo rádio dos baús. Pode repetir personagem no esquadrão.</p>
  <div class="chips">
    <button class:active={roleFilter === 'all'} onclick={() => (roleFilter = 'all')}>Todos</button>
    {#each ROLES as r (r)}
      <button class:active={roleFilter === r} onclick={() => (roleFilter = r)}>{ROLE_NAMES[r]}</button>
    {/each}
  </div>
  <ul class="roster">
    {#each roster as { c, power, pot } (c.uid)}
      {@const inSquad = game.data.squad.includes(c.uid)}
      <li class:sel={c.uid === selectedUid}>
        <button class="pick" onclick={() => (selectedUid = c.uid)}>
          <span>
            <b>{name(c.survivorId)}</b> {@render badge(c.rarity)}
            <br /><span class="muted small">{ROLE_NAMES[CONTENT.survivors[c.survivorId]!.role]} · potencial {pot} · {potentialTier(pot)}</span>
          </span>
          <span class="muted mono">nv {c.level}<br />⚡{power}</span>
        </button>
        {#if inSquad}
          <span class="muted small center">no esquadrão</span>
        {:else}
          <button onclick={() => game.enlist(c.uid, slotPos)} title={full ? `Entra no lugar de ${slotName}` : 'Entra no esquadrão'}>
            {full ? `⇄ ${slotName}` : '＋ Entrar'}
          </button>
        {/if}
        <button onclick={() => game.toggleLock(c.uid)} title={c.locked ? 'Bloqueado: não pode ser vendido nem consumido' : 'Bloquear'} aria-label="Bloquear">
          {c.locked ? '🔒' : '🔓'}
        </button>
      </li>
    {/each}
  </ul>
</section>

{#if m && stats && breakdown}
  {@const def = CONTENT.survivors[m.survivorId]!}
  {@const rar = rarityDef(m.rarity)}
  {@const pot = copyPotential(m)}
  <section class="card">
    <h2>{def.name} {@render badge(m.rarity)}</h2>
    <p class="muted small">{def.profession} · {ROLE_NAMES[def.role]} · ★ {ATTR_NAMES[def.star]} · ×{(rar.multBp / 10000).toFixed(2)} da raridade</p>
    <div class="pot">
      <span class="mono big">{pot}</span>
      <span><b>Potencial · {potentialTier(pot)}</b><br /><span class="muted small">nota dos atributos, pesando mais o ★. Nunca muda.</span></span>
    </div>

    <div class="attrs mono small">
      {#each ATTRS as a (a)}
        {@const v = m.attrs[a]}
        <span class:star={a === def.star}>{a === def.star ? '★ ' : ''}{ATTR_NAMES[a]}</span>
        <div class="abar" title="teto da raridade: {rar.cap}">
          <i style="width:{v}%; background:{rarityColor(m.rarity)}"></i>
          <u style="left:{rar.cap}%"></u>
        </div>
        <b>{v}</b>
        <span class="muted">peso {def.weights[a]}</span>
      {/each}
    </div>

    <div class="xp">
      <span class="mono">Nv {m.level}</span>
      <div class="bar"><i style="width:{(m.xp / xpToNext(m.level)) * 100}%; background:#e0b24a"></i></div>
      <span class="mono small">{m.xp}/{xpToNext(m.level)}</span>
    </div>
    <button class="primary train" disabled={game.data.gold < trainCost(m.level)} onclick={() => game.train(m.uid)}>
      Treinar +1 nível · 💰 {trainCost(m.level).toLocaleString('pt-BR')}
    </button>

    <div class="kv mono">
      <span>Vida</span><b>{stats.hp}</b>
      <span>Armadura</span><b>{stats.armor}</b>
      <span>Poder de hab.</span><b>{stats.abilityPower}</b>
      {#if def.role === 'medic'}<span>Cura</span><b>{stats.heal}</b>{/if}
      <span>DPS</span><b>{Math.round(breakdown.dps)}</b>
      <span>Vida efetiva</span><b>{Math.round(breakdown.effectiveHp)}</b>
      <span>Poder</span><b class="accent">{breakdown.power}</b>
    </div>
    <p class="muted small">As trocas valem na próxima luta (ou toque em ↻ Reiniciar luta na aba Batalha).</p>
  </section>

  {@const kit = KIT_BY_SURVIVOR[m.survivorId]}
  {#if kit}
    <section class="card">
      <h3>Habilidades <span class="muted small">equipa 2 de 5 · ↑ ×{(stats.kitScaleBp / 10000).toFixed(2).replace('.', ',')}</span></h3>
      <p class="small"><b>Passiva · {kit.passive.name}:</b> <span class="muted">{kit.passive.desc}</span></p>
      <ul class="abilities">
        {#each kit.abilities as a (a.id)}
          {@const on = stats.abilities.includes(a.id)}
          <li>
            <button class="ab" class:on onclick={() => game.equipAbility(m.uid, a.id)} aria-pressed={on}>
              <span class="abhead"><b>{on ? '◉' : '○'} {a.name}</b> <span class="muted small mono">{(a.cooldown / TPS).toString().replace('.', ',')} s · {a.tags.join(' · ')}</span></span>
              <span class="small muted">{a.desc}</span>
            </button>
          </li>
        {/each}
      </ul>
      <p class="muted small">↑ = cresce com a raridade e o ★ desta cópia. Tempo e recarga não crescem. Na luta, cada habilidade é usada sozinha quando a recarga fica pronta.</p>
    </section>
  {/if}

  <section class="card">
    <h3>Passar o bastão</h3>
    <p class="muted small">
      {def.name} passa parte de todo o XP que já ganhou (<b class="mono">{totalXp(m).toLocaleString('pt-BR')}</b>) para outra cópia e
      <b>se aposenta</b>: sai da conta e os itens voltam para a mochila. Serve para trocar uma cópia fraca e upada por uma melhor que acabou de chegar.
    </p>
    <select value={batonTo} onchange={(e) => { batonTo = e.currentTarget.value; batonArmed = null; }}>
      <option value="">— quem recebe —</option>
      {#each batonTargets as c (c.uid)}
        <option value={c.uid}>{name(c.survivorId)} · {rarityDef(c.rarity).name} · nv {c.level}</option>
      {/each}
    </select>
    {#if batonTo}
      <div class="baton">
        {#each BATON_TIERS as t, i (t.pct)}
          {@const q = batonQuote(game.data, m.uid, batonTo, i, Date.now())}
          <button class:danger={batonArmed === i} disabled={!!q.blocked} title={q.blocked ?? ''} onclick={() => doBaton(i)}>
            {#if batonArmed === i}
              Confirmar: aposentar {def.name}
            {:else}
              {t.pct}% · +{q.xp.toLocaleString('pt-BR')} XP · 💰 {q.gold.toLocaleString('pt-BR')}
            {/if}
            <span class="small muted">restam {batonLeft(game.data, i, Date.now())} hoje</span>
          </button>
        {/each}
      </div>
      {@const why = batonQuote(game.data, m.uid, batonTo, 0, Date.now()).blocked}
      {#if why}<p class="small bad">{why}</p>{/if}
    {/if}
  </section>

  <section class="card">
    <div class="quick">
      <button onclick={() => game.equipBest(m.uid)} disabled={m.pinned}>🎒 Equipar melhores</button>
      <button onclick={() => game.removeAll(m.uid)} disabled={m.pinned}>⊘ Remover todos</button>
      <button onclick={() => game.togglePin(m.uid)} title="Fixado: os botões automáticos não mexem nos itens desta cópia">{m.pinned ? '📌 Fixado' : '📍 Fixar'}</button>
    </div>
  </section>

  <section class="card">
    <h3>Peso e velocidade</h3>
    <div class="xp">
      <span class="mono small">{(stats.weightDeci / 10).toFixed(1)} / {(stats.capacityDeci / 10).toFixed(1)}</span>
      <div class="bar"><i style="width:{Math.min(100, loadPct)}%; background:{loadPct > 100 ? '#d4473a' : loadPct > 50 ? '#e0a030' : '#56c85a'}"></i></div>
      <span class="mono small">{loadPct}%</span>
    </div>
    <p class="muted small">
      Capacidade = 20 + Força ÷ 5 + mochila. Acima de 50% anda mais devagar; acima de 100% também atira e recarrega mais devagar.
      Anda a <b class="mono">{Math.round(stats.speedBp / 100)}%</b>{#if stats.overweightBp} · cadência <b class="bad mono">−{stats.overweightBp / 100}%</b>{/if}.
      O esquadrão anda no ritmo do mais lento.
    </p>
  </section>

  {#each WEAPON_FIELDS as which (which)}
    {@const wUid = which === 'primary' ? m.kit.primary : m.kit.secondary}
    {@const wItem = itemOf(wUid)}
    <section class="card">
      <h3>{which === 'primary' ? 'Arma primária' : 'Arma secundária (usa enquanto a primária recarrega)'}</h3>
      <select value={wUid ?? ''} onchange={(e) => game.setWeapon(m.uid, which, e.currentTarget.value)}>
        {#if which === 'secondary'}<option value="">— nenhuma —</option>{/if}
        {#each options('weapon', m.uid) as o (o.uid)}
          <option value={o.uid} disabled={o.lockedHere}>{o.label}</option>
        {/each}
      </select>
      {#if wItem}{@render lines(wItem.lines)}{/if}

      {#if wItem}
        {@const wdef = CONTENT.weapons[wItem.defId]}
        {@const ws = which === 'primary' ? stats.primary : stats.secondary}
        {@const att = which === 'primary' ? m.kit.primaryAtt : m.kit.secondaryAtt}
        {#if wdef && wdef.slots.length}
          <div class="slots">
            {#each wdef.slots as slot (slot)}
              <label>
                <span class="muted small">{SLOT_NAMES[slot]}</span>
                <select value={att.find((u) => CONTENT.attachments[itemOf(u)?.defId ?? '']?.slot === slot) ?? ''} onchange={(e) => game.setAttachment(m.uid, which, slot, e.currentTarget.value)}>
                  <option value="">— nenhum —</option>
                  {#each options('attachment', m.uid).filter((o) => CONTENT.attachments[o.defId]?.slot === slot) as o (o.uid)}
                    <option value={o.uid}>{o.label}</option>
                  {/each}
                </select>
              </label>
            {/each}
          </div>
        {/if}
        {#if ws}
          <div class="kv mono small">
            {#each weaponLines(ws) as [k, v] (k)}<span>{k}</span><b>{v}</b>{/each}
          </div>
        {/if}
      {/if}
    </section>
  {/each}

  <section class="card">
    <h3>Munição, corpo a corpo e arremesso</h3>
    <div class="slots">
      <label>
        <span class="muted small">Munição</span>
        <select value={m.kit.ammo ?? ''} onchange={(e) => game.setAmmo(m.uid, e.currentTarget.value)}>
          <option value="">— padrão —</option>
          {#each game.data.ammo as id (id)}<option value={id}>{CONTENT.ammo[id]?.name}</option>{/each}
        </select>
      </label>
      <label>
        <span class="muted small">Corpo a corpo</span>
        <select value={m.kit.melee ?? ''} onchange={(e) => game.setOptional(m.uid, 'melee', e.currentTarget.value)}>
          <option value="">— nenhum —</option>
          {#each options('melee', m.uid) as o (o.uid)}<option value={o.uid}>{o.label}</option>{/each}
        </select>
      </label>
      {#if m.kit.melee}
        <label>
          <span class="muted small">Modificação</span>
          <select value={m.kit.meleeMod ?? ''} onchange={(e) => game.setOptional(m.uid, 'meleeMod', e.currentTarget.value)}>
            <option value="">— nenhuma —</option>
            {#each options('attachment', m.uid).filter((o) => CONTENT.attachments[o.defId]?.slot === 'mod') as o (o.uid)}<option value={o.uid}>{o.label}</option>{/each}
          </select>
        </label>
      {/if}
      <label>
        <span class="muted small">Arremessável</span>
        <select value={m.kit.throwable ?? ''} onchange={(e) => game.setOptional(m.uid, 'throwable', e.currentTarget.value)}>
          <option value="">— nenhum —</option>
          {#each options('throwable', m.uid) as o (o.uid)}<option value={o.uid}>{o.label}</option>{/each}
        </select>
      </label>
    </div>
    {#if stats.melee}
      <p class="muted small mono">Corpo a corpo: {stats.melee.damage} de dano a cada {(stats.melee.interval / TPS).toFixed(1)}s</p>
    {/if}
  </section>

  <section class="card">
    <h3>Equipamento</h3>
    {#if stats && Object.keys(stats.sets).length}
      <ul class="sets small">
        {#each Object.entries(stats.sets) as [id, n] (id)}
          {@const set = SET_BY_ID[id]}
          {#if set}
            <li>
              <b>{set.name} {n}/6</b>
              {#each set.tiers as t (t.pieces)}
                <span class:on={n >= t.pieces} class="tier">· {t.pieces}: {t.text}</span>
              {/each}
            </li>
          {/if}
        {/each}
      </ul>
    {/if}
    <div class="slots">
      {#each GEAR_SLOTS as slot (slot)}
        {@const cur = m.kit.gear.find((u) => CONTENT.gear[itemOf(u)?.defId ?? '']?.slot === slot) ?? ''}
        <label>
          <span class="muted small">{GEAR_SLOT_NAMES[slot]}</span>
          <select value={cur} onchange={(e) => game.setGear(m.uid, slot, e.currentTarget.value)}>
            <option value="">— vazio —</option>
            {#each options('gear', m.uid).filter((o) => CONTENT.gear[o.defId]?.slot === slot) as o (o.uid)}
              <option value={o.uid}>{o.label}</option>
            {/each}
          </select>
          {#if cur}{@render lines(itemOf(cur)?.lines ?? [])}{/if}
        </label>
      {/each}
    </div>
  </section>
{/if}

<style>
  .sets {
    margin: 0 0 6px;
    padding-left: 16px;
  }
  .sets .tier {
    color: var(--muted);
  }
  .sets .tier.on {
    color: #6fcf6f;
  }
  .quick {
    display: flex;
    gap: 6px;
  }
  .quick button {
    flex: 1;
  }
  .baton {
    display: grid;
    gap: 4px;
    margin-top: 6px;
  }
  .baton button {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .abilities {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 4px;
  }
  .ab {
    width: 100%;
    text-align: left;
    display: grid;
    gap: 2px;
    padding: 6px 8px;
  }
  .ab.on {
    border-color: var(--accent);
    box-shadow: inset 3px 0 0 var(--accent);
  }
  .abhead {
    display: flex;
    justify-content: space-between;
    gap: 6px;
    flex-wrap: wrap;
  }
  section + section {
    margin-top: 10px;
  }
  .small {
    font-size: 12px;
  }
  .order {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .order li {
    display: grid;
    grid-template-columns: 1fr 36px 36px 36px;
    gap: 4px;
  }
  .roster {
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-height: 340px;
    overflow-y: auto;
  }
  .roster li {
    display: grid;
    grid-template-columns: 1fr 92px 36px;
    gap: 4px;
    align-items: stretch;
  }
  .roster li.sel .pick {
    border-color: var(--accent);
  }
  .center {
    display: grid;
    place-items: center;
    text-align: center;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .chips button {
    padding: 3px 8px;
    font-size: 12px;
  }
  .chips button.active {
    background: var(--accent);
    border-color: var(--accent);
    color: #1a1608;
  }
  .wide {
    width: 100%;
    margin-top: 8px;
  }
  .itemlines {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;
    margin-top: 4px;
  }
  .badge {
    display: inline-block;
    border: 1px solid;
    border-radius: 4px;
    padding: 0 4px;
    font-size: 10px;
    font-weight: 600;
    vertical-align: middle;
  }
  .badge.mito {
    background: linear-gradient(90deg, #f07ab0, #7af0e0, #f0e07a);
    color: #1a1608 !important;
  }
  .pot {
    display: flex;
    gap: 10px;
    align-items: center;
    margin: 6px 0 10px;
  }
  .big {
    font-size: 28px;
    font-weight: 700;
    color: var(--accent);
  }
  .attrs {
    display: grid;
    grid-template-columns: auto 1fr 28px auto;
    gap: 4px 8px;
    align-items: center;
    margin-bottom: 10px;
  }
  .attrs .star {
    color: var(--accent);
  }
  .abar {
    position: relative;
    height: 8px;
    background: var(--panel-2);
    border-radius: 3px;
  }
  .abar i {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    border-radius: 3px;
  }
  .abar u {
    position: absolute;
    top: -2px;
    bottom: -2px;
    width: 2px;
    background: var(--muted);
  }
  .order li.sel .pick {
    border-color: var(--accent);
  }
  .pick {
    display: flex;
    justify-content: space-between;
    text-align: left;
  }
  .xp {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
  }
  .train {
    width: 100%;
    margin-bottom: 8px;
  }
  .kv {
    display: grid;
    grid-template-columns: 1fr auto 1fr auto;
    gap: 3px 10px;
    margin-top: 8px;
  }
  .kv span {
    color: var(--muted);
  }
  .accent {
    color: var(--accent);
  }
  .slots {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin-top: 8px;
  }
  .slots label {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
</style>
