import { CASINO_CHASE, casinoSector, type PursuitMap } from './pursuitMap'
import { theShip, type TierPlan } from '../tour/blueprint'
import { closestPointOnSegment, pointInPolygon, structureWalls } from '../tour/geometry'
import { resolveMovement, wallsNear } from '../tour/navigation'
import type {
  Polygon,
  Space,
  Structure,
  Vec2,
  WallSegment,
} from '@black-whale/scene-kit/tour/types'
import { lineOfSightClear } from '../combat/resolve'

export const BANQUET_HALL_ID = 'tier-1-banquet-hall'
export const SCREENING_ROOM_ID = 'tier-2-screening-room'
export const VIP_CASINO_ID = 'tier-1-vip-casino'
export const OBSERVATION_DECK_ID = 'tier-3-observation-deck'
export const WAREHOUSE_SECTOR_ID = 'tier-5-warehouse'
export const WAREHOUSE_CORRIDOR_ID = 'tier-5-transverse-corridor'
export const ARENA_TERRAIN_IDS = [
  BANQUET_HALL_ID,
  SCREENING_ROOM_ID,
  VIP_CASINO_ID,
  CASINO_CHASE,
  OBSERVATION_DECK_ID,
  WAREHOUSE_SECTOR_ID,
] as const
export type ArenaTerrainId = (typeof ARENA_TERRAIN_IDS)[number]

export const ARENA_TERRAINS: ReadonlyArray<{
  id: ArenaTerrainId
  tacticalRole: 'cover' | 'open' | 'lanes'
}> = [
  { id: BANQUET_HALL_ID, tacticalRole: 'cover' },
  { id: SCREENING_ROOM_ID, tacticalRole: 'lanes' },
  { id: VIP_CASINO_ID, tacticalRole: 'cover' },
  { id: CASINO_CHASE, tacticalRole: 'lanes' },
  { id: OBSERVATION_DECK_ID, tacticalRole: 'open' },
  { id: WAREHOUSE_SECTOR_ID, tacticalRole: 'lanes' },
]
const SPAWN_CLEARANCE = 1.5
const SAMPLE_STEP = 2.5
const OPENING_DISTANCE = 24

export interface TerrainBounds {
  minX: number
  minZ: number
  width: number
  height: number
}

export interface CombatTerrain {
  pursuit?: PursuitMap
  id: string
  tierId: string
  space: Space
  footprint: Polygon
  walls: WallSegment[]
  structures: Structure[]
  spawns: readonly [Vec2, Vec2]
  bounds: TerrainBounds
}

/** The first arena is selected from the ship; no geometry is authored here. */
export function buildCombatTerrain(spaceId = BANQUET_HALL_ID, quickPlay = false): CombatTerrain {
  const ship = theShip()
  const space = ship.spaces.get(spaceId === CASINO_CHASE ? VIP_CASINO_ID : spaceId)
  if (!space) throw new Error(`Combat terrain ${spaceId} is not in the blueprint`)

  const plan = ship.plans.get(space.tierId)
  if (!plan) throw new Error(`Combat terrain tier ${space.tierId} has no plan`)

  if (spaceId === CASINO_CHASE) return casinoSector(plan, space)
  if (spaceId === WAREHOUSE_SECTOR_ID) return buildWarehouseSector(space, plan)

  const structures = plan.structures.filter((structure) => structure.spaceId === space.id)
  const walls = [
    ...plan.walls.filter((wall) => wall.spaceId === space.id),
    ...structures.flatMap(structureWalls),
    ...boundaryWalls(space.id, space.footprint),
  ]
  const spawns = spawnPair(space.footprint, walls, quickPlay ? 5 : OPENING_DISTANCE)
  return {
    id: space.id,
    tierId: space.tierId,
    space,
    footprint: space.footprint,
    walls,
    structures,
    spawns,
    bounds: boundsOf(space.footprint),
  }
}

function buildWarehouseSector(space: Space, plan: TierPlan): CombatTerrain {
  const footprint: Polygon = [
    [-35, -45.5],
    [77, -45.5],
    [77, 10.5],
    [-35, 10.5],
  ]
  const spaceIds = new Set([WAREHOUSE_SECTOR_ID, WAREHOUSE_CORRIDOR_ID])
  const structures = plan.structures.filter((structure) => spaceIds.has(structure.spaceId))
  const walls = [
    ...plan.walls.filter((wall) => spaceIds.has(wall.spaceId)),
    ...structures.flatMap(structureWalls),
    ...boundaryWalls(space.id, footprint),
  ]
  const candidates = clearPoints(footprint, walls)
  return {
    id: space.id,
    tierId: space.tierId,
    space,
    footprint,
    walls,
    structures,
    spawns: [nearestTo(candidates, [21, -6]), nearestTo(candidates, [21, 7])],
    bounds: boundsOf(footprint),
  }
}

/** Arena exits are closed for the duration of a duel, including authored door gaps. */
export function boundaryWalls(spaceId: string, footprint: Polygon): WallSegment[] {
  return footprint.map((start, index) => ({
    spaceId,
    start,
    end: footprint[(index + 1) % footprint.length],
  }))
}

export function arenaTerrainId(value: string | null | undefined): ArenaTerrainId {
  return ARENA_TERRAIN_IDS.includes(value as ArenaTerrainId)
    ? (value as ArenaTerrainId)
    : BANQUET_HALL_ID
}

function spawnPair(
  footprint: Polygon,
  walls: WallSegment[],
  opening: number,
): readonly [Vec2, Vec2] {
  const candidates = clearPoints(footprint, walls)
  if (candidates.length < 2) throw new Error('Combat terrain has fewer than two clear spawn points')

  const bounds = boundsOf(footprint)
  const centre: Vec2 = [bounds.minX + bounds.width / 2, bounds.minZ + bounds.height / 2]
  const first = nearestTo(candidates, centre)
  const openings = candidates
    .filter((point) => point !== first)
    .map((point) => ({ point, gap: distance(first, point) }))
    .sort((a, b) => Math.abs(a.gap - opening) - Math.abs(b.gap - opening))
  const second =
    openings.find(({ point, gap }) => {
      if (gap < Math.min(opening, 8) || !lineOfSightClear(walls, first, point)) return false
      const walked = resolveMovement(first, point, {
        walls: wallsNear(walls, first, gap + 1),
        radius: 0.45,
      })
      return distance(walked, point) < 0.1
    })?.point ?? openings[0].point
  return [first, second]
}

function clearPoints(footprint: Polygon, walls: WallSegment[]): Vec2[] {
  const bounds = boundsOf(footprint)
  const points: Vec2[] = []
  for (let x = bounds.minX + SAMPLE_STEP; x < bounds.minX + bounds.width; x += SAMPLE_STEP) {
    for (let z = bounds.minZ + SAMPLE_STEP; z < bounds.minZ + bounds.height; z += SAMPLE_STEP) {
      const point: Vec2 = [x, z]
      if (pointInPolygon(point, footprint) && clearanceFrom(point, walls) >= SPAWN_CLEARANCE) {
        points.push(point)
      }
    }
  }
  return points
}

function clearanceFrom(point: Vec2, walls: WallSegment[]): number {
  let nearest = Infinity
  for (const wall of walls) {
    const closest = closestPointOnSegment(point, wall.start, wall.end)
    nearest = Math.min(nearest, distance(point, closest))
  }
  return nearest
}

function nearestTo(points: Vec2[], origin: Vec2): Vec2 {
  return points.reduce((best, point) =>
    distance(point, origin) < distance(best, origin) ? point : best,
  )
}

function boundsOf(polygon: Polygon): TerrainBounds {
  const xs = polygon.map((point) => point[0])
  const zs = polygon.map((point) => point[1])
  const minX = Math.min(...xs)
  const minZ = Math.min(...zs)
  return {
    minX,
    minZ,
    width: Math.max(...xs) - minX,
    height: Math.max(...zs) - minZ,
  }
}

function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

export function arenaPhysics(terrain: CombatTerrain) {
  const { id, footprint, walls, pursuit } = terrain
  return { id, footprint, walls, ...(pursuit ? { pursuit } : {}) }
}

export function arenaSetup(terrain: CombatTerrain): import('../combat/types').CombatSetup {
  return {
    playerAt: terrain.spawns[0],
    opponentAt: terrain.spawns[1],
    terrain: arenaPhysics(terrain),
    context: terrain.id === WAREHOUSE_SECTOR_ID ? 'CLANDESTINE' : 'REGULATED',
  }
}
