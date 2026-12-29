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
  }: { fr: boolean; chapter: number; max: number; since: number; view: View } = $props()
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
</script>

<svelte:window onclick={dismiss} onfocusin={dismiss} onkeydown={escapeMenu} />
{#snippet navigation()}
  <nav aria-label={fr ? 'Guerre de succession' : 'Succession War'}>
    {#each links as item (item.href)}
      <a href={item.href}>{item.title}</a>
    {/each}
  </nav>
{/snippet}
<header>
  <div class="council-strip">
    <a class="wordmark" href={$link(warPages.council.path + '?chapter=' + chapter)}>
      <Emblem name="crown" size={29} />{fr ? 'Conseil royal' : 'Royal council'}
    </a>
    <div class="wide-nav">{@render navigation()}</div>
    <details bind:this={menu}>
      <summary>{fr ? 'Autres vues' : 'More views'} <Emblem name="down" size={17} /></summary>
      {@render navigation()}
    </details>
  </div>
  <div class="council-title">
    <h1>{warPages.council.title[fr ? 'fr' : 'en']}</h1>
    <form method="GET" action={$link(warPages.council.path)}>
      {#if view !== 'succession'}<input type="hidden" name="group" value={view} />{/if}
      <label class="chapter-picker">
        <Emblem name="book" size={23} />
        {fr ? 'Chapitre' : 'Chapter'}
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
  </div>
</header>
