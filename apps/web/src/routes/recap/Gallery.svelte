<script lang="ts">
  import { tick } from 'svelte'
  import { base } from '$app/paths'
  import type { Reel } from './reel.svelte'
  import Glyph from './Glyph.svelte'
  let { book }: { book: Reel } = $props()
  const fr = $derived(book.fr)
  let row = $state<HTMLDivElement>(),
    left = $state(0),
    width = $state(0),
    length = $state(0)
  const heading = $derived(
    book.label ??
      (book.since > 339
        ? (fr ? 'Depuis le chapitre ' : 'Since chapter ') + book.since
        : fr
          ? 'Moments clés'
          : 'Key moments'),
  )
  function move(direction: number) {
    row?.scrollBy({
      left: direction * width * 0.8,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  $effect(() => {
    const id = book.screen?.id
    const items = book.stills
    void tick().then(() => {
      if (!row) return
      length = row.scrollWidth
      const frame = row.children[items.findIndex((s) => s.id === id)] as HTMLElement | undefined
      if (!frame) {
        row.scrollLeft = 0
        return
      }
      const x = frame.offsetLeft
      if (x < row.scrollLeft || x + frame.offsetWidth > row.scrollLeft + row.clientWidth)
        row.scrollLeft = Math.max(0, x - row.clientWidth / 2 + frame.offsetWidth / 2)
    })
  })
</script>

{#if book.items.length}
  <section class="gallery">
    <div class="row-title">
      <h2>{heading}</h2>
      {#if book.mode !== 'archive'}<button class="more" onclick={() => book.format('archive')}
          >{fr ? 'Tout voir' : 'View all'}<Glyph name="right" size={15} /></button
        >
      {:else}<button class="more" onclick={() => book.format('quick')}
          >{fr ? 'L’essentiel' : 'Highlights'} <Glyph name="right" size={15} /></button
        >{/if}
      <div class="arrows">
        <button
          aria-label={fr ? 'Défiler vers la gauche' : 'Scroll left'}
          disabled={left <= 2}
          onclick={() => move(-1)}><Glyph name="left" /></button
        >
        <button
          aria-label={fr ? 'Défiler vers la droite' : 'Scroll right'}
          disabled={left + width >= length - 3}
          onclick={() => move(1)}><Glyph name="right" /></button
        >
      </div>
    </div>
    <div
      class="stills"
      bind:this={row}
      bind:clientWidth={width}
      onscroll={(e) => (left = e.currentTarget.scrollLeft)}
    >
      {#each book.stills as item (item.id)}
        <button
          class="frame"
          aria-current={book.screen?.id === item.id ? 'step' : undefined}
          onclick={() => book.jump(item)}
        >
          <span class="poster"
            ><img alt="" src={base + item.still} loading="lazy" /><span>Ch. {item.issue}</span>
            {#if book.screen?.id === item.id}<i
                style:width={Math.max(3, (100 * book.elapsed) / book.interval) + '%'}
              ></i>{/if}
          </span>
          <strong>{item.label}</strong>
        </button>
      {/each}
    </div>
  </section>
{/if}
