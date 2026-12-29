<script lang="ts">
  import { structureFootprint } from '$lib/tour/geometry'
  import type { Scope } from './scene/model'
  let { scope, select, fr }: { scope: Scope; select: (id: string) => void; fr: boolean } = $props()
  const lib = $derived(scope.lib)
  const entry = $derived(scope.entry)
  const interior = $derived(lib.interiors.get(entry.room.id))
  const plan = $derived(
    scope.overview
      ? lib.ship.plans.get(entry.deck.id)!
      : (interior ?? lib.ship.plans.get(entry.level.id)!),
  )
  const spaces = $derived(scope.overview || interior ? plan.spaces : [entry.room])
  const outline = $derived(spaces.flatMap((s) => s.footprint))
  const xs = $derived(outline.map((p) => p[0]))
  const ys = $derived(outline.map((p) => p[1]))
  const box = $derived(
    [
      Math.min(...xs) - 0.5,
      Math.min(...ys) - 0.5,
      Math.max(...xs) - Math.min(...xs) + 1,
      Math.max(...ys) - Math.min(...ys) + 1,
    ].join(' '),
  )
  const shapes = $derived([
    ...spaces.map((s) => ({ id: s.id, points: s.footprint })),
    ...(scope.overview
      ? []
      : plan.structures
          .filter((s) => spaces.some((room) => room.id === s.spaceId))
          .map((s) => ({ id: s.id, points: structureFootprint(s) }))),
  ])
</script>

<div>
  <svg viewBox={box} aria-label={fr ? 'Plan interactif' : 'Interactive plan'}>
    {#each shapes as s (s.id)}
      <a
        href={'?space=' + s.id}
        onclick={(e) => {
          e.preventDefault()
          select(s.id)
        }}
        aria-label={lib.byId.get(s.id)?.title}
      >
        <polygon
          points={s.points.join(' ')}
          class:active={s.id === entry.id || (scope.overview && s.id === entry.level.parentSpaceId)}
          ><title>{lib.byId.get(s.id)?.title}</title></polygon
        >
      </a>
    {/each}
  </svg>
  <small>{fr ? 'Plan 2D · WebGL indisponible' : '2D plan · WebGL unavailable'}</small>
</div>

<style>
  div {
    height: 100%;
    text-align: center;
    padding: 1rem;
  }
  svg {
    width: 100%;
    height: 90%;
  }
  polygon {
    fill: #385964;
    stroke: #b7d7da;
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
  }
  .active,
  a:hover polygon,
  a:focus polygon {
    fill: #c19453;
    stroke: #f6dfa6;
  }
</style>
