<script lang="ts">
  import { link } from '$lib/i18n'
  import { warPages } from '../pages'
  import { warViews, warTabs } from '../tabs'
  import Emblem from './Emblem.svelte'
  import type { View } from './model'
  let {
    fr,
    chapter,
    max,
    since,
    view,
    hasRooms,
    ready,
    query = $bindable(),
    onsearch,
    href,
    changeView,
  }: {
    fr: boolean
    chapter: number
    max: number
    since: number
    view: View
    hasRooms: boolean
    ready: boolean
    query: string
    onsearch: () => void
    href: string
    changeView: () => void
  } = $props()
  let menu: HTMLDetailsElement
  const minimum = $derived(Math.min(340, chapter))
  const chapters = $derived(Array.from({ length: max - minimum + 1 }, (_, i) => max - i))
  const links = $derived([
    ...warViews
      .filter((tab) => tab !== 'council')
      .map((tab) => ({
        href: $link(warPages[tab].path + '?chapter=' + chapter + '&since=' + since),
        title: warTabs[tab][fr ? 1 : 0],
      })),
    { href: $link('/scenarios?chapter=' + chapter), title: fr ? 'Scénarios' : 'Scenarios' },
  ])
  function dismiss(event: Event) {
    if (menu?.open && !menu.contains(event.target as Node)) menu.open = false
  }
  function escapeMenu(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !menu.open) return
    menu.open = false
    menu.querySelector('summary')?.focus()
  }

  const hint = $derived(
    hasRooms
      ? fr
        ? 'Prince, reine ou chambre'
        : 'Prince, queen or room'
      : fr
        ? 'Nom ou rang'
        : 'Name or rank',
  )
  function searchKey(event: KeyboardEvent) {
    if (event.key === 'Escape') query = ''
    if (event.key === 'Enter' && query.trim()) onsearch()
  }
</script>

<svelte:window onclick={dismiss} onfocusin={dismiss} onkeydown={escapeMenu} />
<header class="mast">
  <h1 class="sr-only">{warPages.council.title[fr ? 'fr' : 'en']}</h1>
  <details bind:this={menu}>
    <summary class="wordmark"
      ><Emblem name="crown" size={29} />{fr ? 'Conseil royal' : 'Royal council'}<Emblem
        name="down"
        size={16}
      /></summary
    >
    <nav aria-label={fr ? 'Guerre de succession' : 'Succession War'}>
      {#each links as item (item.href)}
        <a href={item.href} onclick={() => (menu.open = false)}>{item.title}</a>
      {/each}
    </nav>
  </details>
  <label class="search-field">
    <Emblem name="search" size={23} />
    <input
      type="search"
      maxlength="80"
      disabled={!ready}
      bind:value={query}
      aria-label={hint}
      placeholder={hint}
      onkeydown={searchKey}
    />
  </label>
  {#if hasRooms}
    <a class="view-switch" {href} onclick={changeView}>
      {#if view === 'plan'}<Emblem name="book" size={23} />{fr ? 'Registre' : 'Register'}
      {:else}<Emblem name="plan" size={23} />Plan{/if}
    </a>
  {/if}
  <form method="GET" action={$link(warPages.council.path)}>
    {#if view !== 'plan'}<input type="hidden" name="group" value={view} />{/if}
    <label class="chapter-picker">
      <span>Ch.</span>
      {chapter}
      <Emblem name="down" size={16} />
      <select
        name="chapter"
        aria-label={fr ? 'Dernier chapitre lu' : 'Last chapter read'}
        value={chapter}
        onchange={(e) => e.currentTarget.form?.requestSubmit()}
      >
        {#each chapters as number (number)}<option value={number}>{number}</option>{/each}
      </select>
    </label>
    <noscript><button type="submit">{fr ? 'Afficher' : 'Show'}</button></noscript>
  </form>
</header>
