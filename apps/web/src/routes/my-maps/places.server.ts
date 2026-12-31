import { readDataFile } from '$lib/server/data-files'
import { interiorPoint } from '$lib/tour/geometry'
import { deckPoint } from '$lib/components/map/journey'
import type { Space } from '@black-whale/scene-kit/tour/types'
import { isDeck } from './atlas'
import type { Place } from './places'

// Short labels for the overview scale. Keep them behind the same chapter gate
// as search results, and place them at actual room coordinates.
const captions: Record<string, [string, string]> = {
  'tier-1-king-living-quarters': ['Roi', 'King'],
  'tier-1-banquet-hall': ['Banquet', 'Banquet'],
  'tier-1-royal-residential-sector-room-1014': ['Princes', 'Princes'],
  'tier-1-vvip-recreation-hall': ['Loisirs', 'Lounge'],
  'tier-1-vip-jail': ['Prison', 'Jail'],
  'tier-1-supreme-court': ['Cour suprême', 'Supreme court'],
  'tier-1-soldiers-living-quarters-barracks-1': ['Garnison', 'Garrison'],
  'tier-1-vip-casino': ['Casino', 'Casino'],
  'tier-1-lifeboats-port': ['Canots', 'Lifeboats'],
  'tier-1-princes-burial-chamber-rotunda': ['Chambre funéraire', 'Burial chamber'],
  'tier-2-screening-room': ['Projection', 'Screening'],
  'tier-2-ministry-of-justice': ['Justice', 'Justice'],
  'tier-2-bulkhead': ['Cloison blindée', 'Bulkhead'],
  'tier-3-central-hospital': ['Hôpital', 'Hospital'],
  'tier-3-central-police-station': ['Police', 'Police'],
  'tier-3-central-courthouse': ['Tribunal', 'Court'],
  'tier-3-cineplex': ['Cinéplexe', 'Cineplex'],
  'tier-3-residential-first-class': ['1re classe', 'First class'],
  'tier-3-residential-standard': ['Cabines', 'Cabins'],
  'tier-4-xi-yu-family-office': ['Xi-Yu', 'Xi-Yu'],
  'tier-4-royal-army-conference-room': ['Conférence', 'Conference'],
  'tier-4-recycling-sewage-facilities': ['Recyclage', 'Recycling'],
  'tier-4-ei-i-family-office': ['Bureau Ei-I', 'Ei-I office'],
  'tier-5-technical-recycling': ['Recyclage', 'Recycling'],
  'tier-5-warehouse': ['Entrepôt', 'Warehouse'],
  'tier-5-medical-clinic': ['Clinique', 'Clinic'],
  'tier-5-standard-cabins': ['Cabines', 'Cabins'],
  'tier-5-area-37564': ['Zone 37564', 'Area 37564'],
}

// Only use spaces drawn in a deck's own reference frame. Local room plans
// have different origins and cannot be projected as if they were decks.
export async function placeCatalogue(filter: {
  limit: number | null
  chapters: { last: number } | null
}) {
  if (!filter.chapters || (filter.limit !== null && filter.limit < filter.chapters.last)) return []
  const { spaces } = await readDataFile<{ spaces: Space[] }>('ship/blueprint.json')
  return spaces.flatMap<Place>((s) => {
    if (!isDeck(s.tierId) || !s.locationId || s.category === 'corridor') return []
    const { x, y } = deckPoint(interiorPoint(s.footprint))
    if (x < 0 || x > 1000 || y < 0 || y > 600) return []
    return [
      {
        space: s.id,
        short: captions[s.id],
        deck: s.tierId,
        x: Math.round(x),
        y: Math.round(y),
        name: s.name,
        nameFr: s.nameFr,
      },
    ]
  })
}
