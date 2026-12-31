import { checkLayout } from './blueprintLayoutChecks'
import { checkStructures } from './blueprintStructureChecks'
import { checkRoutes } from './blueprintRouteChecks'
import { blueprint } from '@black-whale/scene-kit/tour/shipLayout'
import { cineplexHallDoorOverrides } from './cineplexHallLayout'
import { cineplexWalkStructures } from './cineplexWalkStructures'
import { columnsForRooms } from './roomColumns'
import {
  deriveDoorways,
  doorJambs,
  longestSharedWall,
  sealKey,
  polygonArea,
  pointInPolygon,
  blocksTheFloor,
  structureWalls,
  wallSegments,
} from './geometry'
import {
  type Blueprint,
  type DoorOverride,
  type Doorway,
  type Link,
  type Seal,
  type Space,
  type Structure,
  type Tier,
  type Vec2,
  type WallSegment,
} from '@black-whale/scene-kit/tour/types'

/**
 * Reads `data/ship/blueprint.json` into the indexed form the tour walks, and
 * states the invariants the reconstruction has to hold.
 *
 * The validator is not decoration. The blueprint is meant to be hand-edited,
 * doorways are derived from geometry rather than declared, and a footprint
 * nudged by two metres can silently seal a room off. `validateBlueprint` turns
 * that into a failing test instead of a room nobody can reach.
 */
export { blueprint, ceilingOf } from '@black-whale/scene-kit/tour/shipLayout'
export { spawnFacing, spawnPoint } from './spawn'
/** One deck, resolved: its spaces, the doorways between them, its walls. */
export interface TierPlan {
  tier: Tier
  spaces: Space[]
  doorways: Doorway[]
  /** Room walls and column faces alike: everything the visitor bumps into. */
  walls: WallSegment[]
  /** Column centres, by space id, for the renderer to raise pillars on. */
  columns: Map<string, Vec2[]>
  /** The solids standing on this level: springs, coffins, stages. */
  structures: Structure[]
  /**
   * The pairs on this level whose opening is placed by hand rather than derived
   * from the shared wall, keyed by `sealKey`.
   *
   * Everything else about a doorway follows from geometry, which is what makes
   * an unreachable room a test failure. These are the exceptions, and an
   * exception is a claim about the ship — so the walk can show which openings
   * it authored instead of leaving them indistinguishable from the derived ones.
   */
  declared: Set<string>
  /**
   * The stretch of wall each seal keeps blind, resolved on this level.
   *
   * A seal is stored as a pair of rooms; the wall it applies to is derived, the
   * same way a doorway is. Resolving it here is what lets a blind wall be shown
   * as one, with the reason it was declared for.
   */
  blind: BlindWall[]
}

/** A wall two rooms share with nothing through it, and why. */
export interface BlindWall {
  seal: Seal
  start: Vec2
  end: Vec2
}

export interface Ship {
  blueprint: Blueprint
  /** Every level: the decks, plus the interiors drawn at their own scale. */
  tiers: Tier[]
  /** The decks alone, in the order the cross-section stacks them. */
  decks: Tier[]
  spaces: Map<string, Space>
  plans: Map<string, TierPlan>
  links: Link[]
  seals: Seal[]
  doors: DoorOverride[]
  structures: Structure[]
  /** Space id → the spaces it opens onto, across doorways and vertical links. */
  adjacency: Map<string, string[]>
}

/**
 * Where the floor of a space actually is, in world metres.
 *
 * A deck is one plane wherever nothing says otherwise, so this is the tier's
 * elevation for all but a handful of rooms. Where a panel draws a room in two
 * levels, the lower one carries the step in `floor` and everything that reads a
 * floor — the geometry, the light, the visitor's own eyes — reads it from here
 * rather than from the deck.
 */
export function floorOf(space: Space, tier: Tier): number {
  return tier.elevation + (space.floor ?? 0)
}

function authoredOpenings(source: Blueprint, spaces: Ship['spaces']) {
  const authoredDoors = [...(source.doors ?? [])]
  const authoredDoorKeys = new Set(authoredDoors.map((door) => sealKey(door.a, door.b)))
  for (const door of cineplexHallDoorOverrides()) {
    const applies = spaces.has(door.a) && spaces.has(door.b)
    if (applies && !authoredDoorKeys.has(sealKey(door.a, door.b))) authoredDoors.push(door)
  }
  const overrides = new Map<string, DoorOverride>(
    authoredDoors.map((door) => [sealKey(door.a, door.b), door]),
  )
  return { overrides, authoredDoors }
}
function blindWalls(source: Blueprint, spaces: Ship['spaces'], tier: Tier) {
  const blind: BlindWall[] = []
  for (const seal of source.seals ?? []) {
    const a = spaces.get(seal.a)
    const b = spaces.get(seal.b)
    if (!a || !b || a.tierId !== tier.id) continue
    const shared = longestSharedWall(a.footprint, b.footprint)
    if (!shared) continue
    const { a1, unit, from, to } = shared
    blind.push({
      seal,
      start: [a1[0] + unit[0] * from, a1[1] + unit[1] * from],
      end: [a1[0] + unit[0] * to, a1[1] + unit[1] * to],
    })
  }
  return blind
}
export function buildShip(source: Blueprint = blueprint): Ship {
  const tiers = source.tiers
  const spaces = new Map(source.spaces.map((space) => [space.id, space]))
  const plans = new Map<string, TierPlan>()
  const adjacency = new Map<string, string[]>()
  const sealed = new Set((source.seals ?? []).map((seal) => sealKey(seal.a, seal.b)))
  const { overrides, authoredDoors } = authoredOpenings(source, spaces)
  const connect = (from: string, to: string) => {
    const existing = adjacency.get(from)
    if (existing) existing.push(to)
    else adjacency.set(from, [to])
  }

  const allStructures = cineplexWalkStructures(source.structures ?? [])
  function buildPlan(tier: Tier) {
    const tierSpaces = source.spaces.filter((space) => space.tierId === tier.id)
    const onThisTier = new Set(tierSpaces.map((space) => space.id))
    const doorways = deriveDoorways(tierSpaces, { sealed, overrides })
    const walls = tierSpaces.flatMap((space) => wallSegments(space, doorways))

    // The cheeks of every opening. `wallSegments` has just cut the gaps; this is
    // what stands in them, and it is in the collision list for the same reason a
    // coffin's faces are — the doorway pass in `mesh.ts` draws exactly these.
    for (const door of doorways) walls.push(...doorJambs(door))

    const columns = columnsForRooms(tierSpaces, walls)

    // A structure's faces join the room's own walls, so the collision test and
    // the renderer read one list and cannot disagree about what is solid —
    // except for what is hung above head height, which is drawn where it hangs
    // and walked under rather than around.
    const structures = allStructures.filter((structure) => onThisTier.has(structure.spaceId))
    for (const structure of structures) {
      if (blocksTheFloor(structure)) walls.push(...structureWalls(structure))
    }

    // What the walk authored on this level, resolved once so it can be shown
    // rather than merely obeyed: the openings placed by hand, and the stretch
    // of wall each seal keeps blind.
    const declared = new Set(
      doorways.map((door) => sealKey(door.a, door.b)).filter((key) => overrides.has(key)),
    )

    const blind = blindWalls(source, spaces, tier)
    plans.set(tier.id, {
      tier,
      spaces: tierSpaces,
      doorways,
      walls,
      columns,
      structures,
      declared,
      blind,
    })

    for (const space of tierSpaces) if (!adjacency.has(space.id)) adjacency.set(space.id, [])
    for (const door of doorways) {
      connect(door.a, door.b)
      connect(door.b, door.a)
    }
  }

  for (const tier of tiers) buildPlan(tier)
  for (const link of source.links) {
    connect(link.from, link.to)
    connect(link.to, link.from)
  }

  return {
    blueprint: source,
    tiers,
    decks: tiers.filter((tier) => tier.kind === 'deck'),
    spaces,
    plans,
    links: source.links,
    seals: source.seals ?? [],
    doors: authoredDoors,
    structures: allStructures,
    adjacency,
  }
}

/**
 * The ship, built once and handed out.
 *
 * `buildShip` derives every doorway on every level from the walls the rooms
 * share, cuts the openings out of those walls, lays the column grids and folds
 * in what stands in the rooms: some eighteen milliseconds warm, and four to six
 * times that on a phone. It was being called from the top of two page
 * components, and a Svelte component's script runs once per instance — so the
 * ship was derived again on the server for every request, again in the browser
 * on hydration, and again every time the visitor navigated back to `/tour`.
 *
 * Nothing mutates a `Ship`: the techniques in `$lib/tour/hatsu` return new
 * plans rather than editing these, which is what makes sharing one safe.
 */
let shared: Ship | null = null

export function theShip(): Ship {
  shared ??= buildShip()
  return shared
}

/** The deck a level belongs to: itself, or the deck its room stands on. */
export function deckOf(ship: Ship, tierId: string): Tier | null {
  const tier = ship.tiers.find((candidate) => candidate.id === tierId)
  if (!tier) return null
  if (tier.kind === 'deck') return tier
  const parent = tier.parentSpaceId ? ship.spaces.get(tier.parentSpaceId) : null
  return parent ? (ship.tiers.find((candidate) => candidate.id === parent.tierId) ?? null) : null
}

export { crossingsOn, type Crossing } from './crossings'

/** The space a point falls in on a given tier, or `null` out in the hull. */
export function spaceAt(plan: TierPlan, point: Vec2): Space | null {
  return plan.spaces.find((space) => pointInPolygon(point, space.footprint)) ?? null
}

/**
 * The space to drop the visitor into when they arrive on a deck.
 *
 * A tour that opens in a service corridor tells you nothing, so this prefers a
 * public room — the banquet hall, the screening room, the observation deck —
 * then whatever a panel actually shows, and only then falls back on size.
 */
export function entrySpace(plan: TierPlan): Space {
  const largest = (candidates: Space[]) =>
    candidates.reduce((best, space) =>
      polygonArea(space.footprint) > polygonArea(best.footprint) ? space : best,
    )

  const publicRooms = plan.spaces.filter((space) => space.category === 'public')
  if (publicRooms.length) return largest(publicRooms)

  const shown = plan.spaces.filter((space) => space.provenance === 'panel')
  if (shown.length) return largest(shown)

  return largest(plan.spaces)
}

/**
 * The room to walk into for a catalogued location — the bridge from `/ship` to
 * `/tour`.
 *
 * The map answers who is where and the walk answers how the ship is built, and
 * the two have deliberately never shared state: nothing about a chapter or a
 * passenger gets into the reconstruction. A link is not shared state, though.
 * This is the whole of it — a location id in, the space to open the walk at out
 * — so `/ship` can offer to go there on foot without the walk learning anything.
 *
 * A location may claim several spaces: the apartment claims its box on the deck
 * and all seven rooms of its interior. The one to arrive in is the box, because
 * that is the door you would come to; failing that, the largest.
 */
export function spaceForLocation(ship: Ship, locationId: string | null): Space | null {
  if (!locationId) return null
  const kindOf = (space: Space) =>
    ship.tiers.find((tier) => tier.id === space.tierId)?.kind ?? 'interior'

  const exact = ship.blueprint.spaces.filter((space) => space.locationId === locationId)
  // The deck SVGs name their regions in their own vocabulary, and `/ship`
  // resolves those to catalogue ids; a suffix match is the last resort for the
  // handful the two spellings still disagree about.
  const claimed = exact.length
    ? exact
    : ship.blueprint.spaces.filter((space) => space.locationId?.endsWith(`-${locationId}`))
  if (!claimed.length) return null

  const onDeck = claimed.filter((space) => kindOf(space) === 'deck')
  const pool = onDeck.length ? onDeck : claimed
  return pool.reduce((best, space) =>
    polygonArea(space.footprint) > polygonArea(best.footprint) ? space : best,
  )
}
/**
 * Every rule the reconstruction has to satisfy, as a list of failures. An empty
 * array means the ship is walkable end to end.
 */
export function validateBlueprint(source: Blueprint = blueprint): string[] {
  const issues: string[] = []
  checkLayout(source, issues)
  checkStructures(source, issues)
  // The whole ship has to be one connected space, or part of the
  // reconstruction is scenery the visitor can see but never enter.
  const ship = buildShip(source)
  checkRoutes(ship, issues)
  return issues
}
