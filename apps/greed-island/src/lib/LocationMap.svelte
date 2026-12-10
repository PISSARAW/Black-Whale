<script lang="ts">
  import { untrack } from 'svelte'
  import CityMap from './CityMap.svelte'
  import PlayableMap from './PlayableMap.svelte'
  import { cityAt, cityPlanAt, cityPlanLabel } from './cityMap'
  import type { guidedMapArrival } from './islandWalk'
  import { townPlans } from './urbanPlans'
  import type { PlaceId } from './island'
  import { distance, type Point } from './terrain'

  type GuidedArrival = ReturnType<typeof guidedMapArrival>

  let {
    position,
    bridgeOpen,
    onWalk,
    onTravel,
    onSector,
    onLocalWalk,
    onTerrain,
    docked = false,
    guidedArrival,
  }: {
    position: Point
    bridgeOpen: boolean
    onWalk: (id: PlaceId) => void
    onTravel: (id: PlaceId) => void
    onSector: (id: string) => void
    onLocalWalk: (point: Point) => void
    onTerrain?: (event: MouseEvent & { currentTarget: HTMLButtonElement }) => void
    docked?: boolean
    guidedArrival?: GuidedArrival
  } = $props()

  let town = $state<string>()
  let panelOpen = $state(false)
  let globalFor = $state<string>()
  let showCity = $derived(Boolean(town && globalFor !== town))
  let lastPosition: Point | undefined
  let previousArrival: GuidedArrival
  let crossing: { town: string | undefined; point: Point } | undefined

  $effect(() => {
    const point = position
    const arrival = guidedArrival
    untrack(() => updateTown(point, arrival))
  })

  function showTown(next: string | undefined) {
    crossing = undefined
    if (next === town) return
    town = next
    globalFor = undefined
    panelOpen = true
  }

  function updateTown(point: Point, arrival: GuidedArrival) {
    const previous = previousArrival
    previousArrival = arrival
    const reset = Boolean(previous) || !lastPosition || distance(lastPosition, point) > 3
    lastPosition = point
    const destination = arrival ?? previous
    if (destination && distance(destination.point, point) <= 0.06) {
      showTown(destination.town)
      return
    }
    if (arrival) {
      showTown(undefined)
      return
    }
    updateTownFromPosition(point, reset)
  }

  function updateTownFromPosition(point: Point, reset: boolean) {
    const next = reset ? cityAt(point, town) : cityPlanAt(point, town)
    if (next === town) {
      crossing = undefined
      return
    }

    // Keep the map steady while rounding a corner at the edge of town.
    if (!crossing || crossing.town !== next) crossing = { town: next, point }
    const crossingDistance = next ? 0.65 : 1.2
    if (!reset && distance(crossing.point, point) < crossingDistance) return
    showTown(next)
  }
</script>

{#snippet content()}
  {#if town}
    <div class="map-switch">
      <button type="button" onclick={() => (globalFor = showCity ? town : undefined)}>
        {showCity ? 'Carte de l’île' : cityPlanLabel(townPlans[town].name)}
      </button>
    </div>
  {/if}
  {#if town && showCity}
    {#key town}
      <CityMap {town} {position} {bridgeOpen} onWalk={onLocalWalk} />
    {/key}
  {:else}
    <PlayableMap {position} {bridgeOpen} {onWalk} {onTravel} {onSector} {onTerrain} />
  {/if}
{/snippet}

{#if docked}
  <details class="map-panel" class:city-panel={showCity} bind:open={panelOpen} data-map-controls>
    <summary>{town ? cityPlanLabel(townPlans[town].name) : 'Carte de l’île'}</summary>
    <div class="map-content">{@render content()}</div>
  </details>
{:else}
  <div class="map-content" data-map-controls>{@render content()}</div>
{/if}

<style>
  .map-content {
    margin-top: 6px;
    border: 1px solid #e8d0a97a;
    border-radius: 0.5rem;
    background: #132120f5;
    color: #fff1d2;
  }
  .map-switch {
    padding: 0.45rem 0.6rem 0;
  }
  .map-switch button {
    font: inherit;
    font-size: 0.8rem;
    color: inherit;
    background: #293d37;
    border: 1px solid #818a75;
    border-radius: 0.3rem;
    padding: 0.3rem 0.5rem;
    cursor: pointer;
  }
</style>
