/**
 * The ground the hunt is played on: Tserriednich's apartment, deck 1.
 *
 * Eight rooms — servants' quarters and their WC, entrance hall, kitchen, dining
 * room, living room, bedroom, bathroom — every one of them `provenance: "panel"`,
 * which is to say every one of them is on a page of the manga rather than
 * inferred. The arena reads `blueprint.json` and adds nothing to it (I6): no
 * geometry is authored here, only selected.
 *
 * This also settles the open question of what happens at the arena's edge. It
 * does not arise: the eight spaces are the whole of tier `interior-room-1004`,
 * so the boundary of the arena is the apartment's own hull. No invisible walls,
 * no doors sealed by fiat — the player is stopped by the bulkheads the
 * reconstruction already draws, using the same collision the tour walks with.
 */
import { theShip, type Ship, type TierPlan } from '../tour/blueprint'
import { blocksTheFloor, structureFootprint } from '../tour/geometry'
import type { Doorway, Space, Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'

export type HuntTerrainId = 'tserriednich' | 'tubeppa' | 'woble'

export interface HuntTerrain {
  id: HuntTerrainId
  tierId: string
  attestedRoomCount: number
  name: { en: string; fr: string }
  description: { en: string; fr: string }
}

export const HUNT_TERRAINS: HuntTerrain[] = [
  {
    id: 'tserriednich',
    tierId: 'interior-room-1004',
    attestedRoomCount: 8,
    name: { en: "Tserriednich's apartment", fr: 'Appartement de Tserriednich' },
    description: {
      en: 'A balanced chain of private and reception rooms.',
      fr: 'Un enchaînement équilibré de pièces privées et de réception.',
    },
  },
  {
    id: 'tubeppa',
    tierId: 'interior-room-1005',
    attestedRoomCount: 8,
    name: { en: "Tubeppa's apartment", fr: 'Appartement de Tubeppa' },
    description: {
      en: 'Long approaches reward patient information gathering.',
      fr: "De longues approches favorisent une collecte patiente d'informations.",
    },
  },
  {
    id: 'woble',
    tierId: 'interior-room-1014',
    attestedRoomCount: 5,
    name: { en: "Woble's apartment", fr: 'Appartement de Woble' },
    description: {
      en: 'Tight domestic rooms make every encounter feel close.',
      fr: 'Des pièces resserrées rendent chaque rencontre imminente.',
    },
  },
]

export const DEFAULT_HUNT_TERRAIN: HuntTerrainId = 'tserriednich'
export const ARENA_TIER_ID = HUNT_TERRAINS[0].tierId
export const ARENA_ROOM_COUNT = 8

export interface Arena {
  id: HuntTerrainId
  tierId: string
  spaces: Space[]
  walls: WallSegment[]
  doorways: Doorway[]
  solids?: Vec2[][]
}

/**
 * Builds the arena and refuses to return a broken one. A subset that is not
 * connected is not a smaller arena, it is a game with a room nobody can reach,
 * and it has to fail here rather than in a patrol route twenty minutes later.
 */
export function huntTerrain(id: HuntTerrainId): HuntTerrain {
  return HUNT_TERRAINS.find((terrain) => terrain.id === id) ?? HUNT_TERRAINS[0]
}

export function buildArena(id: HuntTerrainId = DEFAULT_HUNT_TERRAIN): Arena {
  const terrain = huntTerrain(id)
  const { spaces, walls, doorways, structures } = huntPlan(theShip(), terrain.tierId)
  if (spaces.length !== terrain.attestedRoomCount) {
    throw new Error(
      `Arena expects ${terrain.attestedRoomCount} attested spaces, found ${spaces.length}`,
    )
  }

  assertContiguous(spaces, doorways)
  const solids = structures.filter(blocksTheFloor).map(structureFootprint)
  return { id: terrain.id, tierId: terrain.tierId, spaces, walls, doorways, solids }
}

// Keep the approaches to Woble's dining doors open at walking width during the hunt.
const STOWED_CHAIRS = new Set([
  'tier-1-royal-residential-sector-room-1014-dining-chair-minus-1-1',
  'tier-1-royal-residential-sector-room-1014-dining-chair-minus-1-2',
  'tier-1-royal-residential-sector-room-1014-dining-chair-1-2',
])

function huntPlan(ship: Ship, tierId: string): TierPlan {
  const plan = ship.plans.get(tierId)
  if (!plan) throw new Error(`Arena tier ${tierId} is not in the blueprint`)
  const spaces = plan.spaces.filter((space) => space.provenance === 'panel')
  const ids = new Set(spaces.map((space) => space.id))
  const doorways = plan.doorways.filter((door) => ids.has(door.a) && ids.has(door.b))
  const boundaries = plan.doorways.flatMap(({ a, b, start, end }) => {
    if (ids.has(a) === ids.has(b)) return []
    return [{ spaceId: ids.has(a) ? a : b, start, end }]
  })
  const structures = plan.structures.filter(
    ({ id, spaceId }) => ids.has(spaceId) && !STOWED_CHAIRS.has(id),
  )
  const walls = plan.walls.filter(
    (wall) =>
      keepsWall(wall, ids, doorways) && (!wall.structureId || !STOWED_CHAIRS.has(wall.structureId)),
  )
  return { ...plan, spaces, structures, doorways, walls: [...walls, ...boundaries] }
}

export function huntShip(): Ship {
  const ship = theShip()
  const plans = new Map(ship.plans)
  for (const { tierId } of HUNT_TERRAINS) plans.set(tierId, huntPlan(ship, tierId))
  const spaces = new Map(
    [...plans.values()].flatMap((plan) => plan.spaces.map((space) => [space.id, space] as const)),
  )
  return {
    ...ship,
    plans,
    spaces,
    links: [],
    structures: [...plans.values()].flatMap(({ structures }) => structures),
  }
}

/**
 * A jamb belongs to the doorway that cut it rather than to a room, and
 * `geometry.ts` keys it with `sealKey`, which sorts the pair — so the key can be
 * compared directly and does not need reversing.
 */
function keepsWall(wall: WallSegment, ids: Set<string>, doorways: Doorway[]): boolean {
  if (!wall.jambOf) return ids.has(wall.spaceId)
  return doorways.some((door) => wall.jambOf === [door.a, door.b].sort().join('|'))
}

function assertContiguous(spaces: Space[], doorways: Doorway[]): void {
  const reached = new Set<string>([spaces[0].id])
  const queue = [spaces[0].id]

  while (queue.length > 0) {
    const current = queue.shift()!
    for (const door of doorways) {
      const other = door.a === current ? door.b : door.b === current ? door.a : null
      if (other && !reached.has(other)) {
        reached.add(other)
        queue.push(other)
      }
    }
  }

  const stranded = spaces.filter((space) => !reached.has(space.id))
  if (stranded.length > 0) {
    throw new Error(`Arena is not contiguous: ${stranded.map((space) => space.id).join(', ')}`)
  }
}
