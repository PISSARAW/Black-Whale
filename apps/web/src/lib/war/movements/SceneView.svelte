<script lang="ts">
  import { onMount } from 'svelte'
  import { SvelteMap } from 'svelte/reactivity'
  import type { createScene, Stage, Viewport, View, Projection } from './scene/scene'
  import type { Point } from './projection'
  let {
    stage,
    viewport,
    view = $bindable(),
    projection = $bindable(),
    playing,
    progress,
    failed,
    fr,
  }: {
    stage: Stage
    viewport: Viewport
    view: View
    projection: Projection | undefined
    playing: boolean
    progress: number
    failed: () => void
    fr: boolean
  } = $props()
  let canvas: HTMLCanvasElement
  let engine = $state.raw<ReturnType<typeof createScene>>()
  const touch = new SvelteMap<number, Point>()
  onMount(() => {
    let disposed = false
    const gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'low-power' })
    if (!gl) {
      failed()
      return
    }
    canvas.addEventListener('webglcontextlost', failed)
    void import('./scene/scene')
      .then(({ createScene }) => {
        if (!disposed) engine = createScene(canvas, gl, (p) => (projection = p))
      })
      .catch((error) => {
        if (disposed) return
        console.warn('Movement scene unavailable', error)
        failed()
      })
    return () => {
      disposed = true
      canvas.removeEventListener('webglcontextlost', failed)
      engine?.dispose()
    }
  })
  $effect(() => {
    if (viewport.w && viewport.h) engine?.resize(viewport)
  })
  $effect(() => {
    try {
      engine?.prepare(stage)
    } catch (error) {
      console.warn('Unable to build movement scene', error)
      failed()
    }
  })
  $effect(() => engine?.controls(view))
  $effect(() => engine?.advance({ playing, progress }))
  function zoom(factor: number) {
    view = { ...view, zoom: Math.min(2.2, Math.max(0.16, view.zoom * factor)) }
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || e.metaKey) return
    e.preventDefault()
    zoom(Math.exp(-Math.max(-180, Math.min(180, e.deltaY)) * 0.0025))
  }
  function press(e: PointerEvent) {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    touch.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  function move(e: PointerEvent) {
    const from = touch.get(e.pointerId)
    if (!from) return
    const to = { x: e.clientX, y: e.clientY }
    touch.set(e.pointerId, to)
    const other = [...touch.values()].find((p) => p !== to)
    if (other) {
      const separation = (p: Point) => Math.max(3, Math.hypot(p.x - other.x, p.y - other.y))
      zoom(separation(to) / separation(from))
    } else {
      const pitch = Math.max(0.24, Math.min(1.48, view.pitch + (to.y - from.y) * 0.006))
      view = { ...view, pitch, yaw: view.yaw - (to.x - from.x) * 0.007 }
    }
  }
</script>

<canvas
  class="mv-scene"
  bind:this={canvas}
  class:ready={!!projection}
  aria-label={fr
    ? 'Caméra 3D du navire · ' + stage.current.name
    : '3D ship camera · ' + stage.current.name}
  onpointerdown={press}
  onpointermove={move}
  onlostpointercapture={(e) => touch.delete(e.pointerId)}
  onwheel={wheel}
  ondblclick={() => zoom(1.4)}
  data-x={projection?.actor.x.toFixed(3)}
  data-z={projection?.actor.z.toFixed(3)}
  data-camera-x={projection?.camera.x.toFixed(3)}
  data-camera-z={projection?.camera.z.toFixed(3)}
  data-playing={projection?.playing}
  data-distance={projection?.distance.toFixed(3)}
  data-camera={view.mode}
  data-bearing={projection?.azimuth.toFixed(2)}
></canvas>

<style>
  .mv-scene {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    touch-action: none;
    cursor: grab;
    opacity: 0;
  }
  .mv-scene.ready {
    opacity: 1;
  }
  .mv-scene:active {
    cursor: grabbing;
  }
</style>
