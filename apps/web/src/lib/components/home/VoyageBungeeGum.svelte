<script lang="ts">
  import { onMount } from 'svelte'
  import { locale } from '$lib/i18n'
  import VoyageTargets from './VoyageTargets.svelte'
  import type { Marker } from '$lib/voyage/hatsu/bayPicking'
  import type { BungeeBay, BungeeBayStatus, BungeeTarget } from './bungeeBay'
  import { voyageCopy } from './voyageCopy'

  const text = {
    fr: {
      stage: 'Canot et bouées d’amarrage dans la baie du Black Whale',
      loading: 'Ouverture de la baie…',
      anchorSet: 'Bouée accrochée. Vise le taquet du canot.',
      instructions:
        'Relie le taquet du canot à la bouée de ton choix. Vise de nouveau le taquet pour détacher le filament.',
      attach: 'Accrocher le canot',
      port: 'Tirer à bâbord',
      starboard: 'Tirer à tribord',
      release: 'Relâcher le filament',
      reset: 'Recommencer',
      hooked: 'Canot accroché. Choisis une bouée à portée.',
      outOfRange: 'Les bouées sont hors de portée. Recommence pour revenir dans la baie.',
      snapped: 'Le filament a dépassé dix mètres et s’est rompu.',
      portTension: 'Traction vers la bouée bâbord.',
      starboardTension: 'Traction vers la bouée tribord.',
    },
    en: {
      stage: 'Lifeboat and mooring buoys in the Black Whale launch bay',
      loading: 'Opening the launch bay…',
      anchorSet: 'Buoy hooked. Aim at the lifeboat’s cleat.',
      instructions:
        'Link the lifeboat’s cleat to either buoy. Aim at the cleat again to release the tether.',
      attach: 'Hook the lifeboat',
      port: 'Pull to port',
      starboard: 'Pull to starboard',
      release: 'Release the tether',
      reset: 'Reset',
      hooked: 'Lifeboat hooked. Choose a buoy within range.',
      outOfRange: 'The buoys are out of range. Reset to return to the bay.',
      snapped: 'The tether exceeded ten metres and snapped.',
      portTension: 'Pulling toward the port buoy.',
      starboardTension: 'Pulling toward the starboard buoy.',
    },
  }
  const copy = $derived(text[$locale])
  let canvas: HTMLCanvasElement
  let bay = $state.raw<BungeeBay>()
  let failed = $state(false)
  let markers = $state.raw<Marker<BungeeTarget>[]>([])
  let hovered = $state<BungeeTarget>()
  let firstAnchor = $state<'port' | 'starboard'>()
  let pointer: { x: number; y: number } | undefined
  let status = $state.raw<BungeeBayStatus>({
    hooked: false,
    snapped: false,
    side: null,
    port: true,
    starboard: true,
  })
  const reachable = $derived(status.port || status.starboard)
  const feedback = $derived.by(() => {
    if (failed) return voyageCopy[$locale].unavailable
    if (!bay) return copy.loading
    if (status.side) return status.side === 'port' ? copy.portTension : copy.starboardTension
    if (status.snapped) return copy.snapped
    if (!reachable) return copy.outOfRange
    if (firstAnchor) return copy.anchorSet
    return status.hooked ? copy.hooked : ''
  })

  function labelTarget(id: string) {
    return id === 'bow' ? copy.attach : copy[id as 'port' | 'starboard' | 'release']
  }

  function attachBow() {
    bay?.attach()
    if (firstAnchor) bay?.pull(firstAnchor)
    firstAnchor = undefined
  }

  function useTarget(id: string) {
    if (!bay || !markers.some((marker) => marker.id === id)) return
    if (id === 'bow') attachBow()
    if (id === 'release') bay.release()
    if (id === 'port' || id === 'starboard') {
      if (status.hooked) bay.pull(id)
      else firstAnchor = id
    }
  }

  function aimAt(event: PointerEvent) {
    pointer = { x: event.clientX, y: event.clientY }
    hovered = bay?.pick(pointer.x, pointer.y)
  }

  function aimAway() {
    pointer = undefined
    hovered = undefined
  }

  function castAt(event: MouseEvent) {
    const id = bay?.pick(event.clientX, event.clientY)
    if (id) useTarget(id)
  }

  function reportTargets(targets: Marker<BungeeTarget>[]) {
    markers = targets
    if (pointer) hovered = bay?.pick(pointer.x, pointer.y)
  }

  onMount(() => {
    let closed = false
    canvas.addEventListener('webglcontextlost', loseContext)
    canvas.addEventListener('pointermove', aimAt)
    canvas.addEventListener('pointerleave', aimAway)
    canvas.addEventListener('click', castAt)
    void import('./bungeeBay')
      .then(({ mountBungeeBay }) => {
        if (!closed) bay = mountBungeeBay(canvas, (value) => (status = value), reportTargets)
      })
      .catch(() => {
        if (!closed) failed = true
      })
    return () => {
      closed = true
      canvas.removeEventListener('webglcontextlost', loseContext)
      canvas.removeEventListener('pointermove', aimAt)
      canvas.removeEventListener('pointerleave', aimAway)
      canvas.removeEventListener('click', castAt)
      bay?.dispose()
    }
  })

  function loseContext() {
    bay?.dispose()
    bay = undefined
    markers = []
    hovered = undefined
    failed = true
  }
</script>

<p class="instructions">{copy.instructions}</p>
<div class="stage">
  <canvas bind:this={canvas} aria-label={copy.stage} class:aimed={hovered !== undefined}></canvas>
  <VoyageTargets {markers} {hovered} label={labelTarget} use={useTarget} showRings={false} />
</div>
<div class="controls" role="group" aria-label={voyageCopy[$locale].controls}>
  <button
    type="button"
    disabled={!bay}
    onclick={() => {
      firstAnchor = undefined
      bay?.reset()
    }}>{copy.reset}</button
  >
</div>
<p class="feedback" role="status">{feedback}</p>

<style>
  .instructions,
  .feedback {
    margin: 0.65rem 0;
    color: var(--text-secondary);
    font-size: 0.875rem;
  }
  .feedback {
    min-height: 1.3em;
    margin-bottom: 0;
  }
  .stage {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    max-height: 62dvh;
    background: #070d15;
    overflow: hidden;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
    cursor: crosshair;
    touch-action: manipulation;
  }
  canvas.aimed {
    cursor: pointer;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }
  button {
    min-height: 44px;
    padding: 0.45rem 0.72rem;
    border: 1px solid var(--line-default);
    background: var(--surface-void);
    color: var(--text-primary);
    font: inherit;
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  @media (max-width: 600px) {
    .stage {
      aspect-ratio: 4 / 3;
    }
  }
</style>
