<script lang="ts">
  import { untrack, onMount, type Snippet } from 'svelte'
  import { page } from '$app/state'
  import { goto, replaceState } from '$app/navigation'
  import { link } from '$lib/i18n'
  import { Inquiry } from './inquiry.svelte'
  import { shelves, type Shelf, type View, type Archive, type Range } from './types'
  import Focus from './Focus.svelte'
  import Ask from './Ask.svelte'
  import Clock from './Clock.svelte'
  import Board from './Board.svelte'
  import Drawer from './Drawer.svelte'
  import Icon from '../desk/Icon.svelte'
  import './base.css'
  import './stage.css'
  import './scene.css'
  import './toolbar.css'
  import './mobile.css'
  let {
    data,
    range,
    fr,
    children,
  }: { data: Archive; range: Range; fr: boolean; children: Snippet } = $props()
  const book = untrack(() => new Inquiry(data, range, page.url))
  let ready = $state(false)
  let nav: HTMLDetailsElement
  let categories: HTMLDetailsElement
  const options = Object.keys(shelves) as Shelf[]
  const tabs = [
    ['pov', 'people', 'Points de vue', 'Viewpoints'],
    ['compare', 'compare', 'Comparer', 'Compare'],
    ['matrix', 'board', 'Matrice', 'Matrix'],
  ] as const
  onMount(() => {
    ready = true
  })
  // Keep the selected people and evidence available after opening a citation
  // and coming back. Scrubbing to a new chapter still goes through the server.
  let previous = untrack(() => book.url(range.chapter))
  $effect(() => {
    const next = book.url(range.chapter)
    if (!ready || next === previous) return
    previous = next
    untrack(() => replaceState($link(next), page.state))
  })
  function change(n: number) {
    const next = Math.max(book.min, Math.min(n, range.max))
    void goto($link(book.url(next)), { keepFocus: true, noScroll: true })
  }
  function choose(id: string) {
    book.choose(id)
  }
  function mode(next: View) {
    book.setMode(next)
  }
  function close(e: MouseEvent) {
    if (!nav.contains(e.target as Node)) nav.open = false
    if (!categories.contains(e.target as Node)) categories.open = false
  }
  function keys(e: KeyboardEvent) {
    if (book.drawer || e.defaultPrevented) return
    if (e.key === 'Escape') {
      if (nav.open || categories.open) {
        nav.open = categories.open = false
        return
      }
      if (book.full) book.full = false
      else mode('pov')
    }
  }
  function shelf(s: Shelf) {
    if (book.unavailable) book.choose('')
    book.shelf = s
    book.query = ''
    book.key = ''
    categories.open = false
  }
</script>

<svelte:window onclick={close} onkeydown={keys} />
<div class="kw" class:full={book.full} data-hatsu-pass data-ready={ready}>
  <header class="kw-tools">
    <Ask {book} {change} />
    <div class="kw-tabs">
      {#each tabs as tab (tab[0])}
        <button aria-pressed={book.mode === tab[0]} onclick={() => mode(tab[0])}
          ><Icon name={tab[1]} />{tab[fr ? 2 : 3]}</button
        >
      {/each}
      <button onclick={() => (book.drawer = 'filters')} class:filtered={book.filters}>
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          aria-hidden="true"
          ><path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h3m4 0h11" /><circle
            cx="9"
            cy="6"
            r="2"
          /><circle cx="15" cy="12" r="2" /><circle cx="8" cy="18" r="2" /></svg
        >
        {fr ? 'Filtres' : 'Filters'}{#if book.filters}
          ({book.filters}){/if}
      </button>
    </div>
    <button
      class="kw-expand"
      aria-label={fr ? 'Plein écran' : 'Full screen'}
      aria-pressed={book.full}
      onclick={() => (book.full = !book.full)}
      ><Icon name={book.full ? 'collapse' : 'expand'} /></button
    >
  </header>
  <section
    class="kw-view"
    class:tabular={book.mode !== 'pov'}
    aria-label={fr ? 'Qui sait quoi ?' : 'Who knows what?'}
  >
    <div class="kw-nav">
      <details bind:this={nav}>
        <summary>{fr ? 'Qui sait quoi ?' : 'Who knows what?'}<Icon name="down" size={15} /></summary
        >
        {@render children()}
      </details>
      <span>/</span>
      <details bind:this={categories}>
        <summary>{shelves[book.shelf][book.lang]}<Icon name="down" size={15} /></summary>
        <div>
          {#each options as s (s)}<button aria-pressed={book.shelf === s} onclick={() => shelf(s)}
              >{shelves[s][book.lang]}</button
            >{/each}
        </div>
      </details>
      {#if book.query}<button
          class="kw-clear"
          aria-label={(fr ? 'Effacer la recherche ' : 'Clear search ') + book.query}
          onclick={() => (book.query = '')}
          ><span>{book.query}</span><Icon name="close" size={14} /></button
        >{/if}
      <button
        class="kw-index"
        onclick={() => (book.drawer = 'subjects')}
        aria-label={fr ? 'Index des faits' : 'Fact index'}
        ><Icon name="notes" /><span>{fr ? 'Index des faits' : 'Fact index'}</span></button
      >
    </div>
    {#if book.mode === 'pov'}<Focus {book} {choose} />{:else}<Board {book} />{/if}
  </section>
  <Clock {book} {change} />
  {#if book.drawer}<Drawer {book} {change} />{/if}
</div>
