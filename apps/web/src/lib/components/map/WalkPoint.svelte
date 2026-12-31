<script lang="ts">
  import { shipSession } from '../ship/shipSession.svelte'
  import { mergeRoute } from '../ship/routeLink'
  const session = shipSession()
  import { page } from '$app/state'
  import { locale, link } from '$lib/i18n'
  import { strictlyInside } from '@black-whale/scene-kit/tour/geometry-math'
  import { interiorPoint } from '$lib/tour/geometry'
  import { readPosition, writePosition, type MapPosition } from '$lib/tour/mapPosition'
  import { previewSpaces } from './roomModel'
  import type { RoutePlace } from '$lib/shipRoutes'
  import type { Vec2 } from '@black-whale/scene-kit/tour/types'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  let { rooms }: { rooms: RoutePlace[] } = $props()
  let fr = $derived($locale === 'fr')
  let previous = $derived(
    rooms.find((p) => p.space === page.url.searchParams.get('space') && p.shape),
  )
  let back = $derived(
    previous?.shape && previous.space
      ? readPosition(page.url, { id: previous.space, footprint: previous.shape.footprint })
      : null,
  )
  let spaces = $derived(
    back && previous?.shape
      ? rooms.filter((p) => p.shape?.level === previous?.shape?.level)
      : previewSpaces(rooms),
  )
  let selected = $state<MapPosition | null>(null)
  let point = $derived(selected ?? back)
  let room = $derived(spaces.find((p) => p.space === point?.space))
  let bounds = $derived.by(() => {
    const points = spaces.flatMap((p) => p.shape?.footprint ?? [])
    const xs = points.map((v) => v[0]),
      ys = points.map((v) => v[1])
    const x = Math.min(...xs),
      y = Math.min(...ys)
    const w = Math.max(...xs) - x,
      h = Math.max(...ys) - y
    return { box: [x - 1, y - 1, w + 2, h + 2].join(' '), r: Math.max(w, h) / 42 }
  })
  let href = $derived.by(() => {
    if (!point) return ''
    const params = new SvelteURLSearchParams()
    writePosition(params, point)
    if (page.data.selectedEventId) params.set('eventId', page.data.selectedEventId)
    if (session.routeQuery && page.data.selectedMoment)
      params.set('moment', page.data.selectedMoment)
    mergeRoute(params, session.routeQuery)
    return $link('/tour') + '?' + params
  })
  function place(p: RoutePlace, e?: MouseEvent) {
    if (!p.space || !p.shape) return
    let at = interiorPoint(p.shape.footprint)
    const matrix = (e?.currentTarget as SVGPolygonElement | undefined)?.getScreenCTM()
    if (e && matrix) {
      const xy = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
      const chosen: Vec2 = [xy.x, xy.y]
      if (strictlyInside(chosen, p.shape.footprint)) at = chosen
    }
    selected = { space: p.space, at, heading: point?.heading ?? 0 }
  }
</script>

{#if spaces.length}
  <details open={!!back} class="walk-point">
    <summary>{fr ? 'Placer mon point de départ en 3D' : 'Choose my 3D starting point'}</summary>
    <p>
      {fr
        ? 'Touchez le plan pour choisir où commencer la visite.'
        : 'Tap the plan to choose where to begin walking.'}
    </p>
    <svg viewBox={bounds.box}>
      {#each spaces as p (p.space)}
        <polygon
          points={p.shape?.footprint.map((v) => v.join(',')).join(' ')}
          role="button"
          tabindex="0"
          aria-label={fr ? p.nameFr : p.name}
          class:chosen={point?.space === p.space}
          onclick={(event) => place(p, event)}
          onkeydown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              place(p)
            }
          }}
        >
          <title>{fr ? p.nameFr : p.name}</title>
        </polygon>
      {/each}
      {#if point}
        <g
          transform={'translate(' +
            point.at.join(' ') +
            ') rotate(' +
            (-point.heading * 180) / Math.PI +
            ') scale(' +
            bounds.r +
            ')'}
        >
          <circle r="1.15" fill="#70ecd5" /><path d="M0 -2.6 L-.8 -1.45 H.8 Z" fill="#ffda91" />
        </g>
      {/if}
    </svg>
    {#if point && room}
      <a data-hatsu-pass {href}
        >{fr ? 'Entrer ici' : 'Enter here'} · {fr ? room.nameFr : room.name} →</a
      >
    {/if}
  </details>
{/if}

<style>
  details {
    flex: none;
    margin: 0.25rem 0 1rem;
    color: var(--text-secondary);
    font-size: 0.84rem;
  }
  summary {
    cursor: pointer;
    padding: 0.6rem 0;
  }
  svg {
    width: 100%;
    height: 175px;
    background: #0b141a;
    border-radius: 0.5rem;
  }
  polygon {
    fill: #25333c;
    stroke: #adbdc5;
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
    cursor: crosshair;
  }
  polygon:is(:focus-visible, :hover, .chosen) {
    fill: #316362;
  }
  g {
    pointer-events: none;
  }
  a {
    display: block;
    padding: 0.75rem;
    color: #91f5de;
    background: #133632;
    text-align: center;
    border-radius: 0.4rem;
  }
  p {
    line-height: 1.55;
    margin-bottom: 0.6rem;
    font-size: 0.8rem;
  }
</style>
