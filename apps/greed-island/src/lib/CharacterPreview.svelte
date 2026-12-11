<script lang="ts">
  import { onMount } from 'svelte'
  import type { startCharacterPreview } from './three/characterPreview'
  import type { FieldState } from './cards/effects/state'
  import { wardrobeEdition } from './expeditionWardrobe'
  import type { TourCharacter } from './tourCharacters'

  let { character, field }: { character: TourCharacter; field: FieldState } = $props()
  let canvas: HTMLCanvasElement
  let viewer = $state.raw<ReturnType<typeof startCharacterPreview>>()
  let status = $state<'loading' | 'ready' | 'unavailable'>('loading')
  let drag: { id: number; x: number } | undefined

  function unavailable() {
    viewer?.dispose()
    viewer = undefined
    status = 'unavailable'
  }

  onMount(() => {
    let active = true
    void import('./three/characterPreview')
      .then(({ startCharacterPreview }) => {
        if (active)
          viewer = startCharacterPreview(canvas, unavailable, () => wardrobeEdition(field))
      })
      .catch(() => {
        if (active) unavailable()
      })
    return () => {
      active = false
      viewer?.dispose()
    }
  })

  $effect(() => {
    if (!viewer) return
    let current = true
    status = 'loading'
    drag = undefined
    void viewer.load(character).then(
      () => {
        if (current) status = 'ready'
      },
      () => {
        if (current) status = 'unavailable'
      },
    )
    return () => {
      current = false
    }
  })

  function startDrag(event: PointerEvent) {
    if (status !== 'ready' || event.button !== 0 || drag) return
    canvas.setPointerCapture(event.pointerId)
    drag = { id: event.pointerId, x: event.clientX }
  }

  function moveDrag(event: PointerEvent) {
    if (event.pointerId !== drag?.id) return
    viewer?.rotate((event.clientX - drag.x) * 0.016)
    drag.x = event.clientX
  }

  function endDrag(event: PointerEvent) {
    if (event.pointerId === drag?.id) drag = undefined
  }
</script>

<figure aria-busy={status === 'loading'}>
  <figcaption>{character.name}</figcaption>
  <canvas
    bind:this={canvas}
    class:concealed={status !== 'ready'}
    aria-label={`Aperçu 3D de ${character.name}`}
    onpointerdown={startDrag}
    onpointermove={moveDrag}
    onpointerup={endDrag}
    onpointercancel={endDrag}
    onlostpointercapture={endDrag}
  ></canvas>
  {#if status === 'ready'}
    <div class="turn-controls" role="group" aria-label="Tourner le personnage">
      <button
        type="button"
        aria-label="Tourner à gauche"
        onclick={() => viewer?.rotate(-Math.PI / 6)}>↶</button
      >
      <button
        type="button"
        aria-label="Tourner à droite"
        onclick={() => viewer?.rotate(Math.PI / 6)}>↷</button
      >
    </div>
  {:else}
    <p role="status">{status === 'loading' ? 'Chargement du modèle…' : 'Aperçu 3D indisponible'}</p>
  {/if}
</figure>

<style>
  figure {
    position: relative;
    isolation: isolate;
    min-height: 23rem;
    margin: 0;
    overflow: hidden;
    background: #253633;
  }

  figure::before {
    position: absolute;
    z-index: -1;
    inset: 0;
    content: '';
    background:
      radial-gradient(ellipse at 50% 42%, #49666055, #0d1b1ade 76%),
      linear-gradient(#1b30278c, #172b289c), linear-gradient(160deg, #5d7d71, #293e3c 60%, #1b2b2c);
    filter: blur(4px);
    transform: scale(1.05);
  }

  figcaption {
    position: absolute;
    z-index: 1;
    top: 0.9rem;
    left: 1rem;
    padding: 0.4rem 0.6rem;
    border-radius: 5px;
    background: #12201ce8;
    color: #ffebc5;
    font: 400 1rem var(--display);
    pointer-events: none;
  }

  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    cursor: grab;
    touch-action: pan-y;
  }

  canvas.concealed {
    visibility: hidden;
  }

  canvas:active {
    cursor: grabbing;
  }

  p {
    position: absolute;
    inset: 50% 0 auto;
    margin: 0;
    text-align: center;
  }

  .turn-controls {
    position: absolute;
    right: 0.8rem;
    bottom: 0.8rem;
    display: flex;
    gap: 0.45rem;
  }

  button {
    display: grid;
    width: 44px;
    height: 44px;
    place-items: center;
    border: 1px solid #899589;
    border-radius: 6px;
    background: #12201cf0;
    color: #fff0cf;
    font-size: 1.3rem;
    cursor: pointer;
  }

  button:hover {
    border-color: var(--gold);
    background: #34443c;
  }

  @media (max-width: 680px) {
    figure {
      min-height: 15rem;
      border-block: 1px solid var(--border);
    }
  }
</style>
