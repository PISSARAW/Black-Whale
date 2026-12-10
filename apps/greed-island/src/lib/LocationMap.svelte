<script lang="ts">
  import CityMap from './CityMap.svelte'
  import PlayableMap from './PlayableMap.svelte'
  import { cityAt, cityPlanLabel } from './cityMap'
  import { townPlans } from './urbanPlans'
  import type { PlaceId } from './island'
  import type { Point } from './terrain'

  let { position, bridgeOpen, onWalk, onTravel, onSector, onLocalWalk, onTerrain, docked = false }: {
    position: Point
    bridgeOpen: boolean
    onWalk: (id: PlaceId) => void
    onTravel: (id: PlaceId) => void
    onSector: (id: string) => void
    onLocalWalk: (point: Point) => void
    onTerrain?: (event: MouseEvent & { currentTarget: HTMLButtonElement }) => void
    docked?: boolean
  } = $props()

  let town = $derived(cityAt(position))
  let globalFor = $state<string>()
  let showCity = $derived(Boolean(town && globalFor !== town))

  $effect(() => {
    if (globalFor && globalFor !== town) globalFor = undefined
  })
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
  {#key town}
    <details class="map-panel" class:city-panel={showCity} open={Boolean(town)} data-map-controls>
      <summary>{town ? cityPlanLabel(townPlans[town].name) : 'Plan jouable'}</summary>
      <div class="map-content">{@render content()}</div>
    </details>
  {/key}
{:else}
  <div class="map-content" data-map-controls>{@render content()}</div>
{/if}

<style>
  .map-content { margin-top: 6px; border: 1px solid #e8d0a97a; border-radius: .5rem; background: #132120f5; color: #fff1d2; }
  .map-switch { padding: .45rem .6rem 0; }
  .map-switch button { font: inherit; font-size: .8rem; color: inherit; background: #293d37; border: 1px solid #818a75; border-radius: .3rem; padding: .3rem .5rem; cursor: pointer; }
</style>
