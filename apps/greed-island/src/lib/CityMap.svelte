<script lang="ts">
  import { cityMap, cityPlanLabel } from './cityMap'
  import { aspect, type Point } from './geography'

  let { town, position, bridgeOpen, onWalk }: {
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

  function relative(point: Point) {
    const { left, top } = map.bounds
    return [point.x - left, point.y / aspect - top] as const
  }

  function percent(point: Point, axis: 0 | 1) {
    const span = axis === 0 ? map.bounds.width : map.bounds.height
    return relative(point)[axis] / span * 100 + '%'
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
  <div class="chart" style:aspect-ratio={`${map.bounds.width} / ${map.bounds.height}`}>
    <canvas bind:this={canvas} width="640" height="640" aria-hidden="true"></canvas>
    <span class="north" aria-hidden="true">↑ N</span>
    {#each map.stops as destination (destination.id)}
      <button
        type="button"
        class="marker"
        class:selected={selected === destination.id}
        style:left={percent(destination.point, 0)}
        style:top={percent(destination.point, 1)}
        title={destination.name}
        aria-label={destination.name}
        aria-pressed={selected === destination.id}
        onclick={() => (selected = destination.id)}
      ></button>
    {/each}
    <span class="player" role="img" aria-label="Ta position"
      style:left={percent(position, 0)} style:top={percent(position, 1)}></span>
  </div>
  <label>
    Lieux de la ville
    <select bind:value={selected}>
      <option value="">Choisir un lieu</option>
      {#each map.stops as destination (destination.id)}
        <option value={destination.id}>{destination.name}</option>
      {/each}
    </select>
  </label>
  <button type="button" disabled={!stop || unavailable} onclick={() => stop && onWalk(stop.point)}>
    Marcher
  </button>
  {#if unavailable}<p>Le sceau bloque l’accès au château.</p>{/if}
</section>

<style>
  .city-map { padding: .6rem; color: #fff1d2; font-size: .8rem; }
  .chart { position: relative; overflow: hidden; background: #315047; border: 1px solid #819080; border-radius: .3rem; margin-bottom: .5rem; }
  canvas { width: 100%; height: 100%; display: block; position: absolute; inset: 0; }
  .north { position: absolute; top: .25rem; right: .35rem; pointer-events: none; }
  .marker, .player { position: absolute; border-radius: 50%; transform: translate(-50%, -50%); }
  .marker { width: 12px; height: 12px; padding: 0; border: 2px solid #302c25; background: #fff2c4; cursor: pointer; }
  .marker:hover, .marker:focus-visible, .marker.selected { z-index: 1; background: #ffba68; outline: 1px solid #fff2c4; }
  .player { width: 8px; height: 8px; background: #baf7ff; box-shadow: 0 0 0 2px #131c22; z-index: 2; pointer-events: none; }
  label { display: grid; gap: .22rem; }
  select, section > button { font: inherit; color: inherit; background: #293d37; border: 1px solid #818a75; border-radius: .3rem; padding: .35rem; }
  select { width: 100%; min-width: 0; }
  section > button { cursor: pointer; margin-top: .35rem; }
  section > button:disabled { opacity: .53; cursor: default; }
  p { margin: .35rem 0 0; }
</style>
