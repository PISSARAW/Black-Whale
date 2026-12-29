<script lang="ts">
  import { page } from '$app/state'
  import { locale } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  import { shipSession, type Point } from '../ship/shipSession.svelte'
  import { projectPin, resultPins } from './pinProjection'
  import { deckPoint, routeOnDeck } from './journey'
  import type { RouteAtlas, RoutePlace } from '$lib/shipRoutes'
  import DeckDetails from './DeckDetails.svelte'
  import DeckLandmarks from './DeckLandmarks.svelte'
  let { scale, zoom }: { scale: number; zoom: (point: Point) => void } = $props()
  const session = shipSession()
  let width = $state(0),
    height = $state(0)
  let unit = $derived(1 / Math.max(0.05, Math.min(width / 1000, height / 600) * scale))
  let deck = $derived(mapState.selectedTier)
  let atlas = $derived(page.data.routeAtlas as RouteAtlas)
  let route = $derived(session.route && deck ? routeOnDeck(session.route, deck) : null)
  let alternative = $derived(
    session.alternative && deck ? routeOnDeck(session.alternative, deck) : null,
  )
  let compact = $derived(unit > 1.3)
  let step = $derived(session.route?.step ?? -1)
  let current = $derived(route?.points[step])
  let heading = $derived(route?.segments.find((s) => s.i === step + 1)?.angle)
  let shapes = $derived(
    (atlas?.places ?? []).flatMap((p, index) =>
      p.shape && p.shape.level === deck ? [{ p, index }] : [],
    ),
  )
  function footprint(p: RoutePlace) {
    return p.shape?.footprint
      .map((v) => {
        const { x, y } = deckPoint(v)
        return x + ',' + y
      })
      .join(' ')
  }
  let pins = $derived(resultPins(session.results, session.active, { deck, unit }))
  let areas = $derived(
    mapState.selectedPerspectiveKind === 'reader' &&
      !session.pick &&
      !route &&
      !pins.length &&
      session.replay === null
      ? session.areas.filter((a) => a.deck === deck)
      : [],
  )
  function select(index: number) {
    session.pick?.(String(index))
  }
</script>

{#if mapState.currentZoomLevel !== 'LOCAL'}
  <svg
    class="map-ink"
    style:--unit={unit}
    viewBox="0 0 1000 600"
    bind:clientWidth={width}
    bind:clientHeight={height}
  >
    {#if deck && atlas && !session.pick && !areas.length && !pins.length}
      <DeckDetails {deck} {atlas} {unit} guiding={!!route} />
    {/if}
    {#if deck && compact && !session.pick && !route && !areas.length && !pins.length && !page.data.trail}
      <DeckLandmarks {deck} {unit} {zoom} />
    {/if}
    {#each areas as area (area.slug)}
      {@const point = projectPin(area, deck)}
      {#each shapes.filter(({ p }) => p.location === area.slug) as shape (shape.index)}
        <polygon
          class="area"
          points={footprint(shape.p)}
          style:fill={area.color}
          stroke={area.color}
        />
      {/each}
      {#if point}
        <g transform={'translate(' + point.x + ' ' + point.y + ') scale(' + unit + ')'}>
          <circle r="10" style:fill={area.color} stroke="#0c161b" stroke-width="2" />
          <text y="4">{area.label}</text>
        </g>
      {/if}
    {/each}
    {#if route}
      {#if alternative?.segments.length}
        <g
          class="other-route"
          role="button"
          tabindex="0"
          aria-label={$locale === 'fr' ? 'Suivre le tracé secondaire' : 'Follow secondary path'}
          onclick={(event) => {
            event.stopPropagation()
            session.switchRoute?.()
          }}
          onkeydown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              session.switchRoute?.()
            }
          }}
        >
          {#each alternative.segments as segment (segment.i)}
            <polyline class="hit" points={segment.points} />
            <polyline class="secondary" class:inferred={segment.inferred} points={segment.points} />
          {/each}
        </g>
      {/if}
      {#each route.segments as segment (segment.i)}
        <polyline class="road" points={segment.points} />
      {/each}
      {#each route.segments as segment (segment.i)}
        <polyline
          class="journey"
          class:inferred={segment.inferred}
          class:passed={segment.i <= step}
          points={segment.points}
        />
      {/each}
      {#each route.points as p, i (i)}
        {@const stop = session.route?.stops?.indexOf(i) ?? -1}
        {#if p && (i === 0 || i === route.points.length - 1 || stop >= 0)}
          <g transform={'translate(' + p.x + ' ' + p.y + ') scale(' + unit + ')'}>
            <circle
              class="route-marker"
              r="12"
              fill={stop >= 0 ? '#f9f4e8' : i ? '#ffcd70' : '#71edce'}
              stroke="#051916"
              stroke-width="2"
            />
            <text y="4">{stop >= 0 ? stop + 1 : i ? 'B' : 'A'}</text>
          </g>
        {/if}
      {/each}
      {#if current}
        <g transform={'translate(' + current.x + ' ' + current.y + ') scale(' + unit + ')'}>
          {#if step === 0 || step === route.points.length - 1}
            <circle class="waypoint" r="16" />
          {:else}
            <circle class="here" r="9" />
            {#if heading != null}
              <path
                class="bearing"
                transform={'rotate(' + heading + ')'}
                d="M-5 -5L7 0 -5 5 -3 0Z"
              />
            {/if}
          {/if}
        </g>
      {/if}
    {/if}
    {#each pins as pin (pin.x + '-' + pin.y)}
      <g
        class="result-pin"
        class:active={pin.active}
        transform={'translate(' +
          pin.x +
          ' ' +
          pin.y +
          ') scale(' +
          (compact && !pin.active ? unit * 0.85 : unit) +
          ')'}
      >
        <path d="M0 0 Q-12 -12 -12 -19 A12 12 0 1 1 12 -19 Q12 -12 0 0Z" />
        <text y="-15">{pin.count > 1 ? '×' + pin.count : pin.number}</text>
      </g>
    {/each}
    {#if session.pick}
      {#each shapes.filter(({ p }) => !p.transit) as { p, index } (index)}
        <polygon
          class="pick-space"
          points={footprint(p)}
          role="button"
          tabindex="0"
          aria-label={($locale === 'fr' ? 'Choisir ' : 'Choose ') +
            ($locale === 'fr' ? p.nameFr : p.name)}
          onclick={(e) => {
            e.stopPropagation()
            select(index)
          }}
          onkeydown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              select(index)
            }
          }}
        >
          <title>{$locale === 'fr' ? p.nameFr : p.name}</title>
        </polygon>
      {/each}
    {/if}
  </svg>
{/if}

<style>
  svg.map-ink {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 9;
    pointer-events: none;
    overflow: visible;
  }
  .road,
  .journey,
  .waypoint,
  .area,
  .pick-space {
    stroke-width: calc(1.5px * var(--unit));
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .area {
    fill-opacity: 0.32;
  }
  .road {
    pointer-events: none;
    stroke: #052723;
    stroke-width: calc(7px * var(--unit));
  }
  .journey {
    stroke: #69f1cf;
    stroke-width: calc(3.5px * var(--unit));
  }
  .other-route {
    fill: none;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .secondary {
    stroke: #adbed4;
    stroke-width: calc(3px * var(--unit));
  }
  .other-route:is(:hover, :focus-visible) .secondary {
    stroke: #fff3da;
  }
  .hit {
    stroke: transparent;
    pointer-events: stroke;
    cursor: pointer;
    stroke-width: calc(16px * var(--unit));
  }
  .journey.inferred,
  .secondary.inferred {
    stroke-dasharray: calc(9px * var(--unit)) calc(4px * var(--unit));
  }
  .journey.passed {
    stroke: #6f989a;
  }
  .bearing {
    fill: #092924;
  }
  .here {
    fill: #71edce;
    stroke: #0c2b2c;
    stroke-width: 1.75;
  }
  .waypoint {
    stroke: #fff9de;
    stroke-width: 2px;
  }
  .pick-space {
    fill: #68ddbd20;
    stroke: #77d4bc;
    stroke-width: calc(1px * var(--unit));
    pointer-events: all;
    cursor: crosshair;
  }
  .pick-space:hover,
  .pick-space:focus-visible {
    fill: #68ddbd99;
  }
  .result-pin path {
    fill: #92efe0;
    stroke: #081315;
    stroke-width: 1.75;
  }
  .result-pin.active path {
    fill: #ffce66;
    stroke: #fff3dd;
  }
  text {
    text-anchor: middle;
    fill: #0a1a1b;
    font: 700 11px var(--font-sans);
  }
</style>
