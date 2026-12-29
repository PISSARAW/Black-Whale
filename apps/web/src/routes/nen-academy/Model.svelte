<script lang="ts">
  import { onMount } from 'svelte'
  import { SvelteMap } from 'svelte/reactivity'
  import type { viewer } from './viewer'
  export let id: string
  export let pose: string
  export let fr: boolean
  export let visible = false
  let canvas: HTMLCanvasElement
  let model: ReturnType<typeof viewer> | undefined
  let failed = false
  const pointers = new SvelteMap<number, PointerEvent>()
  function fallback() {
    visible = false
    failed = true
  }
  onMount(() => {
    canvas.addEventListener('webglcontextlost', fallback)
    let active = true
    import('./viewer')
      .then(({ viewer }) => {
        if (active) model = viewer(canvas)
      })
      .catch(fallback)
    return () => {
      active = false
      canvas.removeEventListener('webglcontextlost', fallback)
      model?.close()
    }
  })
  $: if (model && !failed) {
    try {
      model.show({ id, pose })
      visible = true
    } catch {
      fallback()
    }
  }
  function grab(event: PointerEvent) {
    const el = event.currentTarget as HTMLElement
    el.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, event)
  }
  function gap() {
    const [a, b] = [...pointers.values()]
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
  }
  function turn(event: PointerEvent) {
    const start = pointers.get(event.pointerId)
    if (!start) return
    const before = pointers.size === 2 ? gap() : 0
    pointers.set(event.pointerId, event)
    if (pointers.size === 2) model?.move(0, (gap() - before) * 0.005)
    else model?.move((event.clientX - start.clientX) * 0.014, 0)
  }
  function key(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      model?.move(event.key === 'ArrowLeft' ? -0.32 : 0.32, 0)
    }
  }
</script>

<canvas bind:this={canvas} hidden={!visible} aria-hidden="true"></canvas>
{#if visible}
  <button
    class="turn"
    aria-label={fr
      ? 'Pivoter le modèle avec le doigt ou les flèches'
      : 'Turn the model with a finger or arrow keys'}
    on:pointerdown={grab}
    on:pointermove={turn}
    on:lostpointercapture={(event) => pointers.delete(event.pointerId)}
    on:keydown={key}
  ></button>
  <div class="tools">
    <button aria-label={fr ? 'Rapprocher' : 'Zoom in'} on:click={() => model?.move(0, 0.15)}
      >+</button
    >
    <button aria-label={fr ? 'Éloigner' : 'Zoom out'} on:click={() => model?.move(0, -0.15)}
      >−</button
    >
  </div>
{:else}
  <span role="status"
    >{failed
      ? fr
        ? '3D indisponible · vue fixe'
        : '3D unavailable · still view'
      : fr
        ? 'Chargement 3D…'
        : 'Loading 3D…'}</span
  >
{/if}

<style>
  canvas,
  .turn {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  canvas {
    mask-image:
      linear-gradient(black 66%, transparent),
      linear-gradient(to right, transparent, #000 10% 90%, transparent);
    mask-composite: intersect;
  }
  button.turn {
    cursor: grab;
    touch-action: pan-y;
    outline-offset: -4px;
  }
  .turn:active {
    cursor: grabbing;
  }
  .tools,
  span {
    position: absolute;
    right: 20px;
    top: 68px;
    background: #060a0ccd;
    color: white;
    border: 1px solid #ffffff47;
    border-radius: 4px;
    display: grid;
  }
  .tools button {
    width: 44px;
    height: 44px;
    font-size: 1.28rem;
  }
  span {
    font-size: 0.82rem;
    padding: 6px 10px;
  }
  @media (max-width: 850px) {
    .tools,
    span {
      top: 54px;
      right: 12px;
    }
    .tools button {
      width: 40px;
      height: 40px;
    }
  }
  @media (max-height: 740px) and (max-width: 540px) {
    .tools {
      display: flex;
    }
  }
</style>
