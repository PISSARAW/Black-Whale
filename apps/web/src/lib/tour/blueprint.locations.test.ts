import { describe, expect, it } from 'vitest'
import locationCatalog from '../../../../../data/locations/locations.json'
import {
  blueprint,
  buildShip,
  ceilingOf,
  spaceAt,
  spaceForLocation,
  spawnFacing,
  spawnPoint,
} from './blueprint'
import { pointInPolygon } from './geometry'
import type { Provenance } from '@black-whale/scene-kit/tour/types'

const ship = buildShip()

/**
 * Catalogue entries that are not rooms: the ship, the tiers, the zones that
 * hold rooms rather than being one, the unresolved aboard-ship sentinel, and
 * the one location that is not aboard.
 * Nothing here is something the visitor walks into.
 */
const CONTAINERS = new Set([
  'black-whale-1',
  'black-whale-unknown',
  'zodiac-hq',
  'tier-1',
  'tier-2',
  'tier-3',
  'tier-4',
  'tier-5',
  'tier-1-queens-living-quarters',
  'tier-1-royal-residential-sector',
  'tier-3-political-ward',
])

describe('the link back to the catalogue', () => {
  const catalogIds = new Set((locationCatalog as Array<{ id: string }>).map((entry) => entry.id))

  it('only points at locations that exist', () => {
    const dangling = blueprint.spaces
      .filter((space) => space.locationId !== null && !catalogIds.has(space.locationId))
      .map((space) => `${space.id} → ${space.locationId}`)
    expect(dangling).toEqual([])
  })

  it('reconstructs every room the catalogue places aboard the ship', () => {
    const containers = CONTAINERS
    const reconstructed = new Set(
      blueprint.spaces.map((space) => space.locationId).filter(Boolean) as string[],
    )
    const missing = (locationCatalog as Array<{ id: string }>)
      .map((entry) => entry.id)
      .filter((id) => !containers.has(id) && !reconstructed.has(id))

    expect(missing).toEqual([])
  })

  it('marks as inferred everything the manga does not show', () => {
    for (const space of blueprint.spaces) {
      if (space.provenance !== 'inferred') continue
      expect(space.source, `${space.id} claims a source it should not have`).not.toMatch(/^Ch\./)
    }
  })

  /**
   * What the reconstruction invented may not lean on evidence.
   *
   * `inferred` means nothing draws it, so an inferred source that cites a
   * chapter or a plan is citing evidence for a space that has none — and the
   * badge and the source then say opposite things about the same room. The
   * rule is checked in both languages and across all four sourced
   * collections, because a claim is a claim wherever it is stored.
   */
  it('never cites a chapter or a plan in anything it calls reconstructed', () => {
    const chapter = /\bch(?:ap)?\.\s*\d/i
    // `plan` reads the same in both languages, which is what makes the rule
    // cheap: an inferred source says what nothing shows, in other words.
    const plan = /\bplans?\b/i
    const claims: string[] = []

    const check = (id: string, source: string, sourceFr: string) => {
      for (const [language, text] of [
        ['en', source],
        ['fr', sourceFr],
      ] as const) {
        if (chapter.test(text)) claims.push(`${id} (${language}) cites a chapter`)
        if (plan.test(text)) claims.push(`${id} (${language}) cites a plan`)
      }
    }

    for (const tier of blueprint.tiers) {
      if (tier.provenance === 'inferred') check(`tier ${tier.id}`, tier.source, tier.sourceFr)
    }
    for (const space of blueprint.spaces) {
      if (space.provenance === 'inferred') check(space.id, space.source, space.sourceFr)
    }
    for (const structure of blueprint.structures) {
      if (structure.provenance === 'inferred') {
        check(`structure ${structure.id}`, structure.source, structure.sourceFr)
      }
    }
    for (const connection of blueprint.links) {
      if (connection.provenance === 'inferred') {
        check(`${connection.from} → ${connection.to}`, connection.source, connection.sourceFr)
      }
    }

    expect(claims).toEqual([])
  })

  /**
   * A bed a plan draws cannot stand in a room no plan draws.
   *
   * The rooms and the solids in them are sourced separately, which is right —
   * a panel furnishes a room the cross-section only boxes. But it runs one way
   * only: evidence for what is *in* a room is evidence the room is there, so a
   * solid better sourced than its room means one of the two badges is wrong.
   * The one exception is a panel standing something in a room a plan draws,
   * which is the ordinary case the split exists for.
   */
  it('never stands a solid on better evidence than the room it stands in', () => {
    const rank: Record<Provenance, number> = { inferred: 0, map: 1, plan: 2, panel: 3 }
    const contradictions: string[] = []

    for (const structure of blueprint.structures) {
      const room = blueprint.spaces.find((space) => space.id === structure.spaceId)!
      if (rank[structure.provenance] <= rank[room.provenance]) continue
      // A panel furnishing a room the plans draw is the split working.
      if (structure.provenance === 'panel' && room.provenance === 'plan') continue
      contradictions.push(
        `${structure.id} is ${structure.provenance} in ${room.id}, which is ${room.provenance}`,
      )
    }

    expect(contradictions).toEqual([])
  })

  /**
   * An interior is the inside of one room, so it is on that room's deck.
   *
   * The elevation is what the crossing between the two is measured from, and a
   * lifeboat filed at sea level while its bay is seventy-two metres up turns
   * stepping through a door into a four-deck fall on the read-out.
   */
  it('stands every interior at the elevation of the deck its room is on', () => {
    for (const tier of blueprint.tiers) {
      if (tier.kind !== 'interior') continue
      const room = blueprint.spaces.find((space) => space.id === tier.parentSpaceId)!
      const deck = blueprint.tiers.find((candidate) => candidate.id === room.tierId)!
      expect(tier.elevation, `${tier.id} is not on the level of ${room.id}`).toBe(deck.elevation)
    }
  })

  it('sources every space it does claim as canon', () => {
    for (const space of blueprint.spaces) {
      if (space.provenance === 'inferred') continue
      expect(space.source.length, `${space.id} has no source`).toBeGreaterThan(8)
    }
  })

  // `/tour/sources` publishes these strings as the account of the whole
  // reconstruction. A source left untranslated would read as an English
  // footnote on a French page, which is exactly the sort of unexplained
  // surface the page exists to remove.
  it('states every source and every reason in both languages', () => {
    for (const tier of blueprint.tiers) {
      expect(tier.sourceFr.trim(), `${tier.id} has no French source`).not.toBe('')
      expect(tier.sourceFr, `${tier.id} was not translated`).not.toBe(tier.source)
    }
    for (const space of blueprint.spaces) {
      expect(space.sourceFr.trim(), `${space.id} has no French source`).not.toBe('')
      expect(space.sourceFr, `${space.id} was not translated`).not.toBe(space.source)
    }
    for (const connection of blueprint.links) {
      const id = `${connection.from} → ${connection.to}`
      expect(connection.sourceFr.trim(), `${id} has no French source`).not.toBe('')
      expect(connection.sourceFr, `${id} was not translated`).not.toBe(connection.source)
    }
    for (const wall of [...blueprint.seals, ...blueprint.doors]) {
      const id = `${wall.a} | ${wall.b}`
      expect(wall.reasonFr.trim(), `${id} has no French reason`).not.toBe('')
      expect(wall.reasonFr, `${id} was not translated`).not.toBe(wall.reason)
    }
  })

  // The same source told two ways is two claims to check instead of one.
  it('phrases one source one way, in each language', () => {
    const byEnglish = new Map<string, Set<string>>()
    for (const space of blueprint.spaces) {
      const translations = byEnglish.get(space.source) ?? new Set<string>()
      translations.add(space.sourceFr)
      byEnglish.set(space.source, translations)
    }
    for (const [english, translations] of byEnglish) {
      expect(
        [...translations],
        `"${english}" is translated ${translations.size} ways`,
      ).toHaveLength(1)
    }
  })
})

/**
 * `/ship` offers to walk the room it has selected. The offer is only honest if
 * every room the map can select resolves to a space the walk can open at, so
 * the bridge is tested rather than hoped for.
 */
describe('walking there from the map', () => {
  it('finds a space for every location the map can select', () => {
    const dangling = (locationCatalog as Array<{ id: string }>)
      .map((entry) => entry.id)
      .filter((id) => !CONTAINERS.has(id))
      .filter((id) => spaceForLocation(ship, id) === null)
    expect(dangling).toEqual([])
  })

  it('opens at the room on the deck rather than inside its interior', () => {
    // The apartment claims its box on the deck and all seven rooms behind the
    // door. The box is the one you would come to.
    expect(spaceForLocation(ship, 'tier-1-royal-residential-sector-room-1004')?.id).toBe(
      'tier-1-royal-residential-sector-room-1004',
    )
    // And on the deck of the tier that carries it: the fifth-class cabins are
    // a floor above the dining hall and the hangar door, not beside them.
    expect(spaceForLocation(ship, 'tier-5-standard-cabins')?.tierId).toBe('tier-5-b')
  })

  it('offers nothing for a location the reconstruction does not hold', () => {
    expect(spaceForLocation(ship, 'zodiac-hq')).toBeNull()
    expect(spaceForLocation(ship, null)).toBeNull()
  })
})

describe('placing the visitor', () => {
  it('spawns inside the space it was asked for', () => {
    for (const space of blueprint.spaces) {
      const point = spawnPoint(space)
      expect(pointInPolygon(point, space.footprint), `${space.id} spawns outside itself`).toBe(true)
    }
  })

  it('resolves a point back to the space it stands in', () => {
    const plan = ship.plans.get('tier-1')!
    const banquet = ship.spaces.get('tier-1-banquet-hall')!
    expect(spaceAt(plan, spawnPoint(banquet))?.id).toBe('tier-1-banquet-hall')
  })

  it('resolves nothing out beyond the hull', () => {
    expect(spaceAt(ship.plans.get('tier-1')!, [10_000, 10_000])).toBeNull()
  })
})

describe('ceilings', () => {
  it('falls back to the tier when a space does not set one', () => {
    const tier = ship.tiers.find((candidate) => candidate.id === 'tier-1')!
    const corridor = ship.spaces.get('tier-1-main-corridor')!
    expect(corridor.ceiling).toBeNull()
    expect(ceilingOf(corridor, tier)).toBe(tier.ceiling)
  })

  it('lets a hall stand taller than its deck', () => {
    const tier = ship.tiers.find((candidate) => candidate.id === 'tier-1')!
    const banquet = ship.spaces.get('tier-1-banquet-hall')!
    expect(ceilingOf(banquet, tier)).toBeGreaterThan(tier.ceiling)
  })
})

describe('spawnFacing', () => {
  const ship2 = buildShip()

  it('looks down the long axis of a hall, away from the near end', () => {
    const banquet = ship2.spaces.get('tier-1-banquet-hall')!
    const at = spawnPoint(banquet)
    const yaw = spawnFacing(banquet, at)

    // Step forward along the bearing and stay inside the room.
    const ahead: [number, number] = [at[0] - Math.sin(yaw) * 5, at[1] - Math.cos(yaw) * 5]
    expect(pointInPolygon(ahead, banquet.footprint)).toBe(true)
  })

  it('gives a bearing that keeps the visitor inside every space it is asked about', () => {
    for (const space of blueprint.spaces) {
      const at = spawnPoint(space)
      const yaw = spawnFacing(space, at)
      const ahead: [number, number] = [at[0] - Math.sin(yaw) * 0.5, at[1] - Math.cos(yaw) * 0.5]
      expect(pointInPolygon(ahead, space.footprint), `${space.id} faces a wall`).toBe(true)
    }
  })
})
