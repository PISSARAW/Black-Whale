import { crossingsOn, type Ship, type TierPlan } from './blueprint'
import { pointInPolygon } from '@black-whale/scene-kit/tour/geometry-math'
import type { Doorway, Space, Vec2 } from '@black-whale/scene-kit/tour/types'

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
