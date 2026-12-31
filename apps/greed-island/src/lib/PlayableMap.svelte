<script lang="ts">
  import {
    atlasHeight,
    atlasWidth,
    cityTrailMapPoints,
    coastPath,
    lakePath,
    mapPercent,
    trailMapPoints,
  } from '@black-whale/island-kit/geography'
  import { mapPlaces, placeIds, places, type PlaceId } from './island'
  import SectorPicker from './SectorPicker.svelte'
  import type { Point } from './terrain'

  let {
    position,
    bridgeOpen,
    onWalk,
    onTravel,
    onSector,
    onTerrain,
  }: {
    position: Point
    bridgeOpen: boolean
    onWalk: (id: PlaceId) => void
    onTravel?: (id: PlaceId) => void
    onSector?: (id: string) => void
    onTerrain?: (event: MouseEvent & { currentTarget: HTMLButtonElement }) => void
  } = $props()

  let selected = $state<PlaceId>('shiso')
  let location = $derived(places[selected])
  let disallowed = $derived(selected === 'shrine' && !bridgeOpen)
  let hero = $derived(mapPercent(position))
</script>

<section class="playable-map" aria-label="Plan jouable de Greed Island" data-map-controls>
  <div class="chart">
    <svg viewBox={`0 0 ${atlasWidth} ${atlasHeight}`} aria-hidden="true">
      <path d={coastPath} class="coast" />
      <path d={lakePath} class="lake" />
      {#each cityTrailMapPoints as points (points)}
        <polyline {points} class="city-trail" />
      {/each}
      {#each trailMapPoints as points (points)}
        <polyline {points} class="footpath" />
      {/each}
    </svg>
    {#if onTerrain}
      <button
        class="terrain-target"
        aria-label="Marcher vers un point du terrain"
        tabindex="-1"
        onclick={onTerrain}
      ></button>
    {/if}
    <span class="north" aria-hidden="true">↑ N</span>
    {#each mapPlaces as id (id)}
      {@const point = mapPercent(places[id])}
      <button
        type="button"
        class="marker"
        class:approximate={places[id].placement !== 'Carte du manga'}
        class:selected={selected === id}
        style:left={point.left}
        style:top={point.top}
        aria-label={places[id].name}
        aria-pressed={selected === id}
        title={places[id].name}
        onclick={() => (selected = id)}
      ></button>
    {/each}
    <span
      class="player"
      style:left={hero.left}
      style:top={hero.top}
      role="img"
      aria-label="Ta position"
    ></span>
  </div>
  <label>
    Destination
    <select bind:value={selected}>
      {#each placeIds as id (id)}
        <option value={id}>{places[id].name}</option>
      {/each}
    </select>
  </label>
  <p>{location.placement}</p>
  <div class="actions">
    <button type="button" disabled={disallowed} onclick={() => onWalk(selected)}>Marcher</button>
    {#if onTravel}
      <button type="button" disabled={disallowed} onclick={() => onTravel?.(selected)}
        >Déplacement rapide</button
      >
    {/if}
  </div>
  {#if disallowed}<p>Le sceau de la porte bloque la cour.</p>{/if}
  {#if onSector}
    <details class="sector-list">
      <summary>Lieux de l’atlas</summary>
      <SectorPicker onChoose={onSector} />
    </details>
  {/if}
</section>

<style>
  .playable-map {
    width: min(100%, 22rem);
    padding: 0.6rem;
    border: 1px solid #e8d0a97a;
    border-radius: 0.5rem;
    background: #132120f5;
    color: #fff1d2;
    font-size: 0.8rem;
  }

  .chart {
    position: relative;
    aspect-ratio: 760 / 1060;
    width: min(100%, 11rem);
    margin: 0 auto 0.45rem;
    border-radius: 0.25rem;
    background: #234553;
  }

  svg {
    display: block;
    width: 100%;
  }
  .coast {
    fill: #779165;
    stroke: #b0bf95;
    stroke-width: 3;
  }
  .lake {
    fill: #2a687c;
    stroke: #b0bf95;
    stroke-width: 2;
  }
  .footpath,
  .city-trail {
    fill: none;
    stroke: #f3d9a8;
    stroke-width: 3;
    stroke-dasharray: 6 4;
    stroke-linejoin: round;
  }
  .north {
    position: absolute;
    top: 0.25rem;
    right: 0.35rem;
    pointer-events: none;
  }

  .terrain-target {
    position: absolute;
    inset: 0;
    width: 100%;
    opacity: 0;
    cursor: crosshair;
  }
  .marker,
  .player {
    position: absolute;
    transform: translate(-50%, -50%);
    border-radius: 50%;
  }

  .marker {
    width: 10px;
    height: 10px;
    padding: 0;
    border: 2px solid #22332d;
    background: #fff2c4;
    cursor: pointer;
  }

  .marker.approximate {
    border: 2px dashed #ffe1a0;
    background: #354e40;
  }
  .marker:hover,
  .marker:focus-visible,
  .marker.selected {
    z-index: 1;
    background: #ffba68;
  }
  .marker.selected {
    outline: 1px solid #fff2c4;
  }
  .player {
    width: 6px;
    height: 6px;
    background: #baf7ff;
    box-shadow: 0 0 0 1px #131c22;
    z-index: 2;
    pointer-events: none;
  }

  .sector-list {
    margin-top: 0.5rem;
  }
  .sector-list summary {
    cursor: pointer;
    color: #ead4a6;
  }
  .sector-list :global(form) {
    margin-top: 0.35rem;
  }

  label {
    display: grid;
    gap: 0.22rem;
  }
  p {
    min-height: 1.15em;
    margin: 0.35rem 0;
    color: #ead4a6;
  }
  select,
  .actions button {
    font: inherit;
    color: inherit;
    background: #293d37;
    border: 1px solid #5e6958;
    border-radius: 0.3rem;
    padding: 0.35rem;
  }
  select {
    min-width: 0;
    width: 100%;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  .actions button {
    cursor: pointer;
  }
  .actions button:disabled {
    opacity: 0.53;
    cursor: default;
  }
</style>
