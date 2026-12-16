import type { Ship } from './blueprint'
import type { Link, Vec2 } from './types'
import { len, sub, pointInPolygon, structureFootprint, blocksTheFloor } from './geometry'
import { nearWall } from './walkAudit'
import { spawnFacing } from './spawn'

type Access = { link: Link; to: string; shortcut?: boolean; metres?: number }

/** The far end of an interior is in a different coordinate system. */
export function classifyAccess(
  access: Access | null,
  room: string | undefined,
  point: Vec2,
): Access | null {
  if (!access || access.link.kind !== 'door') return access
  const { link, to } = access
  const entering = to === link.to
  if (room !== (entering ? link.from : link.to)) return { ...access, shortcut: true }
  const threshold = entering ? link.at : link.atTo
  if (!threshold) return { ...access, shortcut: true }
  const metres = len(sub(point, threshold))
  return metres <= 1.8 ? access : { ...access, shortcut: true, metres: Math.ceil(metres) }
}

/** Prefer the actual threshold, falling back to the normal safe spawn when obstructed. */
export function interiorArrival(ship: Ship, access: Access) {
  const { link, to } = access
  if (link.kind !== 'door') return
  const at = to === link.to ? link.atTo : link.at
  const room = ship.spaces.get(to)
  if (!at || !room || !pointInPolygon(at, room.footprint)) return
  const plan = ship.plans.get(room.tierId)!
  if (plan.walls.some((w) => nearWall(at, w))) return
  if (
    plan.structures.some(
      (s) => s.spaceId === to && blocksTheFloor(s) && pointInPolygon(at, structureFootprint(s)),
    )
  )
    return
  return { at, facing: spawnFacing(room, at), looking: 0 }
}
