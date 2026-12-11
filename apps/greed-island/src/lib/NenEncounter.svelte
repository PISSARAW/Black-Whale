<script lang="ts">
  import { onMount } from 'svelte'
  import type { FieldState } from './cards/effects/state'
  import { wardrobeEdition, type WardrobeEdition } from './expeditionWardrobe'
  import type { Encounter, EncounterFrame, startNenEncounter } from './three/nenEncounter'

  let {
    encounter,
    frame,
    label,
    field,
  }: { encounter: Encounter; frame: EncounterFrame; label: string; field: FieldState } = $props()
  let edition = $state<WardrobeEdition>()
  let canvas: HTMLCanvasElement
  let status = $state<'loading' | 'ready' | 'unavailable'>('loading')

  onMount(() => {
    let alive = true
    let token = 0
    let view: ReturnType<typeof startNenEncounter> | undefined
    let create: typeof startNenEncounter | undefined
    function end() {
      cancelAnimationFrame(token)
      view?.dispose()
      view = undefined
    }
    function unavailable(event?: Event) {
      event?.preventDefault()
      end()
      status = 'unavailable'
    }
    function updateWardrobe() {
      const current = wardrobeEdition(field)
      if (!create || current === edition) return
      view?.dispose()
      view = undefined
      view = create(canvas, encounter, current)
      edition = current
    }
    function render(now: number) {
      try {
        updateWardrobe()
        view?.draw(frame, now)
        token = requestAnimationFrame(render)
      } catch {
        unavailable()
      }
    }
    canvas.addEventListener('webglcontextlost', unavailable)
    void import('./three/nenEncounter')
      .then(({ startNenEncounter }) => {
        if (!alive) return
        create = startNenEncounter
        updateWardrobe()
        status = 'ready'
        token = requestAnimationFrame(render)
      })
      .catch(() => {
        if (alive) unavailable()
      })

    return () => {
      alive = false
      canvas.removeEventListener('webglcontextlost', unavailable)
      end()
    }
  })
</script>

<div
  class="nen-encounter"
  data-nen-encounter={encounter.kind}
  data-nen-status={status}
  data-wardrobe-edition={edition}
>
  <canvas bind:this={canvas} aria-label={label} hidden={status === 'unavailable'}></canvas>
  {#if status === 'loading'}<p role="status">Chargement de la scène 3D…</p>
  {:else if status === 'unavailable'}<p>Scène 3D indisponible sur cet appareil.</p>{/if}
</div>

<style>
  @media (min-width: 860px) {
    :global(.game-shell .field-controls:has(.with-nen-scene)) {
      width: min(57rem, calc(100vw - 2 * var(--hud-gap)));
    }
    :global(.with-nen-scene) {
      display: grid;
      grid-template-columns: minmax(0, 1.28fr) minmax(0, 1fr);
      gap: 0.45rem 0.9rem;
      align-items: start;
    }
    :global(.with-nen-scene > :is(h3, h4)) {
      grid-column: 1 / -1;
    }
  }
  .nen-encounter {
    position: relative;
    margin-block: 0.52rem 0.7rem;
  }
  canvas {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    background: #61745f;
    border: 1px solid #87947c;
    border-radius: 0.35rem;
  }
  canvas[hidden] {
    display: none;
  }
  p {
    margin: 0.4rem 0;
  }
  canvas + p[role='status'] {
    position: absolute;
    inset: auto 0.5rem 0.3rem;
    padding: 0.3rem;
    color: white;
    background: #16271c;
  }
</style>
