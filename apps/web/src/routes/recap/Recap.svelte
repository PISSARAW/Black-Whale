<script lang="ts">
  import { untrack, onMount } from 'svelte'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import type { PageData } from './$types'
  import { Reel } from './reel.svelte'
  import { play } from './playback'
  import Controls from './Controls.svelte'
  import Screening from './Screening.svelte'
  import Gallery from './Gallery.svelte'
  import Article from './Article.svelte'
  import Index from './Index.svelte'
  import './recap.css'
  import './screening.css'
  import './library.css'
  import './index.css'
  import './mobile.css'
  let { data }: { data: PageData } = $props()
  const book = untrack(() => new Reel(data))
  const screen = new Fullscreen()
  const full = () => void screen.toggle()
  function skip(e: KeyboardEvent) {
    if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || book.panel) return true
    return !!(e.target as HTMLElement)?.closest('select,input,textarea,video')
  }
  function keys(e: KeyboardEvent) {
    if (skip(e)) return
    if (e.key === 'Escape') {
      if (book.inspect) book.inspect = false
      else if (book.expanded) full()
      else book.playing = false
      return
    }
    if (!book.expanded && window.scrollY > window.innerHeight * 0.55) return
    transport(e)
  }
  function transport(e: KeyboardEvent) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      book.step(e.key === 'ArrowRight' ? 1 : -1)
    }
    if (e.key === ' ' && !(e.target as HTMLElement)?.closest('button,a')) {
      e.preventDefault()
      book.toggle()
    }
  }
  onMount(() => {
    book.start()
    return () => screen.leave()
  })
  $effect(() => screen.watch())
  $effect(() => {
    book.expanded = screen.immersive
  })
  $effect(() => {
    book.remember()
  })
  $effect(() => {
    book.preferences()
  })
  $effect(() => {
    if (book.playing) return play(book)
  })
</script>

<svelte:window onkeydown={keys} />
<svelte:document
  onvisibilitychange={() => {
    if (document.hidden) book.playing = false
  }}
/>
<div class="recap" data-ready={book.ready} class:expanded={book.expanded}>
  <div class="theatre">
    <Controls {book} {full} />
    <Screening {book} />
    <Gallery {book} />
  </div>
  {#if !book.expanded}<Article {book} />{/if}
  <Index {book} />
</div>
