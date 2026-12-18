<script lang="ts">
  import type { SearchResult } from '$lib/search/types'
  import { recent, withRecent, remember } from '$lib/search/recent'
  import { liveView, homeOrigin, currentNavigation } from '$lib/search/currentView'
  import { suggestionHref } from '$lib/search/choice'
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import { goto } from '$app/navigation'
  import { onDestroy, tick } from 'svelte'
  import { link, locale, t } from '$lib/i18n'
  import { page } from '$app/stores'
  import { SiteSearchState } from '$lib/search/SiteSearchState.svelte'
  import SiteSearchResults from './SiteSearchResults.svelte'
  import { searchResultId, searchResultsId } from '$lib/search/resultFocus'
  import { PUBLIC_FEATURES } from '$lib/config/features'

  let { onClose }: { onClose: (restoreFocus?: boolean) => void } = $props()
  let query = $state('')
  const nav = $derived(currentNavigation($page.url, $liveView, $homeOrigin))
  const search = new SiteSearchState(true, () => nav)
  const cap = $derived($page.data.spoilerFilter?.limit ?? null)
  const response = $derived(
    withRecent(
      search.responseFor(query, $locale, cap),
      $page.url.searchParams.get('neutral') === '1' ? [] : $recent,
    ),
  )
  const activeResult = $derived(response?.results[search.cursor])
  const activeResultId = $derived(activeResult ? searchResultId(search.cursor) : undefined)

  $effect(() => {
    const scope = search.scopeFor($locale, cap)
    if (search.scope && search.scope !== scope) search.clear()
  })

  onDestroy(() => search.clear())

  const submitSearch = () => {
    if (!search.pending) void search.run(query, $locale, cap)
  }

  let destinations = $derived([
    {
      href: '/ship',
      label: $t.palette.destinations.ship,
      group: $t.palette.groups.primary,
      code: 'E',
    },
    {
      href: '/timeline',
      label: $t.palette.destinations.timeline,
      group: $t.palette.groups.primary,
      code: 'T',
    },
    {
      href: '/characters',
      label: $t.palette.destinations.characters,
      group: $t.palette.groups.primary,
      code: 'C',
    },
    ...(PUBLIC_FEATURES.perspectives
      ? [
          {
            href: '/perspectives',
            label: $t.palette.destinations.perspectives,
            group: $t.palette.groups.primary,
            code: 'K',
          },
        ]
      : []),
    {
      href: '/abilities',
      label: $t.palette.destinations.abilities,
      group: $t.palette.groups.dossier,
      code: 'A',
    },
    ...(PUBLIC_FEATURES.compare
      ? [
          {
            href: '/compare',
            label: $t.palette.destinations.compare,
            group: $t.palette.groups.dossier,
            code: 'P',
          },
        ]
      : []),
    {
      href: '/relationships',
      label: $t.palette.destinations.relationships,
      group: $t.palette.groups.dossier,
      code: 'F',
    },
    {
      href: '/simulations',
      label: $t.palette.destinations.simulations,
      group: $t.palette.groups.dossier,
      code: 'S',
    },
  ])

  let results = $derived(
    destinations.filter((item) =>
      `${item.label} ${item.group}`.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  )

  function navigate(href: string) {
    onClose(false)
    void goto($link(href))
  }

  function pick(item: SearchResult) {
    const href = suggestionHref(query, response, item)
    remember(item.id)
    navigate(href)
  }

  function activateInput() {
    if (!query.trim() && results[0]) return navigate(results[0].href)
    if (activeResult) pick(activeResult)
    else submitSearch()
  }

  function handleInputKeydown(event: KeyboardEvent) {
    if (event.isComposing) return
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && response?.results.length) {
      event.preventDefault()
      search.move(event.key === 'ArrowDown' ? 1 : -1, response.results.length)
      const id = searchResultId(search.cursor)
      void tick().then(() => document.getElementById(id)?.scrollIntoView({ block: 'nearest' }))
    }
    if (event.key !== 'Enter') return
    event.preventDefault()
    activateInput()
  }
</script>

<div class="command-dialog">
  <div class="command-search">
    <span aria-hidden="true">⌕</span>
    <label class="sr-only" for="command-query">{$t.palette.searchLabel}</label>
    <input
      id="command-query"
      data-navigation-initial-focus
      role="combobox"
      aria-expanded={Boolean(response?.results.length)}
      aria-controls={response?.results.length ? searchResultsId : undefined}
      aria-activedescendant={activeResultId}
      bind:value={query}
      onkeydown={handleInputKeydown}
      oninput={() => search.clear()}
      maxlength={160}
      placeholder={$t.palette.placeholder}
      autocomplete="off"
    />
    <button
      type="button"
      class="command-close"
      aria-label={$t.common.close}
      onclick={() => onClose()}
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>

  <div class="command-results">
    {#if query.trim()}
      <SiteSearchResults
        {response}
        pending={search.pending}
        error={search.error}
        cursor={search.cursor}
        onSearch={submitSearch}
        onPick={pick}
      />
    {/if}
    {#if results.length}
      {#each results as item, index (item.href)}
        <button type="button" class:featured={index === 0} onclick={() => navigate(item.href)}>
          <span class="command-code">{item.code}</span>
          <span><strong>{item.label}</strong><small>{item.group}</small></span>
          <i aria-hidden="true"><MangaIcon name="arrowUpRight" /></i>
        </button>
      {/each}
    {/if}
  </div>

  <footer>
    <span>{$t.palette.enterHint}</span><span>{$t.palette.shortcutHint}</span>
  </footer>
</div>

<style>
  .command-dialog {
    width: min(42rem, 100%);
    overflow: hidden;
    border: 1px solid var(--line-strong);
    border-radius: 0.9rem;
    background: rgba(11, 17, 21, 0.98);
    box-shadow:
      0 40px 120px rgba(0, 0, 0, 0.65),
      0 0 60px rgba(200, 169, 86, 0.08);
    animation: enter 0.35s var(--ease-expo);
  }
  .command-search {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 0.8rem;
    padding: 1.1rem 1.2rem;
    border-bottom: 1px solid var(--line-default);
  }
  .command-search > span {
    color: var(--accent-gold);
    font-size: 1.35rem;
  }
  input {
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--text-primary);
    font: 500 1.05rem/1.3 var(--font-sans);
  }
  input::placeholder {
    color: var(--text-faint);
  }
  input:focus-visible {
    outline: 2px solid var(--accent-gold);
    outline-offset: 3px;
  }
  .command-close {
    display: grid;
    min-width: 44px;
    min-height: 44px;
    place-items: center;
    border: 0;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
    font-size: 1.5rem;
  }
  .command-results {
    max-height: min(28rem, 58dvh);
    overflow-y: auto;
    padding: 0.5rem;
  }
  .command-results button {
    display: grid;
    width: 100%;
    grid-template-columns: 2rem 1fr auto;
    align-items: center;
    gap: 0.8rem;
    padding: 0.8rem;
    border: 0;
    border-radius: 0.5rem;
    background: transparent;
    color: var(--text-secondary);
    text-align: left;
    cursor: pointer;
  }
  .command-results button:hover,
  .command-results button.featured {
    background: rgba(200, 169, 86, 0.08);
    color: var(--text-primary);
  }
  .command-code {
    display: grid;
    width: 1.8rem;
    height: 1.8rem;
    place-items: center;
    border: 1px solid var(--line-default);
    border-radius: 50%;
    color: var(--accent-gold);
    font: 0.58rem/1 var(--font-mono);
  }
  button > span:nth-child(2) {
    display: grid;
    gap: 0.15rem;
  }
  strong {
    font: 500 0.95rem/1.2 var(--font-display);
    letter-spacing: 0.01em;
  }
  small {
    color: var(--text-faint);
    font: 0.52rem/1.2 var(--font-mono);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  i {
    color: var(--accent-gold);
    font-style: normal;
  }
  footer {
    display: flex;
    justify-content: space-between;
    padding: 0.65rem 1rem;
    border-top: 1px solid var(--line-subtle);
    color: var(--text-faint);
    font: 0.5rem/1 var(--font-mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  @keyframes enter {
    from {
      opacity: 0;
      transform: translateY(-1rem) scale(0.98);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .command-dialog {
      animation: none;
    }
  }
</style>
