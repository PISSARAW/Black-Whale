import { crossingsOn, type Ship, type TierPlan } from './blueprint'
import { pointInPolygon } from './geometry-math'
import { distance, floorRoute } from './floorRoute'
import type { Doorway, Space, Vec2 } from './types'
import { angleGap } from './reporting'

export interface WalkExit {
  room: Space
  at: Vec2
  crossing: boolean
}

function through(door: Doorway, room: Space): Vec2 {
  const [x, z] = door.start
  const dx = door.end[0] - x,
    dz = door.end[1] - z
  const length = Math.hypot(dx, dz)
  const offset = (side: number): Vec2 => [
    x + dx / 2 + (side * dz) / length,
    z + dz / 2 - (side * dx) / length,
  ]
  return pointInPolygon(offset(0.9), room.footprint) ? offset(0.9) : offset(-0.9)
}

export function roomExits(ship: Ship, plan: TierPlan, id: string) {
  const exits: WalkExit[] = []
  for (const door of plan.doorways) {
    if (door.a !== id && door.b !== id) continue
    const room = ship.spaces.get(door.a === id ? door.b : door.a)
    if (room) exits.push({ room, at: through(door, room), crossing: false })
  }
  for (const { link, to, at } of crossingsOn(ship, plan.tier.id)) {
    if ((link.from === to ? link.to : link.from) !== id) continue
    const room = ship.spaces.get(to)
    if (room) exits.push({ room, at, crossing: true })
  }
  return exits
}

// Test connectivity on entry. A doorway in the blueprint can be on the
// opposite side of an unbroken row of furniture.
export function reachableExits(plan: TierPlan, at: Vec2, exits: WalkExit[]) {
  return exits.filter((e) => distance(at, e.at) < 0.1 || floorRoute(plan, at, e.at).length > 0)
}

function direction(exit: WalkExit, at: Vec2, yaw: number) {
  const [x, z] = exit.at
  const angle = angleGap(Math.atan2(x - at[0], at[1] - z), -yaw)
  const range = distance(at, exit.at)
  const left = 50 + 39 * Math.sin(angle)
  const top = 67 - 12 * Math.cos(angle)
  return { exit, angle, range, left, top }
}

// Show the nearest way out in each distinct direction. Rear exits remain
// visible below the centre, even when none of the doors are in the frustum.
export function exitDirections(exits: WalkExit[], at: Vec2, yaw: number) {
  const options = exits.map((e) => direction(e, at, yaw)).sort((a, b) => a.range - b.range)
  const visible: typeof options = []
  for (const item of options) {
    if (visible.some((v) => Math.abs(v.left - item.left) < 16 && Math.abs(v.top - item.top) < 14))
      continue
    visible.push(item)
    if (visible.length === 3) break
  }
  return visible
}
