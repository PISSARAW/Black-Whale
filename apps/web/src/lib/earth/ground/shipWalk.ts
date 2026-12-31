import type { Scene, Group } from 'three'
import { spawnFacing, spaceAt, theShip, type TierPlan } from '../../tour/blueprint'
import { closestPointOnSegment } from '../../tour/geometry'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
import type { Point } from './metres'
import { roomAt } from './shipRooms'
import { levels, nearestSpace } from './shipPlan'

export type Passage = { stair: boolean; to: Space; at: Vec2; distance: number }
export function passages(id: string, p: Point) {
  const found: Passage[] = []
  const ship = theShip()
  for (const l of ship.links) {
    const from = l.from === id
    if (!from && l.to !== id) continue
    const end = l.atTo ?? l.at
    const [x, z] = from ? l.at : end
    const to = ship.spaces.get(from ? l.to : l.from)!
    if (to.id === 'kakin-departure-festival') continue
    found.push({
      stair: l.kind === 'stair',
      to,
      at: from ? end : l.at,
      distance: Math.hypot(p.x - x, p.z - z),
    })
  }
  return found.sort((a, b) => a.distance - b.distance)
}
export function otherLevel(plan: TierPlan, step: number) {
  const decks = levels()
  const parent = theShip().spaces.get(plan.tier.parentSpaceId ?? '')
  const index = decks.findIndex((d) => d.tier.id === (parent?.tierId ?? plan.tier.id))
  return decks[index + step]
}

export function roomsAround(scene: Scene | Group) {
  const rooms = new Map<string, ReturnType<typeof roomAt>>()
  function load(space: Space) {
    const cached = rooms.get(space.id)
    if (cached) return cached
    const room = roomAt(scene, 115, space.id)
    rooms.set(space.id, room)
    return room
  }
  function retain(ids: Set<string>) {
    for (const [id, room] of rooms)
      if (!ids.has(id)) {
        room.dispose()
        rooms.delete(id)
      }
  }
  function nearby(plan: TierPlan, current: Space, p: Point) {
    const keep = new Set([current.id])
    load(current)
    let added = false
    for (const d of plan.doorways) {
      if (current.id !== d.a && current.id !== d.b) continue
      const next = d.a === current.id ? d.b : d.a
      const [x, z] = closestPointOnSegment([p.x, p.z], d.start, d.end)
      const distance = Math.hypot(x - p.x, z - p.z)
      if (distance > 18) continue
      keep.add(next)
      if (rooms.has(next) || (added && distance > 4)) continue
      load(theShip().spaces.get(next)!)
      added = true
    }
    retain(keep)
  }
  function accept(plan: TierPlan, p: Point) {
    const next = spaceAt(plan, [p.x, p.z])
    if (!next) return false
    return load(next).accepts(p)
  }
  function land(plan: TierPlan, p: Point, space = nearestSpace(plan, p)) {
    const room = load(space)
    if (room.accepts(p)) return p
    for (let i = 1; i <= 16; i++) {
      const x = p.x + ((room.at[0] - p.x) * i) / 16
      const z = p.z + ((room.at[1] - p.z) * i) / 16
      if (room.accepts({ x, z })) return { x, z }
    }
    return { x: room.at[0], z: room.at[1] }
  }
  function facing(space: Space, p: Point) {
    const room = load(space)
    const forward = spawnFacing(space, [p.x, p.z]) + Math.PI
    const choices = [forward, room.at[2], 0, Math.PI, Math.PI / 2, -Math.PI / 2]
    let best = -1,
      yaw = forward
    for (const angle of choices) {
      let reach = 0
      while (
        reach < 7 &&
        room.accepts({
          x: p.x + (reach + 0.35) * Math.sin(angle),
          z: p.z + (reach + 0.35) * Math.cos(angle),
        })
      )
        reach += 0.35
      if (reach > best) {
        best = reach
        yaw = angle
      }
    }
    return yaw
  }
  return {
    rebase: (parent: Scene) => {
      scene = parent
    },
    roots: () => Array.from(rooms.values(), (room) => room.root),
    facing,
    load,
    nearby,
    accept,
    land,
    show(h: number, p: Point) {
      for (const r of rooms.values()) r.update(h, p)
    },
    clear: () => retain(new Set()),
  }
}
