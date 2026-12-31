import { LocationType, type PrismaClient } from '@prisma/client'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

// ──────────────────────────────────────────────
// Helper: Map JSON zoneType to Prisma LocationType
// ──────────────────────────────────────────────
function mapZoneTypeToLocationType(zoneType: string): LocationType {
  const mapping: Record<string, LocationType> = {
    ship: LocationType.SHIP,
    tier: LocationType.TIER,
    public: LocationType.ZONE,
    administrative: LocationType.ZONE,
    residential: LocationType.ZONE,
    quarters: LocationType.ROOM,
    infrastructure: LocationType.CORRIDOR,
    mafia: LocationType.ZONE,
    medical: LocationType.ZONE,
    prison: LocationType.ROOM,
    military: LocationType.ZONE,
    corridor: LocationType.CORRIDOR,
    zone: LocationType.ZONE,
    room: LocationType.ROOM,
    UNKNOWN: LocationType.UNKNOWN,
  }
  return mapping[zoneType?.toLowerCase() || ''] || LocationType.UNKNOWN
}

// ──────────────────────────────────────────────
// Helper: Generate mapElementId from location ID
// ──────────────────────────────────────────────
function generateMapElementId(id: string): string | undefined {
  const mapping: Record<string, string> = {
    'black-whale-1': 'black-whale-overview',
    'black-whale': 'black-whale-overview',
    'tier-1': 'tier-1-svg',
    'tier-2': 'tier-2-svg',
    'tier-3': 'tier-3-svg',
    'tier-4': 'tier-4-svg',
    'tier-5': 'tier-5-svg',
    'tier-1-royal-residential-sector-room-1014': 'room-1014-svg',
    'tier-1-royal-residential-sector-room-1001': 'room-1001-svg',
    'tier-1-vvip': 'tier-1-vvip-zone',
    'tier-1-royal-residential-sector': 'tier-1-royal-residential-svg',
    'tier-3-medical-district': 'tier-3-medical-svg',
  }
  return mapping[id] || `${id}-svg`
}

export async function seedLocations(
  prisma: PrismaClient,
  events: { boarding: string; assembly: string },
) {
  console.log('Seeding Locations from V2 detailed data...')

  // Read locations from JSON file
  const locationsFilePath = resolve(process.cwd(), 'prisma', 'locations.json')
  const locationsData = JSON.parse(await readFile(locationsFilePath, 'utf-8')) as Array<{
    id: string
    name: string
    parentLocationId: string | null
    deck: number | null
    zoneType: string
    description: string
    entrances: string[]
    exits: string[]
  }>

  // Create a map from JSON id to Prisma Location for parent resolution
  const locationMap: Map<string, { id: string; slug: string }> = new Map()

  // First pass: create all locations
  for (const loc of locationsData) {
    const locationType = mapZoneTypeToLocationType(loc.zoneType)
    const mapElementId = generateMapElementId(loc.id)

    // Determine firstVisibleEventId based on tier/deck
    let firstVisibleEventId = events.boarding // Default: visible at boarding
    if (loc.id === 'zodiac-hq') {
      firstVisibleEventId = events.assembly // Zodiac HQ visible earlier
    }

    const slug = loc.id.replace(/[^a-zA-Z0-9-]/g, '-').toLowerCase()

    const created = await prisma.location.create({
      data: {
        slug,
        name: loc.name,
        type: locationType,
        parentLocationId: null, // Will be set in second pass
        mapElementId,
        firstVisibleEventId,
      },
    })

    locationMap.set(loc.id, { id: created.id, slug: created.slug })
  }

  // Second pass: set parent relationships
  for (const loc of locationsData) {
    const current = locationMap.get(loc.id)
    if (!current) continue

    if (loc.parentLocationId && loc.parentLocationId !== 'null') {
      const parent = locationMap.get(loc.parentLocationId)
      if (parent) {
        await prisma.location.update({
          where: { id: current.id },
          data: { parentLocationId: parent.id },
        })
      }
    }
  }

  return keyLocations(locationMap)
}

function keyLocations(locationMap: Map<string, { id: string; slug: string }>) {
  const zodiacHQ = locationMap.get('zodiac-hq')
  const blackWhale = locationMap.get('black-whale-1') || locationMap.get('black-whale')
  const tier1 = locationMap.get('tier-1')
  const tier3 = locationMap.get('tier-3')
  const medicalDistrict =
    locationMap.get('tier-3-medical-district') || locationMap.get('tier-3-central-hospital')
  const room1014 =
    locationMap.get('tier-1-royal-residential-sector-room-1014') ||
    locationMap.get('tier-1-vvip-room-1014')
  const room1001 =
    locationMap.get('tier-1-royal-residential-sector-room-1001') ||
    locationMap.get('tier-1-vvip-room-1001')

  if (!blackWhale || !zodiacHQ || !tier1 || !tier3) {
    throw new Error('Required locations not found in seed data')
  }

  return { zodiacHQ, medicalDistrict, room1014, room1001 }
}
