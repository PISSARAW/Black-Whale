<script lang="ts">
  import type { camera } from '../../war/journal/cover'
  import type { Desk } from './desk.svelte'
  import type { Shot } from './score'
  import Icon from '$lib/components/ship/ShipIcon.svelte'
  let { entry, desk }: { entry: Shot; desk: Pick<Desk, 'fr' | 'playing' | 'inspect' | 'preview'> } =
    $props()
  let canvas = $state<HTMLCanvasElement>()
  let renderer = $state.raw<ReturnType<typeof camera>>()
  let ready = $state(false),
    lost = $state(false),
    width = $state(0),
    height = $state(0)
  let angle = $state(0.28),
    elevation = $state(0.31),
    scale = $state(1)
  let drag: { x: number; y: number; az: number; tilt: number } | undefined
  let fr = $derived(desk.fr)
  function down(e: PointerEvent) {
    if (!desk.inspect || e.button !== 0) return
    canvas?.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, az: angle, tilt: elevation }
  }
  function move(e: PointerEvent) {
    if (!drag) return
    angle = Math.max(-0.8, Math.min(1.3, drag.az + (drag.x - e.clientX) * 0.008))
    elevation = Math.max(0.08, Math.min(1.25, drag.tilt + (e.clientY - drag.y) * 0.006))
  }
  function reset() {
    angle = 0.28
    elevation = 0.31
    scale = 1
  }
  function toggle() {
    reset()
    desk.playing = false
    desk.inspect = !desk.inspect
  }
  function loss(node: HTMLCanvasElement) {
    function off(e: Event) {
      e.preventDefault()
      lost = true
      desk.inspect = false
    }
    function on() {
      lost = false
    }
    node.addEventListener('webglcontextlost', off)
    node.addEventListener('webglcontextrestored', on)
    return {
      destroy() {
        node.removeEventListener('webglcontextlost', off)
        node.removeEventListener('webglcontextrestored', on)
      },
    }
  }
  $effect(() => {
    const surface = canvas,
      shot = entry
    ready = false
    renderer = undefined
    if (!surface || lost || !shot.people.length) return
    let active = true
    let instance: ReturnType<typeof camera> | undefined
    const timer = setTimeout(() => {
      void import('../../war/journal/cover')
        .then(({ camera }) => {
          if (
            !active ||
            !surface.getContext('webgl2', {
              alpha: true,
              antialias: true,
              powerPreference: 'low-power',
            })
          )
            return
          instance = camera(surface, shot)
          renderer = instance
        })
        .catch(() => {
          if (active) ready = false
        })
    }, 85)
    return () => {
      active = false
      clearTimeout(timer)
      instance?.release()
    }
  })
  $effect(() => {
    const view = {
      orbit: desk.inspect,
      angle,
      elevation,
      scale: desk.inspect ? scale : entry.people.length > 1 ? 0.87 : 1,
    }
    const engine = renderer
    if (!engine || !width || !height) return
    const frame = requestAnimationFrame(() => {
      try {
        engine.render(view)
        ready = true
      } catch {
        ready = false
      }
    })
    return () => cancelAnimationFrame(frame)
  })
</script>

<canvas
  use:loss
  bind:this={canvas}
  bind:clientWidth={width}
  bind:clientHeight={height}
  aria-hidden="true"
  class:painted={ready && !desk.preview}
  onpointerdown={down}
  onpointermove={move}
  onlostpointercapture={() => (drag = undefined)}
  onpointerup={() => (drag = undefined)}
></canvas>
{#if ready && !desk.preview}
  <div class="orbit">
    {#if desk.inspect}
      <button
        aria-label={fr ? 'Tourner' : 'Rotate'}
        onclick={() => (angle = angle > 0.9 ? -0.65 : angle + 0.32)}>↻</button
      >
      <button
        aria-label={fr ? 'Éloigner' : 'Zoom out'}
        disabled={scale <= 0.8}
        onclick={() => (scale = Math.max(0.8, scale - 0.2))}>−</button
      >
      <button
        aria-label={fr ? 'Approcher' : 'Zoom in'}
        disabled={scale >= 2.4}
        onclick={() => (scale = Math.min(2.4, scale + 0.2))}>+</button
      >
      <button aria-label={fr ? 'Recentrer' : 'Reset camera'} onclick={reset}
        ><Icon name="route" /></button
      >
    {/if}
    {#if renderer?.room}<button aria-pressed={desk.inspect} onclick={toggle}
        ><Icon name={desk.inspect ? 'close' : 'object'} />{desk.inspect
          ? fr
            ? 'Fermer'
            : 'Close'
          : fr
            ? 'Explorer en 3D'
            : 'Explore in 3D'}</button
      >
    {:else}<span>{fr ? 'Reconstitution' : 'Reconstruction'}</span>{/if}
  </div>
{/if}
