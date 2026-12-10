<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { Book } from './cards/book'
  import Cartography from './Cartography.svelte'

  let {
    exploring,
    book,
    openBook,
    children,
  }: {
    exploring: boolean
    book: Book
    openBook: () => void
    children?: Snippet
  } = $props()
</script>

<header class="topbar">
  <div class="topbar-inner">
    <div class="wordmark">
      <span class="brand-mark" aria-hidden="true">✦</span> Explore Greed Island
    </div>
    <div class="topbar-actions">
      <Cartography />
      {#if exploring}
        <button class="restart" type="button" onclick={openBook}>
          Book · Classeur{book.pending.length ? ` (${book.pending.length} à ranger)` : ''}
        </button>
      {/if}
      {@render children?.()}
    </div>
  </div>
</header>
