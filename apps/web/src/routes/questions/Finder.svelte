<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { goto } from '$app/navigation'
  import { empty, matches, search, type Row, type Filters as Choices } from './model'
  import Icon from './Icon.svelte'
  import Filters from './Filters.svelte'
  import Rows from './Rows.svelte'
  import type { Snippet } from 'svelte'
  let {
    rows,
    children,
    focus = false,
    cap,
    onpick,
  }: {
    onpick?: () => void
    rows: Row[]
    children: Snippet
    focus?: boolean
    cap: number | null
  } = $props()
  const fr = $derived($locale === 'fr')
  let query = $state('')
  let selected = $state<Choices>(empty())
  let filtering = $state(false)
  let more = $state(12)
  let chosen = $state(-1)
  let field: HTMLInputElement
  const active = $derived(Object.values(selected).filter(Boolean))
  const pool = $derived(rows.filter((row) => matches(row, selected)))
  const hits = $derived(search(pool, query))
  const slice = $derived(hits.slice(0, more))
  const open = $derived(!!query.trim() || !!active.length)
  type Hit = { href: string; title: string; kind: string }
  let others = $state<Hit[]>([])
  const kinds = $derived<Record<string, string>>({
    character: fr ? 'Personnage' : 'Character',
    ability: fr ? 'Capacité' : 'Ability',
    event: fr ? 'Événement' : 'Event',
    place: fr ? 'Lieu' : 'Place',
  })
  function reset() {
    query = ''
    selected = empty()
    chosen = -1
    more = 12
    field.focus()
  }
  function apply(next: Choices) {
    filtering = false
    selected = next
    chosen = -1
    more = 12
  }
  async function suggest(text: string, signal: AbortSignal) {
    try {
      const result = await fetch('/search', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: text, locale: $locale, semantic: false }),
        signal,
      })
      if (!result.ok) return
      const response = await result.json()
      if (signal.aborted || (response.spoilerLimit ?? null) !== cap) return
      others = (response.results as Hit[])
        .filter((r) => !!kinds[r.kind] && r.href.startsWith('/') && !r.href.startsWith('//'))
        .slice(0, 3)
    } catch {
      /* Local results still work offline. */
    }
  }
  $effect(() => {
    const text = query.trim()
    others = []
    if (text.length < 2 || active.length) return
    const control = new AbortController()
    const timer = setTimeout(() => void suggest(text, control.signal), 260)
    return () => {
      clearTimeout(timer)
      control.abort()
    }
  })
  function keyboard(e: KeyboardEvent) {
    if (e.key === 'Escape' && open) {
      e.preventDefault()
      reset()
      return
    }
    if (!open || !slice.length) return
    if (e.key === 'Enter') {
      e.preventDefault()
      choose()
      return
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    move(e.key)
  }
  function choose() {
    onpick?.()
    void goto($link(slice[Math.max(chosen, 0)].href))
  }
  function move(key: string) {
    chosen =
      key === 'ArrowDown'
        ? (chosen + 1) % slice.length
        : chosen <= 0
          ? slice.length - 1
          : chosen - 1
    const links = field.closest('.aq-finder')?.querySelectorAll<HTMLAnchorElement>('.aq-rows a')
    links?.[chosen]?.scrollIntoView({ block: 'nearest' })
  }
  function typing() {
    chosen = -1
    more = 12
  }
  function mount(node: HTMLInputElement) {
    if (focus) node.focus({ preventScroll: true })
  }
</script>

<div class="aq-finder">
  <div class="searchline">
    <div class="searchbox">
      <Icon name="search" size={22} />
      <input
        type="search"
        bind:this={field}
        use:mount
        bind:value={query}
        oninput={typing}
        onkeydown={keyboard}
        maxlength="160"
        autocomplete="off"
        aria-label={fr ? 'Rechercher une question' : 'Search questions'}
        placeholder={fr ? 'Personnage, pouvoir, lieu…' : 'A character, ability or location…'}
      />
      {#if query}<button
          class="aq-icon"
          aria-label={fr ? 'Effacer la recherche' : 'Clear search'}
          onclick={() => {
            query = ''
            typing()
            field.focus()
          }}><Icon name="close" /></button
        >{/if}
    </div>
    <button
      class="filterbtn"
      aria-label={fr ? 'Filtres' : 'Filters'}
      aria-expanded={filtering}
      onclick={() => (filtering = true)}
      ><Icon name="filter" size={20} /><span>{fr ? 'Filtres' : 'Filters'}</span
      >{#if active.length}<b>{active.length}</b>{/if}</button
    >
  </div>
  {#if filtering}<Filters {rows} value={selected} {apply} close={() => (filtering = false)} />{/if}
  {#if open}
    <div class="results">
      <div class="aq-heading">
        <h2 aria-live="polite">{hits.length} {hits.length === 1 ? 'question' : 'questions'}</h2>
        <button class="aq-inline" onclick={reset}>{fr ? 'Tout effacer' : 'Clear all'}</button>
      </div>
      {#if active.length}<div class="aq-muted">{active.join(' · ')}</div>{/if}
      {#if others.length}
        <nav aria-label={fr ? 'Autres résultats' : 'Other results'}>
          {#each others as item (item.href)}
            <a href={$link(item.href)} onclick={onpick}
              >{kinds[item.kind]} · {item.title}<Icon name="next" size={14} /></a
            >
          {/each}
        </nav>
      {/if}
      {#if !hits.length}<p>
          {fr
            ? 'Aucune question accessible ne correspond. Essaie un autre mot ou élargis les filtres.'
            : 'No visible questions match. Try another word or broaden the filters.'}
        </p>{/if}
      <Rows items={slice} {onpick} {chosen} context />
      {#if more < hits.length}<button class="aq-action" onclick={() => (more += 12)}
          >{fr ? 'Voir plus' : 'Show more'} · {hits.length - more}</button
        >{/if}
    </div>
  {:else}{@render children()}{/if}
</div>

<style>
  .searchline,
  .searchbox,
  .filterbtn,
  nav,
  nav a {
    display: flex;
    align-items: center;
  }
  .searchline {
    gap: 10px;
    width: min(705px, 100%);
    position: relative;
  }
  .searchbox,
  .filterbtn {
    border-radius: 9px;
    min-height: 56px;
    box-shadow: 0 6px 20px #0002;
  }
  .searchbox {
    flex: 1;
    min-width: 0;
    padding: 0 8px 0 18px;
    gap: 13px;
    background: #f4f3ec;
    color: #16222b;
  }
  .searchbox:focus-within {
    outline: 2px solid var(--aq-gold);
    outline-offset: 3px;
  }
  .searchbox input {
    background: none;
    color: inherit;
    border: 0;
    min-width: 0;
    font: 500 16px var(--font-sans);
    flex: 1;
    outline: none;
    width: 100%;
    height: 50px;
    text-overflow: ellipsis;
  }
  .searchbox input::placeholder {
    color: #53606b;
  }
  .searchbox input::-webkit-search-cancel-button {
    display: none;
  }
  .filterbtn {
    gap: 8px;
    justify-content: center;
    padding: 0 20px;
    background: #121c24ef;
    border: 1px solid #ffffff47;
    font-size: 14px;
  }
  .filterbtn b {
    color: var(--aq-gold);
  }
  .results {
    margin: 24px auto 0;
    max-width: 950px;
  }
  .results :global(.aq-chosen) {
    box-shadow: inset 4px 0 var(--aq-gold);
    padding-left: 12px;
    color: var(--aq-gold);
    background: #ffffff08;
  }
  nav {
    gap: 7px;
    flex-wrap: wrap;
    margin: 15px 0;
  }
  nav a {
    font-size: 13px;
    padding: 9px 10px;
    border: 1px solid var(--aq-line);
    border-radius: 6px;
    gap: 6px;
    min-height: 44px;
  }
  @media (max-width: 660px) {
    .filterbtn span {
      display: none;
    }
    .filterbtn {
      padding-inline: 13px;
      gap: 4px;
    }
    .searchline {
      gap: 7px;
    }
    .searchbox {
      padding-left: 12px;
      gap: 8px;
    }
    .searchbox,
    .filterbtn {
      min-height: 48px;
    }
    .searchbox input {
      height: 46px;
    }
  }
</style>
