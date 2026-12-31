import type { Ship, TierPlan } from '../tour/blueprint'
import type { Doorway, Space, Vec2, WallSegment, Polygon } from '@black-whale/scene-kit/tour/types'
import { pointInPolygon } from '../tour/geometry'
import { closestPointOnSegment } from '@black-whale/scene-kit/tour/geometry-math'
import { lineOfSightClear } from '../combat/resolve'
import { distance } from './sceneGeometry'
import type { CombatTerrainPhysics } from '../combat/types'

export const CASINO_CHASE = 'tier-1-vip-casino-pursuit'
export interface Passage {
  from: string
  to: string
  entry: Vec2
  exit: Vec2
}
export type PursuitMap = { rooms: { id: string; footprint: Polygon }[]; passages: Passage[] }

// Use just the connected component of the casino. Lifeboat decks and vertical links stay out.
function connected(plan: TierPlan, source: string) {
  const ids = new Set([source])
  for (const id of ids) {
    for (const d of plan.doorways) {
      if (d.a === id) ids.add(d.b)
      if (d.b === id) ids.add(d.a)
    }
  }
  return ids
}

function passage(d: Doorway, room: Space): Passage {
  const [x, z] = d.start,
    [a, b] = d.end
  const mid: Vec2 = [(x + a) / 2, (z + b) / 2]
  const offset = (scale: number): Vec2 => [
    mid[0] + (scale * (b - z)) / d.width,
    mid[1] + (scale * (x - a)) / d.width,
  ]
  const sign = pointInPolygon(offset(0.78), room.footprint) ? 1 : -1
  return {
    from: room.id,
    to: room.id === d.a ? d.b : d.a,
    entry: offset(sign * 0.78),
    exit: offset(-sign * 0.78),
  }
}

export function casinoSector(plan: TierPlan, space: Space) {
  const ids = connected(plan, space.id)
  const rooms = plan.spaces.filter((r) => ids.has(r.id))
  const passages = rooms.flatMap((room) =>
    plan.doorways.filter((d) => d.a === room.id || d.b === room.id).map((d) => passage(d, room)),
  )
  const structures = plan.structures.filter((s) => ids.has(s.spaceId))
  // The blueprint already carries solid faces. Keep the furniture, but
  // allow a continuous run over the stepped casino floor.
  const floor = new Set(
    structures.filter((s) => s.kind === 'platform' || s.height < 0.4).map((s) => s.id),
  )
  const walls = plan.walls.filter((w) => ids.has(w.spaceId) && !floor.has(w.structureId ?? ''))
  const points = rooms.flatMap((r) => r.footprint)
  const xs = points.map((p) => p[0]),
    zs = points.map((p) => p[1])
  const minX = Math.min(...xs),
    minZ = Math.min(...zs),
    maxX = Math.max(...xs),
    maxZ = Math.max(...zs)
  const footprint: Polygon = [
    [minX, minZ],
    [maxX, minZ],
    [maxX, maxZ],
    [minX, maxZ],
  ]
  const pursuit: PursuitMap = {
    rooms: rooms.map(({ id, footprint }) => ({ id, footprint })),
    passages,
  }
  const spawns: readonly [Vec2, Vec2] = [
    [-43.25, 5.6],
    [-51.25, 5.6],
  ]
  return {
    id: CASINO_CHASE,
    space,
    tierId: space.tierId,
    structures,
    walls,
    pursuit,
    footprint,
    spawns,
    bounds: { minX, minZ, width: maxX - minX, height: maxZ - minZ },
  }
}

export function roomAt(map: PursuitMap, point: Vec2) {
  return map.rooms.find((room) => pointInPolygon(point, room.footprint))?.id
}
export function onTerrain(terrain: CombatTerrainPhysics, point: Vec2) {
  return terrain.pursuit
    ? !!roomAt(terrain.pursuit, point)
    : pointInPolygon(point, terrain.footprint)
}

export function clearRun(walls: WallSegment[], from: Vec2, to: Vec2) {
  if (!lineOfSightClear(walls, from, to)) return false
  // A clear sight line does not guarantee that a body can turn through a jamb.
  return !walls.some((w) => {
    if (distance(w.start, closestPointOnSegment(w.start, from, to)) < 0.44) return true
    if (distance(w.end, closestPointOnSegment(w.end, from, to)) < 0.44) return true
    return distance(to, closestPointOnSegment(to, w.start, w.end)) < 0.44
  })
}

// Search the real door approaches, not a straight line through the walls.
export function route(terrain: CombatTerrainPhysics, from: Vec2, to: Vec2): Vec2[] {
  const map = terrain.pursuit
  if (!map) return []
  // The casino aisle bends around two banks of machines. Check every leg
  // against the current colliders before using these navigation points.
  const nodes = map.passages.map((d) => d.entry)
  nodes.push([-44.25, 5.85], [-48.5, 19.6], [-46.75, 34.1], [-46.75, 48.1])
  const seen = new Set<Vec2>()
  const pending = [{ at: from, path: [] as Vec2[] }]
  for (const step of pending) {
    if (clearRun(terrain.walls, step.at, to)) return [...step.path, to]
    for (const node of nodes) {
      if (seen.has(node) || !clearRun(terrain.walls, step.at, node)) continue
      seen.add(node)
      pending.push({ at: node, path: [...step.path, node] })
    }
  }
  return []
}

export function pursuitShip(
  ship: Ship,
  arena: { pursuit?: PursuitMap; tierId: string; walls: WallSegment[] },
): Ship {
  if (!arena.pursuit) return ship
  const plan = ship.plans.get(arena.tierId)!
  const ids = new Set(arena.pursuit.rooms.map((r) => r.id))
  const walls = [...plan.walls.filter((w) => !ids.has(w.spaceId)), ...arena.walls]
  return { ...ship, plans: new Map(ship.plans).set(arena.tierId, { ...plan, walls }) }
}
