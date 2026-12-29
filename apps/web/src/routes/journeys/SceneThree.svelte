<script lang="ts">
  import { onMount } from 'svelte'
  import { locale } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { previewSpaces, roomModel } from '$lib/components/map/roomModel'
  import type { Stage } from './journeyReader'
  import type { preview } from './interior'
  let {
    stage,
    observer,
    pause,
    yaw = $bindable(0),
  }: { stage: Stage; observer?: string; pause: () => void; yaw?: number } = $props()
  let fr = $derived($locale === 'fr')
  let canvas: HTMLCanvasElement
  let engine = $state.raw<ReturnType<typeof preview>>()
  let loading = $state(true)
  let failed = $state(false)
  let plan = $state(false)
  let pitch = $state(0)
  let drag: { x: number; y: number; yaw: number; pitch: number } | null = null
  let spaces = $derived(previewSpaces(stage.chart.model))
  let model = $derived(roomModel(spaces, 32 - ((yaw + stage.lens.heading) * 180) / Math.PI))
  let active = $derived(spaces.findIndex((s) => s.space === stage.lens.space))
  let cutaway = $derived(plan || !engine || failed)
  let label = $derived(fr ? 'Regarder autour de soi' : 'Look around')
  function reset() {
    yaw = 0
    pitch = 0
  }
  onMount(() => {
    let disposed = false
    const context = canvas.getContext('webgl2', { antialias: true })
    if (!context) {
      loading = false
      return
    }
    const lost = () => {
      failed = true
    }
    canvas.addEventListener('webglcontextlost', lost)
    void import('./interior')
      .then(({ preview }) => {
        if (!disposed) engine = preview(canvas, context)
      })
      .catch(() => {
        failed = true
      })
      .finally(() => {
        loading = false
      })
    return () => {
      disposed = true
      canvas.removeEventListener('webglcontextlost', lost)
      engine?.dispose()
    }
  })
  $effect(() => {
    void stage
    reset()
    failed = false
    try {
      engine?.focus(stage, observer)
    } catch (error) {
      console.warn('Journey preview unavailable', error)
      failed = true
    }
  })
  $effect(() => {
    if (!cutaway) engine?.draw(yaw, pitch)
  })
  function move(e: PointerEvent) {
    if (!drag) return
    yaw = drag.yaw + (e.clientX - drag.x) * 0.009
    pitch = Math.max(-1.3, Math.min(1.3, drag.pitch + (e.clientY - drag.y) * 0.009))
  }
  function steer(e: KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return
    e.preventDefault()
    e.stopPropagation()
    pause()
    if (e.key === 'Home') reset()
    if (e.key === 'ArrowLeft') yaw += 0.28
    if (e.key === 'ArrowRight') yaw -= 0.28
    if (e.key === 'ArrowDown') pitch = Math.max(-1.3, pitch - 0.16)
    if (e.key === 'ArrowUp') pitch = Math.min(1.3, pitch + 0.16)
  }
</script>

<div class="three">
  <div
    class="turn"
    role="slider"
    aria-label={label}
    aria-valuemin="0"
    aria-valuemax="360"
    aria-valuenow={Math.round(((((yaw * 180) / Math.PI) % 360) + 360) % 360)}
    tabindex="0"
    onpointerdown={(e) => {
      pause()
      drag = { x: e.clientX, y: e.clientY, yaw, pitch }
      e.currentTarget.setPointerCapture(e.pointerId)
    }}
    onpointermove={move}
    onlostpointercapture={() => (drag = null)}
    onkeydown={steer}
  >
    <canvas bind:this={canvas} class:concealed={cutaway}></canvas>
    {#if cutaway && model}
      <svg viewBox="0 0 320 200" aria-hidden="true">
        {#each model.floors as points, i (i)}
          <polygon {points} transform="translate(0 5)" fill="#06151d" />
          <polygon
            {points}
            fill={active === i ? '#b0843e' : '#254a56'}
            stroke="#a2c6cb"
            stroke-width=".7"
          />
        {/each}
        {#each model.walls as face, i (i)}
          <polygon
            points={face.points}
            fill={active === face.index ? '#eec676' : '#67a6ac'}
            fill-opacity=".29"
            stroke={active === face.index ? '#ffe09b' : '#9bc7ce'}
            stroke-width=".7"
          />
        {/each}
      </svg>
    {/if}
  </div>
  <div class="hint" role="status">
    {loading
      ? fr
        ? 'Chargement de la vue…'
        : 'Loading view…'
      : cutaway
        ? fr
          ? 'Maquette 3D · Faire pivoter'
          : '3D model · Drag to rotate'
        : fr
          ? 'Glisser pour explorer'
          : 'Drag to explore'}
  </div>
  {#if !cutaway && stage.cast.people.length}
    <span class="reconstruction">{fr ? 'Placement estimé' : 'Estimated positions'}</span>
  {/if}
  <div class="angles">
    {#if engine && !failed}<button
        aria-pressed={plan}
        onclick={() => {
          pause()
          plan = !plan
          reset()
        }}
        ><ShipIcon name={plan ? 'eye' : 'object'} />{plan
          ? fr
            ? 'Intérieur'
            : 'Interior'
          : fr
            ? 'Maquette'
            : 'Model'}</button
      >{/if}
    <button aria-label={fr ? 'Réinitialiser la vue' : 'Reset view'} onclick={reset}
      ><svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        width="18"
        height="18"
        aria-hidden="true"><path d="M4 4v6h6M4 10a8.3 8.3 0 1 1 1 7" /></svg
      ></button
    >
  </div>
</div>

<style>
  .three,
  .turn,
  .turn canvas,
  .turn svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .three {
    position: relative;
    background: radial-gradient(ellipse at 42% 52%, #1d4655, #091923);
    isolation: isolate;
  }
  .turn {
    cursor: grab;
    touch-action: none;
    user-select: none;
    outline-offset: -3px;
  }
  .turn:active {
    cursor: grabbing;
  }
  .turn svg {
    position: absolute;
    inset: 0;
    padding: 1.55rem 1rem;
  }
  .turn .concealed {
    visibility: hidden;
  }
  .reconstruction {
    position: absolute;
    top: 10px;
    left: 10px;
    pointer-events: none;
    color: #f8f6ec;
    font: 500 0.69rem/1.35 var(--font-sans);
    background: #071015b8;
    padding: 0.35rem 0.5rem;
    border-radius: 4px;
  }
  .hint,
  .angles button {
    background: #071015da;
    border-radius: 5px;
    color: #faf6eb;
    font: 500 0.78rem/1.35 var(--font-sans);
    padding: 0.45rem 0.6rem;
  }
  .hint {
    position: absolute;
    left: 56%;
    transform: translateX(-50%);
    max-width: 46%;
    text-align: center;
    font-size: 0.73rem;
    bottom: 10px;
    pointer-events: none;
  }
  .three:has(.turn:hover, .turn:focus-visible) .hint {
    opacity: 0;
  }
  .angles {
    position: absolute;
    right: 10px;
    top: 10px;
    display: flex;
    gap: 6px;
  }
  .angles button {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    min-height: 36px;
  }
</style>
