<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import { words } from './copy'
  import { results, type Faction, type Select } from './model'
  import Icon from './Icon.svelte'
  import Crest from './Crest.svelte'

  let {
    factions,
    current,
    select,
    close,
  }: { factions: Faction[]; current: string; select: Select; close: () => void } = $props()
  const w = $derived(words[$locale])
  let query = $state('')
  const found = $derived(results(factions, query))
  const families = ['phantom-troupe', 'mafia-heilly', 'mafia-char', 'mafia-xiyu']
  const sections = $derived([
    {
      title: w.families,
      items: found.groups
        .filter((f) => families.includes(f.id))
        .sort((a, b) => families.indexOf(a.id) - families.indexOf(b.id)),
    },
    { title: w.court, items: found.groups.filter((f) => f.rank) },
    {
      title: w.institutions,
      items: found.groups.filter((f) => !f.rank && !families.includes(f.id)),
    },
  ])
  function firstMatch() {
    const person = found.people[0]
    const first = found.groups[0]
    if (person && (!first || found.people.length === 1)) select(person.faction.id, person.person.id)
    else if (first) select(first.id)
  }
</script>

<aside class="directory" aria-label={$t.factions.indexLabel}>
  <div class="search">
    <label>
      <Icon name="search" size={17} />
      <input
        type="search"
        aria-label={w.search}
        placeholder={w.search}
        bind:value={query}
        onkeydown={(e) => {
          if (e.key === 'Enter') firstMatch()
        }}
      />
    </label>
    <button class="tool dismiss" aria-label={w.close} onclick={close}><Icon name="close" /></button>
  </div>
  <nav>
    {#each sections as section (section.title)}
      {#if section.items.length}
        <details open>
          <summary
            ><Icon name="down" size={15} />{section.title}<span>{section.items.length}</span
            ></summary
          >
          {#each section.items as f (f.id)}
            <button
              type="button"
              class="entry"
              aria-current={f.id === current ? 'true' : undefined}
              onclick={() => select(f.id)}
            >
              <Crest faction={f} size={32} />
              <strong>{f.name}</strong>
              {#if f.rank}<span class="rank">{f.rank}</span>{/if}
            </button>
          {/each}
        </details>
      {/if}
    {/each}
    {#if found.people.length}
      <h2>{w.subjects}</h2>
      {#each found.people as { person, faction } (faction.id + ':' + person.id)}
        <button class="entry" onclick={() => select(faction.id, person.id)}>
          <Crest {faction} {person} size={32} />
          <strong>{person.name}<small>{faction.name}</small></strong>
        </button>
      {/each}
    {:else if !found.groups.length}
      <p class="muted">{$t.factions.emptyIndex}</p>
    {/if}
  </nav>
</aside>

<style>
  .directory {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-right: 1px solid var(--rule);
    background: #fcfcfc;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 18px 16px 10px;
  }
  label {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    background: #eff0f2;
    border-radius: 8px;
    height: 38px;
    padding: 0 10px;
    color: #58606b;
    min-width: 0;
  }
  label:focus-within {
    box-shadow: 0 0 0 2px var(--blue);
    background: white;
  }
  input {
    min-width: 0;
    width: 100%;
    outline: none !important;
    background: none;
    color: var(--text);
    font-size: 13px;
    border: 0;
  }
  input::placeholder {
    color: #626b76;
  }
  nav {
    padding: 0 10px 24px;
    overflow: auto;
    scrollbar-width: thin;
    overscroll-behavior: contain;
  }
  summary,
  h2 {
    display: flex;
    align-items: center;
    gap: 6px;
    list-style: none;
    padding: 12px 11px 9px 5px;
    color: #606a75;
    font: 600 12px/1.35 system-ui;
    cursor: pointer;
    letter-spacing: 0;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary span {
    margin-left: auto;
    font-variant-numeric: tabular-nums;
    font-weight: 450;
  }
  details:not([open]) summary :global(svg) {
    transform: rotate(-90deg);
  }
  details + details {
    margin-top: 7px;
  }
  .entry {
    display: flex;
    align-items: center;
    gap: 11px;
    width: 100%;
    border-radius: 8px;
    min-height: 46px;
    padding: 6px 10px;
    text-align: left;
  }
  .entry:hover {
    background: #f0f1f3;
  }
  .entry[aria-current] {
    background: #e2ebfc;
    color: #164aa7;
  }
  strong {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }
  small {
    display: block;
    font-weight: 400;
    color: #626970;
  }
  .entry[aria-current] strong {
    font-weight: 650;
  }
  .rank {
    margin-left: auto;
    color: #747d89;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  p {
    padding: 18px 8px;
  }
  @media (min-width: 1051px) {
    .directory .dismiss {
      display: none;
    }
  }
  @media (max-width: 1050px) {
    .directory {
      position: absolute;
      inset: 0 auto 0 0;
      width: min(330px, 90%);
      z-index: 6;
      box-shadow: 5px 0 18px #1318251c;
    }
  }
</style>
