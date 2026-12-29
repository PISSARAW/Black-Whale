<script lang="ts">
  import { onMount } from 'svelte'
  import type { Frame } from './layout'
  import type { createTable } from './table'
  let { frame, rendered = $bindable(false) }: { frame: Frame; rendered?: boolean } = $props()
  let surface: HTMLCanvasElement
  let table = $state.raw<ReturnType<typeof createTable>>()
  let lost = $state(false)
  function lostContext(e: Event) {
    e.preventDefault()
    lost = true
    rendered = false
  }
  function restore() {
    lost = false
  }
  onMount(() => {
    surface.addEventListener('webglcontextlost', lostContext)
    surface.addEventListener('webglcontextrestored', restore)
    let active = true
    void import('./table')
      .then((module) => {
        if (active) table = module.createTable(surface)
      })
      .catch(() => {
        rendered = false
      })
    return () => {
      active = false
      surface.removeEventListener('webglcontextlost', lostContext)
      surface.removeEventListener('webglcontextrestored', restore)
      table?.dispose()
    }
  })
  $effect(() => {
    const next = frame
    const engine = table
    if (!engine || lost) return
    const draw = requestAnimationFrame(() => {
      try {
        engine.show(next)
        rendered = true
      } catch {
        rendered = false
      }
    })
    return () => cancelAnimationFrame(draw)
  })
</script>

<canvas class="net-pieces" bind:this={surface} aria-hidden="true" class:ready={rendered}></canvas>
