<script lang="ts">
  import { MAP_ASSETS } from '$lib/map/mapAssetRegistry'
  import { colors, segments, type Plan, type Deck, type Layer } from './atlas'
  import { markerColor } from './narrative'
  import type { Route } from './routing'
  let { plan, deck, route }: { plan: Plan; deck: Deck; route: (l: Layer) => Route } = $props()
  let Asset = $derived(MAP_ASSETS[deck])
</script>

<span class="mini" inert aria-hidden="true">
  <Asset />
  <svg class="marks" viewBox="0 0 1000 600">
    {#each plan.layers as layer, l (l)}
      {#if layer.visible}
        {#each layer.drawings.filter((a) => a.deck === deck) as art, i (i)}
          <polyline
            points={art.points.map((p) => p.x + ',' + p.y).join(' ')}
            fill={art.kind === 'zone' ? colors[art.color] : 'none'}
            fill-opacity=".4"
            stroke={colors[art.color]}
            stroke-width="14"
          />
        {/each}
        {#if layer.mode === 'direct'}
          {#each segments(layer.pins, deck) as { p, next, i } (i)}<line
              x1={p.x}
              x2={next.x}
              y1={p.y}
              y2={next.y}
              stroke={colors[layer.color]}
              stroke-width="14"
            />{/each}
        {:else if layer.mode === 'ship'}
          {#each route(layer)
            .legs.flatMap((leg) => leg.segments)
            .filter((s) => s.deck === deck) as seg, i (i)}
            <polyline
              points={seg.points}
              stroke={colors[layer.color]}
              stroke-width="14"
              fill="none"
            />
          {/each}
        {/if}
        {#each layer.pins.filter((p) => p.deck === deck) as pin, i (i)}
          <circle
            cx={pin.x}
            cy={pin.y}
            r="29"
            fill={colors[markerColor(layer, pin)]}
            stroke="#08171f"
            stroke-width="8"
          />
        {/each}
      {/if}
    {/each}
  </svg>
</span>

<style>
  .mini {
    display: block;
    position: relative;
    width: clamp(64px, 18vw, 108px);
    aspect-ratio: 5/3;
    flex: none;
    background: #081920;
    border-radius: 6px;
    overflow: hidden;
  }
  .mini :global(svg) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .mini :global(text) {
    display: none;
  }
  .mini :global(.zone) {
    fill: #264754;
    stroke: #7695a2;
    stroke-width: 3;
  }
  .mini :global(.hull) {
    fill: #142e39;
    stroke: #bcd2d7;
    stroke-width: 6;
  }
</style>
