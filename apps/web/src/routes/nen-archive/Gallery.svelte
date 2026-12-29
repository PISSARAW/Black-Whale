<script lang="ts">
  import { tick } from 'svelte'
  import { locale } from '$lib/i18n'
  import type { NenArchiveEntry, NenArchiveKind } from '$lib/nen/archive'
  import { names, sorts, type Sort } from './catalogue'
  import Icon from './Icon.svelte'

  export let visible: NenArchiveEntry[]
  export let selected: NenArchiveEntry
  export let choose: (entry: NenArchiveEntry) => void
  export let preview: (node: HTMLImageElement, kind: NenArchiveKind) => { destroy: () => void }
  export let sort: Sort
  export let size: number
  let menu = false
  let top: HTMLElement
  let sortButton: HTMLButtonElement
  let start = 0
  $: fr = $locale === 'fr'
  $: start = Math.floor(Math.max(0, visible.indexOf(selected)) / size) * size
  $: group = visible.slice(start, start + size)
  function page(direction: number) {
    start += direction * size
    top.scrollIntoView({ block: 'start' })
  }
  function close(event: PointerEvent) {
    if (event.target instanceof Element && !event.target.closest('.nd-sort-wrap')) menu = false
  }
</script>

<svelte:window
  onpointerdown={close}
  onkeydowncapture={(e) => {
    if (menu && e.key === 'Escape') {
      e.preventDefault()
      menu = false
      sortButton.focus()
    }
  }}
/>
<aside bind:this={top} class="nd-library" aria-label="Collection">
  <div class="nd-lhead">
    <h2 id="nd-cat-title">Collection</h2>
    <span id="nd-count" aria-live="polite">{visible.length}</span>
    <div class="nd-sort-wrap">
      <button
        id="nd-sort"
        bind:this={sortButton}
        aria-label={fr ? 'Trier la collection' : 'Sort collection'}
        aria-expanded={menu}
        onclick={() => (menu = !menu)}><Icon name="sort" /></button
      >
      {#if menu}
        <div id="nd-menu" class="nd-flyout">
          {#each Object.entries(sorts[$locale]) as [id, label] (id)}
            <button
              aria-pressed={id === sort}
              onclick={async () => {
                sort = id as Sort
                menu = false
                sortButton.focus()
                await tick()
                start = 0
              }}
              >{label}{#if id === sort}<Icon name="check" />{/if}</button
            >
          {/each}
        </div>
      {/if}
    </div>
  </div>
  <div id="nd-tiles" class="entry-list">
    {#each group as entry (entry.kind)}
      <button class="nd-tile" aria-pressed={selected.id === entry.id} onclick={() => choose(entry)}>
        <span class="nd-thumb"><img use:preview={entry.kind} alt="" draggable="false" /></span>
        <span class="nd-itemtext"
          ><strong>{entry.name[$locale]}</strong><small
            >{entry.number} · {names[$locale][entry.category]}</small
          ></span
        >
      </button>
    {/each}
  </div>
  {#if visible.length > size}
    <div id="nd-pages">
      <span id="nd-range"
        >{start + 1} – {start + group.length} {fr ? 'sur' : 'of'} {visible.length}</span
      >
      <button
        aria-label={fr ? 'Page précédente' : 'Previous page'}
        disabled={!start}
        onclick={() => page(-1)}><Icon name="left" /></button
      >
      <button
        aria-label={fr ? 'Page suivante' : 'Next page'}
        disabled={start + size >= visible.length}
        onclick={() => page(1)}><Icon name="right" /></button
      >
    </div>
  {/if}
</aside>
