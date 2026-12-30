<script lang="ts">
  import { tick } from 'svelte'
  import type { Inquiry } from './inquiry.svelte'
  import { shortName } from './types'
  import Face from './Face.svelte'
  import Icon from '../desk/Icon.svelte'
  let { book, choose }: { book: Inquiry; choose: (id: string) => void } = $props()
  let reel: HTMLDivElement
  let left = $state(false),
    right = $state(false),
    width = $state(0)
  const cast = $derived(book.available)
  const slots = $derived(Math.min(16, Math.max(1, Math.floor(width / (width < 700 ? 79 : 99)))))
  function check() {
    left = reel.scrollLeft > 1
    right = reel.scrollLeft + reel.clientWidth < reel.scrollWidth - 1
  }
  function scroll(side: number) {
    reel.scrollBy({
      left: side * reel.clientWidth * 0.76,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  $effect(() => {
    const id = book.person?.id
    if (!width || !id || !cast.length) return
    void tick().then(() => {
      if (!reel) return
      const active = reel.querySelector<HTMLElement>('[aria-pressed=true]')
      if (active) {
        const from = active.offsetLeft - reel.scrollLeft
        if (from < 0 || from + active.offsetWidth > width)
          reel.scrollLeft = active.offsetLeft - (width - active.offsetWidth) / 2
      }
      check()
    })
  })
</script>

<div class="kw-rail">
  <button
    class="kw-skip"
    disabled={!left}
    aria-label={book.fr ? 'Personnages précédents' : 'Previous characters'}
    onclick={() => scroll(-1)}><Icon name="back" size={22} /></button
  >
  <div
    class="kw-cast"
    style:--slots={slots}
    bind:this={reel}
    bind:clientWidth={width}
    onscroll={check}
  >
    {#each cast as w (w.id)}
      <button aria-pressed={book.person?.id === w.id} title={w.name} onclick={() => choose(w.id)}>
        <Face person={w} /><span>{shortName(w, book.fr)}</span>
      </button>
    {/each}
  </div>
  <button
    class="kw-skip"
    disabled={!right}
    aria-label={book.fr ? 'Personnages suivants' : 'Next characters'}
    onclick={() => scroll(1)}><Icon name="right" size={22} /></button
  >
</div>
