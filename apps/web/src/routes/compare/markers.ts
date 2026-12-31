import type { PageData } from './$types'
import { displayName } from '$lib/utils/displayNames'
import type { Locale } from '$lib/i18n'
type World = NonNullable<PageData['worldState']>
type Location = World['locations'][number]
type Presence = World['presences'][number]
export interface MapMarker {
  id: string
  bodyId: string
  subjectId: string
  name: string
  tier: string | null
  zone: string
  x: number
  y: number
  certainty: string
}

const locationCoordinates: Record<string, Record<string, { x: number; y: number }>> = {
  'tier-1': {
    'king-quarters': { x: 475, y: 160 },
    'princes-burial-chamber': { x: 475, y: 110 },
    'banquet-hall': { x: 475, y: 260 },
    'vvip-living-quarters': { x: 290, y: 380 },
    'queens-living-quarters': { x: 290, y: 470 },
    'soldiers-living-quarters': { x: 290, y: 530 },
    casino: { x: 400, y: 400 },
    cineplex: { x: 600, y: 350 },
    'central-dining-hall': { x: 600, y: 450 },
    'observation-deck': { x: 700, y: 200 },
    'royal-army-office': { x: 700, y: 400 },
    'general-cabins': { x: 700, y: 500 },
    'central-police-station': { x: 500, y: 500 },
    'central-courthouse': { x: 500, y: 450 },
    'heilly-processing': { x: 350, y: 500 },
  },
  'tier-2': {
    'vip-guest-rooms': { x: 300, y: 200 },
    'entertainment-district': { x: 500, y: 250 },
    'shopping-arcade': { x: 700, y: 200 },
    'restaurant-row': { x: 500, y: 350 },
    'military-barracks': { x: 200, y: 400 },
    'security-center': { x: 400, y: 450 },
    'detention-facility': { x: 200, y: 500 },
  },
  'tier-3': {
    'medical-district': { x: 300, y: 250 },
    'tier-3-medical-district': { x: 300, y: 250 },
    'research-labs': { x: 500, y: 200 },
    'processing-plants': { x: 700, y: 200 },
    'waste-management': { x: 200, y: 400 },
    'power-station': { x: 400, y: 400 },
    'water-treatment': { x: 600, y: 400 },
    'storage-warehouses': { x: 500, y: 500 },
  },
  'tier-4': {
    'crew-quarters': { x: 250, y: 150 },
    'maintenance-bays': { x: 450, y: 200 },
    'cargo-holds': { x: 700, y: 250 },
    'engineering-section': { x: 400, y: 350 },
    'propulsion-systems': { x: 600, y: 350 },
    'life-support': { x: 300, y: 450 },
    'navigation-center': { x: 500, y: 450 },
    'communication-hub': { x: 700, y: 450 },
  },
  'tier-5': {
    'lower-decks': { x: 300, y: 200 },
    'storage-tanks': { x: 500, y: 150 },
    'waste-holding': { x: 200, y: 300 },
    'recycling-facility': { x: 400, y: 300 },
    'emergency-generators': { x: 600, y: 300 },
    'structural-support': { x: 300, y: 400 },
    'ballast-tanks': { x: 500, y: 400 },
    'docking-bays': { x: 700, y: 400 },
  },
}

function hashToUnit(input: string) {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash % 1000) / 1000
}

function coordinates(tier: string | null, location: Location | undefined, id: string) {
  const point = tier && location ? locationCoordinates[tier]?.[location.slug] : undefined
  if (point) return point
  const base = hashToUnit(id || 'unknown')
  return { x: 220 + base * 560, y: 160 + (1 - base) * 280 }
}

function identity(world: World, presence: Presence, locale: Locale) {
  const body = world.bodies.find((item) => item.id === presence.entityId)
  const owner = body ? world.characters.find((item) => item.id === body.originalCharacterId) : null
  const bodyId = body?.id || presence.entityId
  const name = displayName(owner?.canonicalName || body?.label, locale) || presence.entityId
  return { bodyId, subjectId: owner?.id || bodyId, name }
}

export function projectMarkers(
  world: PageData['worldState'],
  locale: Locale,
  unknownLocation: string,
) {
  if (!world) return []
  const byLocation = new Map(world.locations.map((location) => [location.id, location]))
  function resolveTier(location: Location) {
    let current: Location | null | undefined = location
    let depth = 0
    while (current && depth < 8) {
      if (current.type === 'TIER') return current.slug
      current = current.parentLocationId ? byLocation.get(current.parentLocationId) : null
      depth += 1
    }
    return null
  }

  return world.presences.map((presence) => {
    const location = presence.locationId ? byLocation.get(presence.locationId) : undefined
    const tier = location ? resolveTier(location) : null
    return {
      id: presence.entityId,
      ...identity(world, presence, locale),
      locationName: location?.name || unknownLocation,
      tier,
      zone: location?.slug || '',
      ...coordinates(tier, location, presence.entityId),
      certainty: presence.certainty || 'UNKNOWN',
    }
  })
}
