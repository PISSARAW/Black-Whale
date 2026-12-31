<script lang="ts">
  import { tick } from 'svelte'
  import { cityMap, cityPlanLabel } from './cityMap'
  import { aspect, type Point } from '@black-whale/island-kit/geography'

  let {
    town,
    position,
    bridgeOpen,
    onWalk,
  }: {
    town: string
    position: Point
    bridgeOpen: boolean
    onWalk: (point: Point) => void
  } = $props()

  let selected = $state('')
  let map = $derived(cityMap(town))
  let stop = $derived(map.stops.find(({ id }) => id === selected))
  let unavailable = $derived(Boolean(stop?.sealed && !bridgeOpen))
  let canvas = $state<HTMLCanvasElement>()
  let viewport = $state<HTMLDivElement>()
  let chart = $state<HTMLDivElement>()
  let zoom = $state(1)
  let ratio = $derived(map.bounds.width / map.bounds.height)
  let frameRatio = $derived(Math.min(2.2, Math.max(1.15, ratio)))
  let districts = $derived(map.stops.filter(({ district }) => district))
  let places = $derived(map.stops.filter(({ district }) => !district))

  function relative(point: Point) {
    const { left, top } = map.bounds
    return [point.x - left, point.y / aspect - top] as const
  }

  function percent(point: Point, axis: 0 | 1) {
    const span = axis === 0 ? map.bounds.width : map.bounds.height
    return (relative(point)[axis] / span) * 100 + '%'
  }

  async function setZoom(level: number) {
    zoom = level
    await tick()
    if (!viewport || !chart) return
    const [x, y] = relative(stop?.point ?? position)
    viewport.scrollTo(
      chart.offsetLeft + (x / map.bounds.width) * chart.clientWidth - viewport.clientWidth / 2,
      chart.offsetTop + (y / map.bounds.height) * chart.clientHeight - viewport.clientHeight / 2,
    )
  }

  $effect(() => {
    const ctx = canvas?.getContext('2d')
    if (!ctx || !canvas) return
    const { width, height } = map.bounds
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#c9b991'
    for (const road of map.roads) {
      const [start, ...rest] = road.points
      ctx.lineWidth = road.width
      ctx.beginPath()
      ctx.moveTo(...relative(start))
      for (const point of rest) ctx.lineTo(...relative(point))
      ctx.stroke()
    }
    ctx.lineWidth = 0.18
    ctx.strokeStyle = '#3a3028'
    for (const building of map.buildings) {
      ctx.save()
      ctx.translate(...relative(building.center))
      ctx.rotate(-(building.angle ?? 0))
      ctx.fillStyle = building.roof
      const { width, depth } = building
      ctx.fillRect(-width / 2, -depth / 2, width, depth)
      ctx.strokeRect(-width / 2, -depth / 2, width, depth)
      ctx.restore()
    }
  })
</script>

<section class="city-map" aria-label={cityPlanLabel(map.name)} data-map-controls>
  <div class="map-tools" aria-label="Zoom du plan">
    <button
      type="button"
      disabled={zoom === 1}
      aria-label="Réduire le plan"
      onclick={() => setZoom(zoom - 0.5)}>−</button
    >
    <button type="button" disabled={zoom === 1} onclick={() => setZoom(1)}>Toute la ville</button>
    <button
      type="button"
      disabled={zoom === 3}
      aria-label="Agrandir le plan"
      onclick={() => setZoom(zoom + 0.5)}>+</button
    >
  </div>
  <div class="map-frame">
    <div class="map-viewport" bind:this={viewport} style:aspect-ratio={frameRatio}>
      <div class="map-paper" style:width={zoom * 100 + '%'} style:height={zoom * 100 + '%'}>
        <div
          class="chart"
          bind:this={chart}
          style:width={Math.min(1, ratio / frameRatio) * 100 + '%'}
          style:height={Math.min(1, frameRatio / ratio) * 100 + '%'}
        >
          <canvas bind:this={canvas} width="640" height="640" aria-hidden="true"></canvas>
          {#each map.stops as destination (destination.id)}
            <button
              type="button"
              class="marker"
              class:district={destination.district}
              class:selected={selected === destination.id}
              style:left={percent(destination.point, 0)}
              style:top={percent(destination.point, 1)}
              title={destination.name}
              aria-label={destination.name}
              aria-pressed={selected === destination.id}
              onclick={() => (selected = destination.id)}
            ></button>
          {/each}
          <span
            class="player"
            role="img"
            aria-label="Ta position"
            style:left={percent(position, 0)}
            style:top={percent(position, 1)}
          ></span>
        </div>
      </div>
    </div>
    <span class="north" aria-hidden="true">↑ N</span>
  </div>
  <label>
    Lieux de la ville
    <select bind:value={selected}>
      <option value="">Choisir un lieu</option>
      <optgroup label="Quartiers et places">
        {#each districts as destination (destination.id)}
          <option value={destination.id}>{destination.name}</option>
        {/each}
      </optgroup>
      <optgroup label="Entrée et bâtiments">
        {#each places as destination (destination.id)}
          <option value={destination.id}>{destination.name}</option>
        {/each}
      </optgroup>
    </select>
  </label>
  <button type="button" disabled={!stop || unavailable} onclick={() => stop && onWalk(stop.point)}>
    Marcher
  </button>
  {#if unavailable}<p>Le sceau bloque l’accès au château.</p>{/if}
</section>

<style>
  .city-map {
    padding: 0.6rem;
    color: #fff1d2;
    font-size: 0.8rem;
  }
  .map-tools {
    display: flex;
    justify-content: flex-end;
    gap: 0.3rem;
    margin-bottom: 0.3rem;
  }
  .map-frame {
    position: relative;
    background: #243d35;
    border: 1px solid #819080;
    border-radius: 0.3rem;
    margin-bottom: 0.5rem;
    overflow: hidden;
  }
  .map-viewport {
    position: relative;
    overflow: auto;
  }
  .map-paper {
    position: relative;
    display: grid;
    place-items: center;
  }
  .chart {
    position: absolute;
    background: #315047;
  }
  canvas {
    width: 100%;
    height: 100%;
    display: block;
    position: absolute;
    inset: 0;
  }
  .north {
    position: absolute;
    top: 0.25rem;
    right: 0.35rem;
    pointer-events: none;
  }
  .marker,
  .player {
    position: absolute;
    border-radius: 50%;
    transform: translate(-50%, -50%);
  }
  .marker {
    width: 12px;
    height: 12px;
    padding: 0;
    border: 2px solid #302c25;
    background: #fff2c4;
    cursor: pointer;
  }
  .district {
    width: 14px;
    height: 14px;
    border-radius: 0.2rem;
    background: #f5bf82;
  }
  .marker:hover,
  .marker:focus-visible,
  .marker.selected {
    z-index: 1;
    background: #ffba68;
    outline: 1px solid #fff2c4;
  }
  .player {
    width: 8px;
    height: 8px;
    background: #baf7ff;
    box-shadow: 0 0 0 2px #131c22;
    z-index: 2;
    pointer-events: none;
  }
  label {
    display: grid;
    gap: 0.22rem;
  }
  select,
  button:not(.marker) {
    font: inherit;
    color: inherit;
    background: #293d37;
    border: 1px solid #818a75;
    border-radius: 0.3rem;
    padding: 0.35rem;
  }
  select {
    width: 100%;
    min-width: 0;
  }
  section > button {
    cursor: pointer;
    margin-top: 0.35rem;
  }
  button:disabled {
    opacity: 0.53;
    cursor: default;
  }
  p {
    margin: 0.35rem 0 0;
  }
</style>
