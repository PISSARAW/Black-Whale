<script lang="ts">
  import { SvelteMap } from 'svelte/reactivity'
  import { page } from '$app/stores'
  import { mapState } from '$lib/state/mapState.svelte'
  import { anchorFor, resolveTierSlug, tierOverviewY } from './markerProjection'
  import type { PageData } from '../../../routes/ship/$types'
  import type { Location } from '@black-whale/domain'

  import { shipSession } from '../ship/shipSession.svelte'
  const session = shipSession()
  let { locations }: { locations: Location[] } = $props()
  let trail = $derived($page.data.trail as PageData['trail'])
  let byId = $derived(new Map(locations.map((place) => [place.id, place])))
  let allPoints = $derived(
    trail?.stops.map((stop) => {
      const place = byId.get(stop.location ?? '')
      const deck = resolveTierSlug(place, byId)
      if (!place || !deck) return null
      if (mapState.currentZoomLevel === 'OVERVIEW') return { x: 52, y: tierOverviewY[deck] }
      if (deck !== mapState.selectedTier) return null
      const anchor = anchorFor(deck, place.slug)
      return anchor ? { x: anchor.x / 10, y: anchor.y / 6 } : null
    }) ?? [],
  )
  let points = $derived(
    session.replay === null ? allPoints : allPoints.slice(0, session.replay + 1),
  )
  let badges = $derived.by(() => {
    const badges = new SvelteMap<string, { x: number; y: number; ids: number[] }>()
    points.forEach((point, i) => {
      if (!point) return
      const key = point.x + '-' + point.y
      const badge = badges.get(key) ?? { ...point, ids: [] as number[] }
      badge.ids.push(i + 1)
      badges.set(key, badge)
    })
    return [...badges.values()]
  })
</script>

{#if trail && mapState.currentZoomLevel !== 'LOCAL'}
  <div class="trail-lines" aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      {#each points as point, i (i)}
        {@const previous = points[i - 1]}
        {#if point && previous}
          <line x1={previous.x} y1={previous.y} x2={point.x} y2={point.y} />
        {/if}
      {/each}
    </svg>
    {#each badges as point (point.x + '-' + point.y)}
      <span
        class:playing={session.replay !== null && point.ids.includes(session.replay + 1)}
        style:left={point.x + '%'}
        style:top={point.y + '%'}>{point.ids.join('·')}</span
      >
    {/each}
  </div>
{/if}

<style>
  .trail-lines,
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .trail-lines {
    z-index: 14;
  }
  line {
    stroke: #ffda72;
    vector-effect: non-scaling-stroke;
    stroke-width: 3;
    stroke-dasharray: 4 4;
    filter: drop-shadow(0 1px 2px black);
  }
  span.playing {
    background: #74efd8;
    outline: 3px solid #fff9db;
  }
  span {
    padding: 0 0.25rem;
    position: absolute;
    display: grid;
    place-items: center;
    min-width: 1.35rem;
    height: 1.35rem;
    transform: translate(-50%, -50%) scale(var(--inverse));
    color: #111820;
    background: #ffe59c;
    box-shadow: 0 0 0 2px #19140b;
    border-radius: 1rem;
    font: 700 0.72rem var(--font-mono);
  }
</style>
