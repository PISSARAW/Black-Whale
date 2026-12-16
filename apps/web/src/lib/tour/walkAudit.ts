import type { Ship } from './blueprint'
import {
  closestPointOnSegment,
  len,
  sub,
  structureFootprint,
  blocksTheFloor,
  pointInPolygon,
} from './geometry'
import { VISITOR_RADIUS } from './navigation'
import { standingSurface } from './standingSurface'
import { floorOf } from './blueprint'
import { spawnPoint, spawnFacing } from './spawn'
import type { Space, Vec2, WallSegment } from './types'

export function nearWall(at: Vec2, wall: WallSegment) {
  return len(sub(at, closestPointOnSegment(at, wall.start, wall.end))) < VISITOR_RADIUS - 1e-5
}

export function inspectSpace(ship: Ship, room: Space) {
  const plan = ship.plans.get(room.tierId)!
  const spawn = spawnPoint(room, plan.structures)
  const walls = plan.walls.filter((w) => w.spaceId === room.id)
  const support = standingSurface(plan, spawn, room) - floorOf(room, plan.tier)
  const treads = new Set(
    plan.structures
      .filter((s) => s.kind === 'platform' && /-stair-|-steps|-lifeboat-step-/.test(s.id))
      .map((s) => s.id),
  )
  const furniture = plan.structures
    .filter((s) => s.spaceId === room.id)
    .map((s) => ({
      id: s.id,
      polygon: structureFootprint(s),
      solid: blocksTheFloor(s) && !treads.has(s.id) && s.base + s.height > support + 0.02,
      base: s.base,
      height: s.height,
    }))
  const doors = plan.doorways
    .filter((d) => d.a === room.id || d.b === room.id)
    .map((d) => ({
      ...d,
      to: d.a === room.id ? d.b : d.a,
      narrow: len(sub(d.end, d.start)) < 1.5,
      insufficient: d.width < 2 * VISITOR_RADIUS,
    }))
  const links = ship.links
    .filter((l) => l.from === room.id || l.to === room.id)
    .map((l) => ({
      kind: l.kind,
      at: l.from === room.id ? l.at : (l.atTo ?? l.at),
      to: l.from === room.id ? l.to : l.from,
      viewOnly: !!l.viewOnly && l.from === room.id,
      retractable: !!l.retractable,
    }))
  const overlap = furniture
    .filter((f) => f.solid && pointInPolygon(spawn, f.polygon))
    .map((f) => f.id)
  const unsafe =
    !pointInPolygon(spawn, room.footprint) ||
    !!overlap.length ||
    plan.walls.some((w) => !treads.has(w.structureId ?? '') && nearWall(spawn, w))
  return {
    id: room.id,
    tier: room.tierId,
    spawn,
    yaw: spawnFacing(room, spawn),
    unsafe,
    overlap,
    walls,
    furniture,
    doors,
    links,
  }
}

/** Directed geometry only. Guards, chronology and successful walks are not inferred. */
export function walkAudit(ship: Ship, start = 'tier-1-banquet-hall') {
  const rows = new Map(
    Array.from(ship.spaces.values(), (room) => [room.id, inspectSpace(ship, room)]),
  )
  const reached = new Set([start])
  for (const id of reached) {
    const row = rows.get(id)!
    for (const door of row.doors) if (!door.insufficient) reached.add(door.to)
    for (const link of row.links) if (!link.viewOnly) reached.add(link.to)
  }
  return Array.from(rows.values(), (row) => ({ ...row, graphCandidate: reached.has(row.id) }))
}

export interface WalkSample {
  tier: string
  room?: string
  at: Vec2
  yaw: number
  target?: Vec2
  from?: Vec2
  mode: string
}
export function stalled(sample: WalkSample) {
  const { from, target, at } = sample
  return !!from && !!target && len(sub(target, from)) > 0.001 && len(sub(at, from)) < 0.0001
}
