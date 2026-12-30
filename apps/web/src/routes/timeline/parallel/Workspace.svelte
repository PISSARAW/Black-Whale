<script lang="ts">
  import { untrack, onMount } from 'svelte'
  import type { PageData } from './$types'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import { Desk } from './desk.svelte'
  import Stage from './Stage.svelte'
  import Tracks from './Tracks.svelte'
  import Tools from './Tools.svelte'
  import Panel from './Panel.svelte'
  import Player from './Player.svelte'
  import Index from './Index.svelte'
  import './studio.css'
  import './tracks.css'
  import './panels.css'
  import './small.css'
  let { data }: { data: PageData } = $props()
  const desk = untrack(() => new Desk(data))
  const screen = new Fullscreen()
  const full = () => void screen.toggle()
  function skip(e: KeyboardEvent) {
    return (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      document.querySelector('dialog[open]') ||
      (e.target as HTMLElement)?.closest('select,input,textarea,[contenteditable=true]')
    )
  }
  function keys(e: KeyboardEvent) {
    if (skip(e)) return
    if (e.key === 'Escape') {
      if (desk.inspect) desk.inspect = false
      else if (desk.expanded) full()
      else desk.stop()
      return
    }
    if (window.scrollY > window.innerHeight * 0.55 && !desk.expanded) return
    transport(e)
  }
  function transport(e: KeyboardEvent) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      desk.step(e.key === 'ArrowRight' ? 1 : -1)
    } else if (e.key === ' ' && !(e.target as HTMLElement)?.closest('button,a')) {
      e.preventDefault()
      desk.toggle()
    }
  }
  function restore() {
    const hash = location.hash
    const id = hash.replace('#parallel-event-', '')
    const scene =
      desk.byId.get(id) ?? desk.data.scenes.find((s) => hash === '#parallel-chapter-' + s.issue)
    if (scene) desk.go(scene)
  }
  onMount(() => {
    restore()
    desk.ready = true
    return () => screen.leave()
  })
  $effect(() => screen.watch())
  $effect(() => {
    desk.expanded = screen.immersive
  })
  $effect(() => {
    if (!desk.playing) return
    if (!desk.active) {
      desk.stop()
      return
    }
    const task = setTimeout(() => desk.advance(), 6000 / desk.speed)
    return () => clearTimeout(task)
  })
</script>

<svelte:window onkeydown={keys} onhashchange={restore} />
<svelte:document
  onvisibilitychange={() => {
    if (document.hidden) desk.playing = false
  }}
/>
<div class="sync-page" data-ready={desk.ready} class:expanded={desk.expanded}>
  <div class="workspace" id="parallel-view">
    <Tools {desk} {full} />
    <Stage {desk} />
    <Player {desk} />
    <Tracks {desk} />
  </div>
  <Panel {desk} />
  {#if !desk.expanded && desk.data.scenes.length}<Index {desk} />{/if}
</div>
