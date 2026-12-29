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

  const views = [
    ['plan', 'plan', 'Plan', 'Plan'],
    ['succession', 'portraits', 'Succession', 'Succession'],
    ['queens', 'tree', 'Par reine', 'By queen'],
    ['ties', 'seal', 'Liens politiques', 'Political ties'],
  ] as const
  function destination(key: View) {
    return $link(
      warPages.council.path + '?chapter=' + chapter + (key === 'plan' ? '' : '&group=' + key),
    )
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
  <nav class="council-views" aria-label={fr ? 'Présentation du conseil' : 'Council views'}>
    {#each views as [key, icon, french, english] (key)}
      {#if hasRooms || key !== 'plan'}
        {@const label = fr ? french : english}
        <a
          href={destination(key)}
          aria-current={view === key ? 'page' : undefined}
          aria-label={label}
          data-sveltekit-noscroll
          onclick={() => (query = '')}
        >
          <Emblem name={icon} size={20} />
          {#if key === 'ties'}<span class="short">{fr ? 'Politique' : 'Ties'}</span><span
              class="long">{label}</span
            >{:else}<span>{label}</span>{/if}
        </a>
      {/if}
    {/each}
  </nav>
  <form method="GET" action={$link(warPages.council.path)}>
    {#if view !== 'plan'}<input type="hidden" name="group" value={view} />{/if}
    <label class="chapter-picker">
      <Emblem name="book" size={23} />
      <span>{fr ? 'Chapitre' : 'Chapter'}</span>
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
