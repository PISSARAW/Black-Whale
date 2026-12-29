<script lang="ts">
  import type { RouteAtlas } from '$lib/shipRoutes'
  import { anchorFor } from './markerProjection'
  import { deckPoint } from './journey'

  let { atlas, deck, unit }: { atlas: RouteAtlas; deck: string; unit: number } = $props()
  let ink = $derived(atlas.details?.[deck])

  const court = 'M-10 -4 0 -10 10 -4Z M-7 -1V6 M-2 -1V6 M2 -1V6 M7 -1V6 M-10 9H10'
  const medical = 'M-3 -9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z'
  const cinema = 'M-10 -7H10V7H-10Z M-6 -7V7 M6 -7V7 M-10 -2H-6 M-10 2H-6 M6 -2H10 M6 2H10'
  const shield = 'M0 -10 9 -6V-1Q9 6 0 10Q-9 6 -9 -1V-6Z M-4 0 -1 3 4 -3'
  const signs: Record<string, string> = {
    'tier-1-supreme-court': court,
    'tier-2-ministry-of-justice': court,
    'tier-2-vip-witness-protection-area': shield,
    'tier-2-screening-room': cinema,
    'tier-3-central-hospital': medical,
    'tier-3-central-courthouse': court,
    'tier-3-central-police-station': shield,
    'tier-3-cineplex': cinema,
    'tier-5-medical-clinic': medical,
    'tier-5-warehouse': 'M-10 9V-4L0 -10 10 -4V9H-10 M-6 9V-2H6V9 M-6 2H6 M-6 6H6',
    'tier-5-central-dining-hall': 'M-9 -9V-3Q-9 2 -5 2Q-1 2 -1 -3V-9M-5 -9V10M7 10V-9Q2 -6 3 2H7',
  }
  let symbols = $derived(
    atlas.places.flatMap((p) => {
      if (p.shape?.level !== deck || !p.space || !signs[p.space]) return []
      const at = anchorFor(deck, p.space)
      if (!at) return []
      const top = Math.min(...p.shape.footprint.map((v) => deckPoint(v).y))
      const offset = (at.y - top) / unit
      if (offset < 40) return []
      return [{ id: p.space, x: at.x, y: at.y - Math.max(26 * unit, (at.y - top) * 0.51) }]
    }),
  )
</script>

{#if ink}
  <g class="deck-details" aria-hidden="true">
    <g transform="translate(500 300) scale(2.857142857)">
      {#if ink.large}<path class="fittings" d={ink.large} />{/if}
      {#if ink.fine && unit < 0.83}<path class="fittings fine" d={ink.fine} />{/if}
      {#if ink.doors && unit < 1.65}
        <path class="cut" d={ink.doors} />
        <path class="threshold" d={ink.doors} />
      {/if}
    </g>
    {#if unit < 1.3}
      {#each ink.stairs as position (position.join(','))}
        {@const at = deckPoint(position)}
        <g
          class="sign stair"
          transform={'translate(' + at.x + ' ' + at.y + ') scale(' + unit + ')'}
        >
          <rect x="-10" y="-10" width="20" height="20" rx="3" />
          <path d="M-7 6H-3V2H1V-2H5V-6H8" />
        </g>
      {/each}
    {/if}
    {#each symbols as sign (sign.id)}
      <g class="sign" transform={'translate(' + sign.x + ' ' + sign.y + ') scale(' + unit + ')'}>
        <path d={signs[sign.id]} />
      </g>
    {/each}
  </g>
{/if}

<style>
  .deck-details {
    pointer-events: none;
    fill: none;
    stroke-linejoin: round;
  }
  .fittings {
    fill: #76a5b1;
    fill-opacity: 0.2;
    stroke: #91becc;
    stroke-opacity: 0.47;
    stroke-width: 0.26;
  }
  .fine {
    stroke-width: 0.14;
  }
  .cut {
    stroke: #102732;
    stroke-width: 1.05;
  }
  .threshold {
    stroke: #e8c98b;
    stroke-width: 0.42;
  }
  .sign {
    stroke: #c7e7e7;
    stroke-width: 1.65;
    stroke-linecap: round;
  }
  .stair {
    stroke: #f3d89d;
  }
  .stair rect {
    fill: #17323a;
    stroke-width: 0.9;
  }
</style>
