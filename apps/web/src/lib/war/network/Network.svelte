<script lang="ts">
  import { onMount, untrack, type Snippet } from 'svelte'
  import { page } from '$app/state'
  import { goto } from '$app/navigation'
  import { link } from '$lib/i18n'
  import Icon from '../desk/Icon.svelte'
  import { Atlas } from './atlas.svelte'
  import { kinds, typeNames, type Graph, type Range } from './model'
  import Search from './Search.svelte'
  import Chart from './Chart.svelte'
  import Compare from './Compare.svelte'
  import Ledger from './Ledger.svelte'
  import Ruler from './Ruler.svelte'
  import Views from './Views.svelte'
  import { timeline, ship } from './places'
  import './network.css'
  let {
    graph,
    range,
    fr,
    children,
  }: { graph: Graph; range: Range; fr: boolean; children: Snippet } = $props()
  const atlas = untrack(() => new Atlas(graph, range, page.url))
  let menu: HTMLDetailsElement
  let saved: HTMLDivElement
  let filterBar: HTMLDivElement
  let filtersShown = $state(false)
  const screen = $derived(fr ? 'Plein écran' : 'Full screen')
  function change(n: number) {
    if (n === range.chapter) return
    void goto($link('/war/alliances') + atlas.query(n), { noScroll: true, keepFocus: true })
  }
  function escape(e: KeyboardEvent) {
    if (e.key !== 'Escape') return
    if (filtersShown) filtersShown = false
    else if (menu.open) menu.open = false
    else if (atlas.saved) atlas.saved = false
    else if (atlas.selected) atlas.selected = undefined
    else if (atlas.mode !== 'map') atlas.open('map')
    else if (atlas.indexOpen) atlas.indexOpen = false
    else atlas.full = false
  }
  function outside(e: Event) {
    if (!menu.contains(e.target as Node)) menu.open = false
    if (!saved.contains(e.target as Node)) atlas.saved = false
    if (!filterBar.contains(e.target as Node)) filtersShown = false
  }
  onMount(() => {
    atlas.ready = true
  })
</script>

<svelte:window onkeydown={escape} onclick={outside} />
<div class="network-page" data-hatsu-pass data-ready={atlas.ready} class:full={atlas.full}>
  <header class="net-tools">
    <Search {atlas} {fr} />
    <div class="net-tabs">
      <button aria-pressed={atlas.mode === 'map'} onclick={() => atlas.open('map')}
        ><Icon name="people" />{fr ? 'Réseau' : 'Network'}</button
      >
      <button aria-pressed={atlas.mode === 'path'} onclick={() => atlas.open('path')}
        ><Icon name="connect" />{fr ? 'Chemin' : 'Path'}</button
      >
      <button aria-pressed={atlas.mode === 'compare'} onclick={() => atlas.open('compare')}
        ><Icon name="compare" />{fr ? 'Comparer' : 'Compare'}</button
      >
      <div bind:this={saved} class="net-save">
        <button aria-expanded={atlas.saved} onclick={() => (atlas.saved = !atlas.saved)}
          ><Icon name="folder" />{fr ? 'Mes vues' : 'My views'}</button
        >
        {#if atlas.saved}<Views {atlas} {fr} />{/if}
      </div>
    </div>
    <button
      class="net-full"
      aria-label={screen}
      title={screen}
      aria-pressed={atlas.full}
      onclick={() => (atlas.full = !atlas.full)}
      ><Icon name={atlas.full ? 'collapse' : 'expand'} size={17} /></button
    >
  </header>
  <div class="net-nav">
    <details bind:this={menu}>
      <summary>Relations <Icon name="down" size={15} /></summary>{@render children()}
    </details>
    {#if atlas.actor && atlas.mode === 'map'}
      <span class="net-slash">/</span>
      <button
        class="net-index-open"
        aria-expanded={atlas.indexOpen && !atlas.selected}
        onclick={() => atlas.showIndex()}
      >
        <span>{atlas.actor.short}</span>
        <small
          >{atlas.direct.length}
          {fr
            ? atlas.direct.length === 1
              ? 'lien'
              : 'liens'
            : atlas.direct.length === 1
              ? 'tie'
              : 'ties'}</small
        ><Icon name="down" size={14} />
      </button>
    {/if}
    <div class="net-filterbar" bind:this={filterBar}>
      <button
        class="net-filter"
        aria-expanded={filtersShown}
        onclick={() => (filtersShown = !filtersShown)}
      >
        {fr ? 'Filtres' : 'Filters'}{#if atlas.types.length < kinds.length}
          ({atlas.types.length}){/if}<Icon name="down" size={14} />
      </button>
      <div class="net-legend" class:visible={filtersShown}>
        {#each kinds as kind (kind)}
          <button
            aria-pressed={atlas.types.includes(kind)}
            style:--tone={'var(--' + kind + ')'}
            onclick={() => atlas.toggle(kind)}><i></i>{typeNames[kind][fr ? 1 : 0]}</button
          >
        {/each}
      </div>
    </div>
    {#if atlas.current}
      <a href={$link(timeline(atlas.current))}
        >{fr ? 'Chronologie' : 'Timeline'} <Icon name="out" size={14} /></a
      >
      {#if atlas.current.chapter >= 358}<a href={$link(ship(atlas.current))}
          >{fr ? 'Ouvrir sur la carte' : 'Open on map'} <Icon name="arrow" size={15} /></a
        >{/if}
    {/if}
  </div>
  <div
    class="net-work"
    class:comparing={atlas.mode === 'compare'}
    class:detail={!!atlas.selected || atlas.mode !== 'map' || atlas.indexOpen}
  >
    {#if atlas.mode !== 'map' || atlas.selected || atlas.indexOpen}
      <Ledger {atlas} {fr} {change} />
    {/if}
    {#if atlas.mode === 'compare'}<Compare {atlas} {fr} />{:else}<Chart {atlas} {fr} />{/if}
  </div>
  <Ruler {atlas} {fr} {change} />
</div>
