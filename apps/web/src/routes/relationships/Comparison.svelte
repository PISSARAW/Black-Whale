<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { Archive, Faction, Select } from './model'
  import { connections, linked, other } from './model'
  import { reporting } from './assignments'
  import Icon from './Icon.svelte'
  import Crest from './Crest.svelte'
  let {
    active,
    data,
    against,
    pick,
    select,
  }: {
    active: Faction
    data: Archive
    against?: Faction
    pick: (id?: string) => void
    select: Select
  } = $props()
  const fr = $derived($locale === 'fr')
  const ties = $derived(connections(data.relations))
  const direct = $derived(linked(ties, active.id))
  const options = $derived(data.factions.filter((f) => f.id !== active.id))
  const shared = $derived(
    against
      ? linked(ties, against.id)
          .map((t) => other(t, against!.id))
          .filter((id) => direct.some((t) => other(t, active.id) === id))
      : [],
  )
  const history = $derived(direct.find((t) => other(t, active.id) === against?.id)?.history ?? [])
  const changeLabel = $derived(fr ? 'Comparer avec…' : 'Compare with…')
</script>

<div class="compare" class:expanded={!!against}>
  <div class="top">
    <label
      ><Icon name="compare" size={17} /><span>{against?.name ?? (fr ? 'Comparer' : 'Compare')}</span
      ><Icon name="down" size={14} />
      <select
        value={against?.id ?? ''}
        aria-label={changeLabel}
        onchange={(e) => pick(e.currentTarget.value)}
      >
        <option value="">{changeLabel}</option>
        {#each options as f (f.id)}<option value={f.id}>{f.name}</option>{/each}
      </select></label
    >
    {#if against}<button
        class="tool"
        aria-label={fr ? 'Fermer la comparaison' : 'Close comparison'}
        onclick={() => pick()}><Icon name="close" /></button
      >{/if}
  </div>
  {#if against}
    <div class="duo">
      {#each [active, against] as f (f.id)}
        {@const chart = reporting(f)}
        <section>
          <Crest faction={f} size={54} />
          <h3>{f.name}</h3>
          <p>
            {f.members.length}
            {fr ? 'membres' : 'members'} · {linked(ties, f.id).length}
            {fr ? 'liens' : 'ties'}
          </p>
          {#each [chart.head, chart.deputy] as m, idx (idx)}
            {#if m}<button onclick={() => select(f.id, m.id)}
                ><Crest faction={f} person={m} size={32} /><span
                  >{m.name}<small>{m.role}</small></span
                ></button
              >{/if}
          {/each}
          <details>
            <summary>{fr ? 'Effectif' : 'Roster'} · {f.members.length}</summary>
            {#each f.members as m (m.id)}
              <button onclick={() => select(f.id, m.id)}
                ><Crest faction={f} person={m} size={26} /><span
                  >{m.name}<small>{m.role}</small></span
                ></button
              >
            {/each}
          </details>
        </section>
      {/each}
    </div>
    <div class="joint">
      <h4>{fr ? 'Relations communes' : 'Shared connections'}</h4>
      {#each data.factions.filter((f) => shared.includes(f.id)) as f (f.id)}
        <button onclick={() => select(f.id)}><Crest faction={f} size={28} />{f.name}</button>
      {:else}<p>
          {fr ? 'Aucune relation commune répertoriée.' : 'No shared connections on record.'}
        </p>{/each}
      <h4>{fr ? 'Historique entre les deux camps' : 'History between the groups'}</h4>
      {#each history as row (row)}
        <article>
          {#if row.chapter >= 359}<a href={$link('/chapters/' + row.chapter)}>Ch. {row.chapter} ↗</a
            >{:else}Ch. {row.chapter}{/if} · <strong>{row.label}</strong>
          <p>{row.evidence}</p>
        </article>
      {:else}<p>{fr ? 'Aucun lien direct documenté.' : 'No direct ties on record.'}</p>{/each}
    </div>
  {/if}
</div>

<style>
  .compare {
    position: absolute;
    top: 18px;
    right: 18px;
    z-index: 2;
    background: white;
    border-radius: 9px;
    border: 1px solid #d6dae0;
    box-shadow: 0 2px 6px #101e3310;
    font-size: 13px;
  }
  .expanded {
    inset: 0;
    overflow: auto;
    overscroll-behavior: contain;
    border-radius: 0;
    border: 0;
  }
  .top,
  label,
  section button,
  .joint button {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .top {
    justify-content: space-between;
  }
  .expanded .top {
    padding: 10px 12px;
    border-bottom: 1px solid var(--rule);
    position: sticky;
    top: 0;
    background: white;
    z-index: 1;
  }
  label {
    position: relative;
    font-weight: 550;
    padding: 0 10px;
    height: 36px;
  }
  select {
    position: absolute;
    inset: 0;
    cursor: pointer;
    width: 100%;
    opacity: 0;
  }
  label:focus-within {
    outline: 2px solid var(--blue);
  }
  .duo {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    border-bottom: 1px solid var(--rule);
  }
  section,
  .joint {
    padding: 20px;
  }
  section + section {
    border-left: 1px solid var(--rule);
  }
  h3,
  h4 {
    font: 650 17px/1.25 system-ui;
    color: var(--text);
    margin: 10px 0 4px;
    letter-spacing: -0.3px;
  }
  h4 {
    font-size: 14px;
    margin: 12px 0 8px;
  }
  small,
  p {
    color: var(--dim);
    display: block;
    font-weight: 400;
    margin: 3px 0 9px;
  }
  section button,
  .joint button {
    width: 100%;
    font-weight: 550;
    text-align: left;
    overflow-wrap: anywhere;
    padding: 7px 0;
  }
  summary {
    cursor: pointer;
    border-top: 1px solid var(--rule);
    padding: 10px 0;
    font-weight: 550;
  }
  button:hover,
  a {
    color: var(--blue);
  }
  article {
    padding: 10px 0;
    border-top: 1px solid var(--rule);
  }
  @container (max-width:510px) {
    .compare:not(.expanded) {
      right: 12px;
      top: 12px;
    }
    .compare:not(.expanded) label span {
      display: none;
    }
    section {
      padding: 12px;
    }
    section button {
      flex-wrap: wrap;
    }
  }
</style>
