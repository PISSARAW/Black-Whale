<script lang="ts">
  import { onMount } from 'svelte'
  import type { Entry } from './entries'
  import type { camera } from './cover'
  import Icon from '../../theories/workspace/Icon.svelte'
  let { entry, fr }: { entry: Entry; fr: boolean } = $props()
  let canvas: HTMLCanvasElement
  let engine = $state.raw<ReturnType<typeof camera>>()
  let orbit = $state(false),
    angle = $state(0.35),
    elevation = $state(0.39),
    scale = $state(1),
    drawn = $state(false)
  let width = $state(0),
    height = $state(0)
  let drag: { x: number; y: number; angle: number; elevation: number } | undefined
  const limit = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))
  function down(e: PointerEvent) {
    if (!orbit || e.button !== 0 || !e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, angle, elevation }
  }
  function move(e: PointerEvent) {
    if (!drag) return
    angle = limit(drag.angle + (drag.x - e.clientX) * 0.007, -0.23, 1.3)
    elevation = limit(drag.elevation + (e.clientY - drag.y) * 0.006, 0.14, 1.24)
  }
  function reset() {
    angle = 0.35
    elevation = 0.39
    scale = 1
  }
  onMount(() => {
    if (!entry.people.length) return
    let active = true
    const surface = canvas
    function load() {
      void import('./cover')
        .then((mod) => {
          if (active) engine = mod.camera(surface, entry)
        })
        .catch(() => {
          drawn = false
        })
    }
    function loss(e: Event) {
      e.preventDefault()
      engine?.release()
      engine = undefined
      drawn = orbit = false
    }
    surface.addEventListener('webglcontextlost', loss)
    surface.addEventListener('webglcontextrestored', load)
    load()
    return () => {
      active = false
      engine?.release()
      surface.removeEventListener('webglcontextlost', loss)
      surface.removeEventListener('webglcontextrestored', load)
    }
  })
  $effect(() => {
    const view = { orbit, angle, elevation, scale }
    const renderer = engine
    if (!renderer || !width || !height) return
    const frame = requestAnimationFrame(() => {
      try {
        renderer.render(view)
        drawn = true
      } catch {
        drawn = false
      }
    })
    return () => cancelAnimationFrame(frame)
  })
</script>

<figure class="press-image" class:orbit={drawn && orbit} class:drawn>
  <div class="plate">
    <img src={entry.image} alt={entry.where || entry.thread} fetchpriority="high" />
    <canvas
      aria-hidden="true"
      bind:this={canvas}
      bind:clientWidth={width}
      bind:clientHeight={height}
      onpointerdown={down}
      onpointermove={move}
      onlostpointercapture={() => (drag = undefined)}
      onpointerup={() => (drag = undefined)}
    ></canvas>
    {#if drawn && engine?.room}
      <div class="plate-buttons">
        {#if orbit}
          <button
            aria-label={fr ? 'Tourner' : 'Rotate'}
            onclick={() => (angle = angle > 0.94 ? -0.15 : angle + 0.29)}>↻</button
          >
          <button
            aria-label={fr ? 'Réduire' : 'Zoom out'}
            disabled={scale <= 0.8}
            onclick={() => (scale = Math.max(0.8, scale - 0.18))}>−</button
          >
          <button
            aria-label={fr ? 'Agrandir' : 'Zoom in'}
            disabled={scale >= 2.1}
            onclick={() => (scale = Math.min(2.1, scale + 0.18))}>+</button
          >
          <button aria-label={fr ? 'Recentrer' : 'Reset'} onclick={reset}
            ><Icon name="compass" size={16} /></button
          >
        {/if}
        <button
          aria-pressed={orbit}
          onclick={() => {
            reset()
            orbit = !orbit
          }}
        >
          {#if orbit}<Icon name="close" size={15} />{fr ? 'Fermer' : 'Close'}
          {:else}<svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
              ><path d="M12 2 2 7.5v10L12 23l10-5.5v-10zM2 7.5 12 13h0l10-5.5 M12 13v10" /></svg
            >{fr ? 'Explorer en 3D' : 'Explore in 3D'}{/if}
        </button>
      </div>
    {/if}
  </div>
  <figcaption>
    {entry.where || entry.thread}<span
      >{fr ? 'Reconstitution' : 'Reconstruction'} · Black Whale</span
    >
  </figcaption>
</figure>
