<script lang="ts">
  import { locale } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  import { shipSession } from '../ship/shipSession.svelte'
  import { deckName } from './guidance'
  import { deckTints } from './deckPalette'
  import type { Landing, RouteAtlas } from '$lib/shipRoutes'
  import { anchorFor } from './markerProjection'
  import { deckPoint, extent } from './journey'

  let {
    atlas,
    deck,
    unit,
    guiding,
  }: { atlas: RouteAtlas; deck: string; unit: number; guiding: boolean } = $props()
  let ink = $derived(atlas.details?.[deck])

  const session = shipSession()
  let tints = $derived(deckTints(atlas.places, deck))

  function cross(target: NonNullable<Landing['target']>) {
    session.landing = { deck: target.deck, box: extent([deckPoint(target.at)]) }
    mapState.selectTier(target.deck)
  }
  function access(stair: Landing, fr: boolean) {
    const name = stair.kind === 'bulkhead' ? (fr ? 'Sas' : 'Bulkhead') : fr ? 'Escalier' : 'Stairs'
    const inferred = stair.inferred
      ? fr
        ? ' · Liaison reconstituée'
        : ' · Reconstructed link'
      : ''
    return name + ' · ' + deckName(stair.target!.deck, fr) + inferred
  }

  // Show the documented crossing first if two nearby signs compete for
  // the same touch target. Both become available as the plan is enlarged.
  let landings = $derived.by(() => {
    const visible: Landing[] = []
    const ordered = [...(ink?.stairs ?? [])].sort((a, b) => Number(a.inferred) - Number(b.inferred))
    for (const stair of ordered) {
      if (unit >= (stair.target ? 1.55 : 0.85)) continue
      const [x, y] = stair.at
      if (
        visible.some(({ at }) => Math.abs(at[0] - x) < 12 * unit && Math.abs(at[1] - y) < 12 * unit)
      )
        continue
      visible.push(stair)
    }
    return visible
  })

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
  <g class="deck-details" class:guiding>
    <g transform="translate(500 300) scale(2.857142857)">
      {#each tints as tint (tint.color)}
        <path class="zone-tint" d={tint.d} fill={tint.color} fill-opacity="0.16" />
      {/each}
      {#if ink.columns && unit < 1.15}<path class="columns" d={ink.columns} />{/if}
      {#if ink.large}<path class="fittings" d={ink.large} />{/if}
      {#if ink.fine && unit < 1}<path class="fittings fine" d={ink.fine} />{/if}
      {#if ink.fixtures && unit < 0.57}<path class="fittings fine fixtures" d={ink.fixtures} />{/if}
      {#if ink.doors && unit < 1.65}
        <path class="cut" d={ink.doors} />
        <path class="threshold" d={ink.doors} />
      {/if}
    </g>
    {#each guiding ? [] : landings as stair, i (i)}
      {@const at = deckPoint(stair.at)}
      {@const target = stair.target}
      {@const transform = 'translate(' + at.x + ' ' + at.y + ') scale(' + unit + ')'}
      {#if target}
        {@const label = access(stair, $locale === 'fr')}
        <g
          class="sign stair crossing"
          class:inferred={stair.inferred}
          {transform}
          role="button"
          tabindex="0"
          aria-label={label}
          onclick={(event) => {
            event.stopPropagation()
            cross(target)
          }}
          onkeydown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              cross(target)
            }
          }}
        >
          <title>{label}</title>
          <rect class="target" x="-17" y="-17" width="34" height="34" />
          <rect x="-12" y="-12" width="24" height="24" rx="4" />
          <path
            d={stair.kind === 'stair'
              ? 'M-8 6H-4V2H0V-2H4V-6H8'
              : 'M-7 7V-7H7V7 M-3 0H10 M6 -4L10 0 6 4'}
          />
        </g>
      {:else}
        <g class="sign stair" {transform} aria-hidden="true">
          <rect x="-9" y="-9" width="18" height="18" rx="3" />
          <path d="M-7 6H-3V2H1V-2H5V-6H8" />
        </g>
      {/if}
    {/each}
    {#each guiding ? [] : symbols as sign (sign.id)}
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
  .guiding {
    opacity: 0.55;
  }
  .columns {
    stroke: #94b1b8;
    stroke-opacity: 0.55;
    stroke-width: 0.2;
    fill: #547681;
    fill-opacity: 0.6;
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
  .crossing {
    pointer-events: all;
    cursor: pointer;
  }
  .crossing:is(:hover, :focus-visible) rect:not(.target) {
    fill: #735126;
    stroke-width: 2;
  }
  .inferred rect {
    stroke-dasharray: 3 2;
  }
  .stair rect.target {
    fill: transparent;
    stroke: none;
  }
</style>
