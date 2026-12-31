<script lang="ts">
  import { tick } from 'svelte'
  import { locale } from '$lib/i18n'
  import { foldSearch } from '@black-whale/archive/search/text'
  import type { RoutePlace } from '$lib/shipRoutes'
  import { deckName } from '../map/guidance'
  import { findEntries, type ShipEntry } from './voyageSearch'
  import { mapState } from '$lib/state/mapState.svelte'

  let {
    title,
    places,
    value,
    exclude,
    connected,
    choose,
  }: {
    title: string
    places: RoutePlace[]
    value: string
    exclude?: string | string[]
    connected?: Set<string>
    choose: (key: string) => void
  } = $props()
  const id = $props.id()
  let fr = $derived($locale === 'fr')
  let input: HTMLInputElement
  let query = $state('')
  let active = $state(0)
  let open = $state(false)
  const name = (p: RoutePlace) => (fr ? p.nameFr : p.name)
  let selected = $derived(value ? places[Number(value)] : null)
  let choices = $derived.by(() => {
    const entries: ShipEntry[] = []
    for (const [i, p] of places.entries()) {
      const key = String(i)
      if (p.transit || (Array.isArray(exclude) ? exclude.includes(key) : key === exclude)) continue
      const detail = deckName(p.deck, fr)
      const aliases = [p.name, p.nameFr]
      const terms = foldSearch([...aliases, detail, p.space].join(' '))
      entries.push({
        key,
        kind: 'place',
        label: name(p),
        detail,
        aliases,
        terms,
        open: () => choose(key),
      })
    }
    return entries.sort(
      (a, b) =>
        rank(a.key) - rank(b.key) || a.label.localeCompare(b.label, $locale, { numeric: true }),
    )
  })
  function rank(key: string) {
    const place = places[Number(key)]
    const local = place.deck === mapState.selectedTier
    return (
      (connected && !connected.has(key) ? 8 : 0) +
      (local ? 0 : 4) +
      (place.shape?.level === place.deck ? 0 : 2) +
      (place.category === 'corridor' ? 1 : 0)
    )
  }
  let results = $derived(open ? findEntries(choices, query).slice(0, 12) : [])
  function begin() {
    if (open) return
    active = 0
    query = ''
    open = true
    void tick().then(() => input.closest('.endpoint')?.scrollIntoView({ block: 'nearest' }))
  }
  function select(entry: ShipEntry) {
    open = false
    input.blur()
    entry.open()
  }
  async function keydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      open = false
      input.blur()
      return
    }
    if (event.key === 'Enter' && results[active]) {
      event.preventDefault()
      select(results[active])
      return
    }
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return
    event.preventDefault()
    if (!open) return begin()
    if (!results.length) return
    active = (active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
    await tick()
    scrollToOption()
  }
  function scrollToOption() {
    document.getElementById(id + '-' + active)?.scrollIntoView({ block: 'nearest' })
  }
</script>

<div class="endpoint">
  <label for={id}>{title}</label>
  <input
    role="combobox"
    {id}
    bind:this={input}
    autocomplete="off"
    type="text"
    placeholder={fr ? 'Nom, numéro ou pont' : 'Name, number or deck'}
    value={open ? query : selected ? name(selected) : ''}
    aria-expanded={open}
    aria-controls={id + '-list'}
    aria-autocomplete="list"
    aria-activedescendant={results[active] ? id + '-' + active : undefined}
    onfocus={begin}
    onclick={begin}
    onblur={() => (open = false)}
    oninput={(event) => {
      query = event.currentTarget.value
      active = 0
      open = true
    }}
    onkeydown={keydown}
  />
  {#if open}
    <div role="listbox" aria-label={title} id={id + '-list'}>
      {#each results as entry, i (entry.key)}
        <button
          type="button"
          tabindex="-1"
          role="option"
          aria-selected={i === active}
          id={id + '-' + i}
          onpointerdown={(e) => e.preventDefault()}
          onclick={() => select(entry)}
        >
          <span>{entry.label}</span>
          <small
            >{entry.detail}{#if connected && !connected.has(entry.key)}
              · {fr ? 'Liaison inconnue' : 'Unknown connection'}{/if}</small
          >
        </button>
      {/each}
    </div>
    {#if !results.length}<p role="status">
        {fr ? 'Aucun espace trouvé sur ce plan.' : 'No matching place on this plan.'}
      </p>{/if}
  {/if}
</div>

<style>
  .endpoint {
    margin-bottom: 0.65rem;
    min-width: 0;
  }
  input {
    display: block;
    width: 100%;
    min-height: 44px;
    margin-top: 0.25rem;
    color: var(--text-primary);
    background: var(--surface-panel);
    border: 1px solid var(--line-strong);
    border-radius: 0.45rem;
    padding: 0.5rem 0.6rem;
    text-overflow: ellipsis;
    font-size: 0.9rem;
  }
  input:focus {
    outline: 2px solid #6acabb;
    outline-offset: -2px;
  }
  [role='listbox'] {
    max-height: min(28dvh, 15rem);
    overflow: auto;
    scrollbar-width: thin;
    overscroll-behavior: contain;
  }
  button {
    display: grid;
    gap: 0.15rem;
    min-height: 44px;
    padding: 0.5rem 0.65rem;
    width: 100%;
    background: none;
    color: inherit;
    cursor: pointer;
    border: none;
    border-bottom: 1px solid var(--line);
    text-align: left;
  }
  button[aria-selected='true'],
  button:hover {
    background: #28747352;
  }
  small {
    color: var(--text-secondary);
  }
  @media (max-width: 760px) {
    input {
      font-size: 1rem;
    }
  }
</style>
