<script lang="ts">
  import { tick, onMount, untrack } from 'svelte'
  import { locale, t } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { findEntries, readKeys, storeKeys, type EntryKind, type ShipEntry } from './voyageSearch'
  let {
    entries,
    saved,
    onselect,
    placeholder,
    kinds,
    historyKey,
    onfilter,
    onpreview,
    inArea,
  }: {
    entries: ShipEntry[]
    saved?: string[]
    onselect?: () => void
    placeholder: string
    kinds: EntryKind[]
    historyKey: string
    onpreview?: (list: ShipEntry[], active: string) => void
    inArea?: (entry: ShipEntry) => boolean
    onfilter?: (value: string) => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let labels = $derived(
    fr
      ? {
          place: 'Lieux',
          character: 'Personnages',
          object: 'Objets',
          ability: 'Nen',
          event: 'Événements',
        }
      : {
          place: 'Places',
          character: 'Characters',
          object: 'Objects',
          ability: 'Nen',
          event: 'Events',
        },
  )
  export function focus() {
    input.focus()
    open = true
  }
  let root: HTMLDivElement
  let input: HTMLInputElement
  let open = $state(false)
  let query = $state('')
  let selected = $state(0)
  let kind = $state<EntryKind>()
  let recent = $state<string[]>([])
  let onlySaved = $state(false)
  onMount(() => {
    recent = readKeys(historyKey)
  })
  let nearby = $state(false)
  let history = $derived(!nearby && !query.trim() && !kind && !onlySaved)
  let matches = $derived.by(() => {
    if (!open) return []
    if (history) {
      const byId = new Map(entries.map((entry) => [entry.key, entry]))
      return recent.flatMap((key) => byId.get(key) ?? [])
    }
    const source = onlySaved ? entries.filter((entry) => saved?.includes(entry.key)) : entries
    return findEntries(nearby && inArea ? source.filter(inArea) : source, query, kind)
  })
  let limit = $state(30)
  let results = $derived(matches.slice(0, limit))

  $effect(() => {
    const list = history ? [] : results
    const key = list[selected]?.key ?? ''
    untrack(() => onpreview?.(list, key))
  })
  function reset() {
    selected = 0
    limit = 30
    open = true
    root.querySelector('.results')?.scrollTo(0, 0)
  }
  function close() {
    open = false
    kind = undefined
    onlySaved = false
    nearby = false
    query = ''
    selected = 0
  }
  function remember(keys: string[]) {
    recent = keys
    storeKeys(historyKey, keys)
  }
  function choose(entry: ShipEntry) {
    remember([entry.key, ...recent.filter((key) => key !== entry.key)].slice(0, 8))
    close()
    input.blur()
    onselect?.()
    entry.open()
  }
  function applyFilter() {
    const value = query.trim()
    close()
    input.blur()
    onfilter?.(value)
  }
  function outside(event: Event) {
    if (open && !root.contains(event.target as Node)) close()
  }
  function filter(next?: EntryKind) {
    onlySaved = !next && !onlySaved
    kind = next === kind ? undefined : next
    reset()
    input.focus()
  }
  function submit(event: KeyboardEvent) {
    if (onfilter && !results.length && query.trim() && !kind) {
      event.preventDefault()
      applyFilter()
    } else if (results[selected]) {
      event.preventDefault()
      choose(results[selected])
    }
  }
  async function navigate(event: KeyboardEvent) {
    if (event.key === 'Enter') return submit(event)
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault()
      if (!open) return reset()
      if (!results.length) return
      selected = (selected + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
      await tick()
      root.querySelector('#ship-result-' + selected)?.scrollIntoView({ block: 'nearest' })
    }
  }
  function escape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open) return
    event.stopPropagation()
    input.focus()
    close()
  }
</script>

<svelte:window onpointerdown={outside} onfocusin={outside} />
<svelte:document onkeydown={escape} />
<div class="finder" class:cartographic={!!onpreview} bind:this={root} role="search">
  <div class="field">
    <ShipIcon name="search" />
    <input
      bind:this={input}
      role="combobox"
      aria-label={placeholder}
      {placeholder}
      autocomplete="off"
      aria-autocomplete="list"
      aria-expanded={open}
      aria-controls="ship-results"
      aria-activedescendant={results[selected] ? 'ship-result-' + selected : undefined}
      bind:value={query}
      oninput={reset}
      onfocus={() => (open = true)}
      onclick={() => (open = true)}
      onkeydown={navigate}
    />
    {#if open}
      <button
        aria-label={$t.common.close}
        onclick={() => {
          input.focus()
          close()
        }}><ShipIcon name="close" /></button
      >
    {/if}
  </div>
  {#if open}
    <div class="results">
      <div class="types">
        {#each kinds as type (type)}
          <button aria-pressed={kind === type} onclick={() => filter(type)}>{labels[type]}</button>
        {/each}
        {#if inArea}
          <button
            aria-pressed={nearby}
            onclick={() => {
              nearby = !nearby
              reset()
              input.focus()
            }}>{fr ? 'Sur la carte' : 'On this map'}</button
          >
        {/if}
        {#if saved}<button aria-pressed={onlySaved} onclick={() => filter()}
            ><ShipIcon name="save" />{fr ? 'Enregistrés' : 'Saved'}</button
          >{/if}
      </div>
      {#if onfilter && query.trim() && !kind}
        <button class="more" onclick={applyFilter}
          ><ShipIcon name="search" />{fr ? 'Filtrer les scènes' : 'Filter scenes'} · {query.trim()}</button
        >
      {/if}
      {#if history && results.length}
        <div class="recent">
          {fr ? 'Recherches récentes' : 'Recent searches'}
          <button onclick={() => remember([])}>{fr ? 'Effacer' : 'Clear'}</button>
        </div>
      {/if}
      <div id="ship-results" role="listbox" aria-label={placeholder}>
        {#each results as entry, index (entry.key)}
          <button
            id={'ship-result-' + index}
            role="option"
            aria-selected={selected === index}
            tabindex="-1"
            onpointermove={() => (selected = index)}
            onclick={() => choose(entry)}
          >
            <ShipIcon name={entry.kind === 'ability' ? 'layers' : entry.kind} />
            <span>{entry.label}<small>{labels[entry.kind]} · {entry.detail}</small></span>
            <ShipIcon name="arrow" />
          </button>
        {/each}
      </div>
      {#if !results.length}
        <p role="status">
          {history
            ? fr
              ? 'Saisissez un nom ou un numéro de chambre, ou choisissez une catégorie.'
              : 'Enter a name or room number, or choose a category.'
            : fr
              ? 'Aucun résultat pour cette sélection.'
              : 'No results for this selection.'}
        </p>
      {:else if matches.length > limit}
        <button class="more" onclick={() => (limit += 30)}
          >{fr ? 'Afficher plus' : 'Show more'}</button
        >
      {/if}
    </div>
  {/if}
</div>

<style>
  .finder {
    position: relative;
    min-width: 0;
    width: min(24rem, 100%);
    z-index: 65;
  }
  .field,
  .results {
    background: var(--surface-panel);
    border: 1px solid var(--line-strong);
    box-shadow: 0 4px 12px #0002;
  }
  .field {
    display: flex;
    align-items: center;
    padding-inline: 1rem 0.25rem;
    gap: 0.7rem;
    border-radius: 0.7rem;
    color: var(--accent-gold-bright);
  }
  .field:focus-within {
    border-color: var(--accent-gold);
  }
  input {
    min-width: 0;
    flex: 1;
    padding: 0;
    height: 46px;
    color: var(--text-primary);
    font: inherit;
    font-size: 0.88rem;
    background: none;
    border: 0;
    outline: none;
  }
  input::placeholder {
    color: var(--text-secondary);
  }
  .results {
    position: absolute;
    inset: calc(100% + 0.5rem) auto auto 0;
    width: min(27rem, calc(100vw - 2rem));
    overflow-wrap: anywhere;
    max-height: min(65dvh, 35rem);
    border-radius: 1rem;
    overflow: auto;
    overscroll-behavior: contain;
  }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    min-width: 44px;
    color: var(--text-secondary);
    cursor: pointer;
    border: none;
    background: none;
    gap: 0.45rem;
    font-size: 0.8rem;
  }
  button:hover,
  button[aria-pressed='true'],
  button[aria-selected='true'] {
    color: var(--accent-gold-bright);
    background: #d7b45b14;
  }
  .field button {
    border-radius: 50%;
  }
  .types,
  .recent {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
    padding: 0.8rem;
    border-bottom: 1px solid var(--line);
  }
  .types button {
    font-size: 0.73rem;
    border: 1px solid var(--line);
    border-radius: 0.7rem;
    padding: 0.35rem 0.65rem;
    min-height: 34px;
  }
  .types button[aria-pressed='true'] {
    border-color: var(--accent-gold);
  }
  .types :global(svg) {
    width: 14px;
    height: 14px;
  }
  .recent {
    justify-content: space-between;
    font-size: 0.78rem;
    padding-block: 0;
  }
  .recent button,
  .more {
    color: var(--accent-gold-bright);
  }
  [role='option'] {
    justify-content: flex-start;
    text-align: start;
    width: 100%;
    padding: 0.75rem 1rem;
    gap: 0.9rem;
    line-height: 1.35;
    color: var(--text-primary);
  }
  [role='option'] span {
    flex: 1;
  }
  [role='option'] :global(svg) {
    color: var(--accent-gold);
    width: 17px;
  }
  [role='option'] :global(svg:last-child) {
    color: var(--text-muted);
  }
  small,
  p {
    display: block;
    color: var(--text-muted);
    font-size: 0.72rem;
    margin-top: 0.25rem;
  }
  p {
    padding: 1rem;
    margin: 0;
    line-height: 1.6;
  }
  .more {
    width: 100%;
  }
  @media (max-width: 700px) {
    .cartographic .results {
      max-height: min(28dvh, 15rem);
      width: 100%;
      border-radius: 0.65rem;
    }
    .cartographic .types {
      flex-wrap: nowrap;
      overflow-x: auto;
      padding: 0.45rem;
    }
    .cartographic .types button {
      flex: none;
      border-radius: 0.45rem;
      padding: 0.35rem 0.55rem;
    }
    .cartographic [role='option'] {
      padding: 0.55rem 0.8rem;
    }
    .finder {
      width: 100%;
    }
    input {
      font-size: 16px;
    }
    input::placeholder {
      font-size: 0.82rem;
    }
  }
</style>
