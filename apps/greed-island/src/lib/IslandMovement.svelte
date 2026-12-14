<script lang="ts">
  import LocationMap from './LocationMap.svelte'
  import TouchMovement from './TouchMovement.svelte'
  import type { PlaceId } from './island'
  import type { guidedMapArrival } from './islandWalk'
  import type { Point } from './terrain'
  import type { Control } from './three/exploration'

  let {
    mouse,
    surveying,
    captureMouse,
    toggleSurvey,
    position,
    bridgeOpen,
    guidedArrival,
    bookOpen,
    goTo,
    travelTo,
    walkFromMap,
    onSector,
    pressControl,
    releaseControl,
  }: {
    mouse: 'available' | 'locked' | 'tracking' | 'drag'
    surveying: boolean
    captureMouse: () => void
    toggleSurvey: () => void
    position: Point
    bridgeOpen: boolean
    guidedArrival?: ReturnType<typeof guidedMapArrival>
    bookOpen: boolean
    goTo: (id: PlaceId) => void
    travelTo?: (id: PlaceId) => void
    walkFromMap: (point: Point) => void
    onSector?: (id: string) => void
    pressControl: (source: string, control: Control) => void
    releaseControl: (source: string) => void
  } = $props()

  let panelOpen = $state(false)
</script>

{#if mouse === 'available' || mouse === 'drag'}
  <button type="button" class="mouse-control" onclick={captureMouse}>Activer la souris</button>
{:else}
  <p class="mouse-control" role="status">
    {mouse === 'locked'
      ? 'Échap pour libérer la souris'
      : 'Souris dans la vue · Échap pour quitter'}
  </p>
{/if}
<button class="survey-control" type="button" aria-pressed={surveying} onclick={toggleSurvey}>
  Vue aérienne
</button>
<LocationMap
  docked
  {position}
  {bridgeOpen}
  {guidedArrival}
  bind:panelOpen
  onWalk={goTo}
  onTravel={travelTo}
  onLocalWalk={walkFromMap}
  {onSector}
/>

<TouchMovement press={pressControl} release={releaseControl} disabled={bookOpen || panelOpen} />
