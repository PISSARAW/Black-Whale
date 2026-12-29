<script lang="ts">
  import { page } from '$app/state'
  import { locale } from '$lib/i18n'
  import { anchorFor } from './markerProjection'
  import { shipSession, type Point } from '../ship/shipSession.svelte'

  let { deck, unit, zoom }: { deck: string; unit: number; zoom: (point: Point) => void } = $props()

  const session = shipSession()
  function labelX(x: number, name: string) {
    const box = session.bounds
    if (!box) return x
    const margin = (name.length * 3.4 + 8) * unit
    return Math.max(box.x + margin, Math.min(x, box.x + box.width - margin))
  }

  // Short, hand-placed callouts for scales where the room names no longer fit.
  // Only draw locations included in this reader's catalogue.
  const callouts: Record<string, [string, string, string, number, number][]> = {
    'tier-1': [
      ['tier-1-queens-living-quarters', 'Reines', 'Queens', 298, 54],
      ['tier-1-royal-residential-sector', 'Quartiers des princes', 'Princes’ quarters', 692, 54],
      ['tier-1-banquet-hall', 'Salle du banquet', 'Banquet hall', 565, 578],
    ],
    'tier-1-b': [
      ['tier-1-soldiers-living-quarters', 'Garnison', 'Garrison', 510, 500],
      ['tier-1-supreme-court', 'Cour suprême', 'Supreme court', 795, 130],
    ],
    'tier-1-c': [
      ['tier-1-vip-casino', 'Casino', 'Casino', 330, 170],
      ['tier-1-lifeboats', 'Canots', 'Lifeboats', 800, 480],
    ],
    'tier-2': [
      ['tier-2-screening-room', 'Projection', 'Screening room', 366, 558],
      ['tier-2-ministry-of-justice', 'Justice', 'Justice', 622, 558],
    ],
    'tier-3': [
      ['tier-3-central-hospital', 'Hôpital', 'Hospital', 755, 72],
      ['tier-3-central-police-station', 'Commissariat', 'Police station', 395, 535],
    ],
    'tier-3-b': [['tier-3-residential-first-class', 'Première classe', 'First class', 270, 405]],
    'tier-3-c': [['tier-3-residential-standard', 'Cabines', 'Cabins', 280, 130]],
    'tier-4': [
      ['tier-4-central-passage', 'Passage central', 'Central passage', 315, 67],
      ['tier-4-recycling-sewage-facilities', 'Recyclage', 'Recycling', 715, 502],
    ],
    'tier-4-b': [['tier-4-ei-i-family-office', 'Bureau Ei-I', 'Ei-I office', 610, 120]],
    'tier-5': [
      ['tier-5-warehouse', 'Entrepôt', 'Warehouse', 515, 47],
      ['tier-5-medical-clinic', 'Clinique', 'Clinic', 740, 545],
    ],
    'tier-5-b': [['tier-5-standard-cabins', 'Cabines', 'Cabins', 315, 82]],
  }
  let visible = $derived(new Set((page.data.locations as { slug: string }[]).map((l) => l.slug)))
  let labels = $derived(
    (callouts[deck] ?? []).flatMap(([slug, fr, en, x, y]) => {
      const point = anchorFor(deck, slug)
      const name = $locale === 'fr' ? fr : en
      const screen = session.bounds
      if (screen && point && (point.x < screen.x || point.x > screen.x + screen.width)) return []
      return point && visible.has(slug) ? [{ slug, point, name, x: labelX(x, name), y }] : []
    }),
  )
</script>

{#each labels as item (item.slug)}
  <line class="landmark-line" x1={item.point.x} y1={item.point.y} x2={item.x} y2={item.y} />
  <g
    transform={'translate(' + item.x + ' ' + item.y + ') scale(' + unit + ')'}
    role="button"
    tabindex="0"
    aria-label={($locale === 'fr' ? 'Agrandir · ' : 'Zoom in · ') + item.name}
    onclick={() => zoom(item.point)}
    onkeydown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        zoom(item.point)
      }
    }}
  >
    <rect
      x={-item.name.length * 3.4 - 5}
      y="-16"
      height="32"
      width={item.name.length * 6.8 + 10}
      fill="transparent"
    />
    <text y="4">{item.name}</text>
  </g>
{/each}

<style>
  line {
    stroke: #dbe5e698;
    vector-effect: non-scaling-stroke;
    stroke-width: 1;
    stroke-dasharray: 2 2;
  }
  g {
    cursor: zoom-in;
    pointer-events: all;
  }
  text {
    text-anchor: middle;
    paint-order: stroke;
    stroke-width: 5px;
    stroke: #0a141b;
    stroke-linejoin: round;
    fill: #fff4db;
    font: 550 12px var(--font-sans);
  }
  g:is(:hover, :focus-visible) text {
    fill: var(--accent-gold-bright);
  }
</style>
