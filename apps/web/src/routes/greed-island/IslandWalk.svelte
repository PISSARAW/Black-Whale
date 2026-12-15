<script lang="ts">
  import { SvelteSet } from 'svelte/reactivity'
  import { onMount } from 'svelte'
  import { Color, Fog, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
  import { sceneKeyIsForElsewhere } from '$lib/tour/sceneInput'
  import { populateIsland } from './scenery'

  let {
    distance,
    limit,
    minimum,
    walking,
    swordOwned,
    travellingWithGon,
    onWalk,
    onReady,
  }: {
    distance: number
    limit: number
    minimum: number
    walking: boolean
    swordOwned: boolean
    travellingWithGon: boolean
    onWalk: (distance: number) => void
    onReady: () => void
  } = $props()

  let canvas: HTMLCanvasElement
  let fallback = $state(false)
  const keys = new SvelteSet<string>()
  const movement = new Set(['ArrowUp', 'ArrowDown', 'KeyW', 'KeyZ', 'KeyS'])

  function keydown(event: KeyboardEvent) {
    if (!walking || !movement.has(event.code)) return
    if ([event.altKey, event.ctrlKey, event.metaKey, event.shiftKey].some(Boolean)) return
    const target = event.target instanceof Element ? event.target : null
    if (target?.closest('[data-island-scroll]')) return
    const insidePanel = target?.closest('[data-island-keyboard]')
    if (!insidePanel && sceneKeyIsForElsewhere(event, canvas)) return
    event.preventDefault()
    keys.add(event.code)
  }

  function updateWalk(seconds: number) {
    if (!walking) return
    const forward = ['ArrowUp', 'KeyW', 'KeyZ'].some((key) => keys.has(key))
    const backward = keys.has('ArrowDown') || keys.has('KeyS')
    const direction = Number(forward) - Number(backward)
    const next = Math.max(minimum, Math.min(limit, distance + direction * seconds * 7))
    if (next !== distance) onWalk(next)
  }

  onMount(() => {
    let renderer: WebGLRenderer | undefined
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true })
    } catch {
      fallback = true
    }

    const scene = new Scene()
    scene.background = new Color(0xe4c89e)
    scene.fog = new Fog(0xe4c89e, 22, 105)
    const camera = new PerspectiveCamera(65, 1, 0.1, 130)
    const scenery = renderer ? populateIsland(scene) : undefined
    const resize = () => {
      camera.aspect = Math.max(canvas.clientWidth, 1) / Math.max(canvas.clientHeight, 1)
      camera.updateProjectionMatrix()
      renderer?.setSize(canvas.clientWidth, canvas.clientHeight, false)
    }
    renderer?.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    let frame = 0
    let previous = performance.now()
    const draw = (time: number) => {
      updateWalk(Math.min(0.05, (time - previous) / 1000))
      previous = time
      camera.position.set(0, 1.65, -distance + 3)
      camera.lookAt(Math.max(0, 1 - distance / 4), 1.3, -distance - 8)
      scenery?.setSwordVisible(!swordOwned)
      scenery?.placeCompanion(travellingWithGon ? distance : null)
      renderer?.render(scene, camera)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    onReady()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      scenery?.dispose()
      renderer?.dispose()
    }
  })
</script>

<svelte:window
  onkeydown={keydown}
  onkeyup={(event) => keys.delete(event.code)}
  onblur={() => keys.clear()}
/>

<div class="viewport" class:fallback>
  <canvas bind:this={canvas} aria-label="Vue en première personne du sentier de Greed Island"
  ></canvas>
  {#if fallback}
    <p>Vue 3D indisponible. Le sentier reste jouable avec les commandes ci-dessous.</p>
  {/if}
</div>

<style>
  .viewport {
    position: absolute;
    inset: 0;
    background: #222738;
  }
  canvas {
    width: 100%;
    height: 100%;
    display: block;
  }
  .fallback {
    background: linear-gradient(160deg, #30364c, #657257 65%, #947454);
  }
  p {
    position: absolute;
    top: 0.85rem;
    right: 0.85rem;
    max-width: 22ch;
    text-align: right;
    color: white;
    font-size: 0.82rem;
  }
</style>
