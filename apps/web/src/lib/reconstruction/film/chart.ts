import { theShip } from '$lib/tour/blueprint'
import { interiorPoint, polygonArea, structureFootprint } from '$lib/tour/geometry'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
import { onStage, passages } from './itinerary'
import type { Actor, Frame } from './model'

export function allowedSpaces(locations: { slug: string }[], limited: boolean) {
  const ship = theShip()
  const slugs = new Set(locations.map((l) => l.slug))
  const visible = (id: string | null) => !limited || !id || slugs.has(id)
  return new Set(
    ship.blueprint.spaces
      .filter((room) => {
        const tier = ship.plans.get(room.tierId)!.tier
        return visible(room.locationId) && visible(tier.locationId)
      })
      .map((room) => room.id),
  )
}
export function parent(room: Space) {
  const ship = theShip(),
    id = ship.plans.get(room.tierId)?.tier.parentSpaceId
  return id ? ship.spaces.get(id) : undefined
}
export function occupants(frame: Frame) {
  const groups = new Map<string, Actor[]>()
  const add = (room: Space, a: Actor) => groups.set(room.id, [...(groups.get(room.id) ?? []), a])
  for (const actor of frame.actors) {
    const room = onStage(actor)
    if (!room) continue
    add(room, actor)
    const exterior = parent(room)
    if (exterior) add(exterior, actor)
  }
  return groups
}
export function neighbours(room: Space, spaces: Set<string>) {
  const ship = theShip()
  const ids = new Set((passages(ship).get(room.id) ?? []).map((g) => g.to))
  return [...ids].filter((k) => spaces.has(k)).map((k) => ship.spaces.get(k)!)
}
export function bounds(points: readonly Vec2[]) {
  const xs = points.map((p) => p[0]),
    zs = points.map((p) => p[1])
  const left = Math.min(...xs),
    top = Math.min(...zs)
  const w = Math.max(...xs) - left,
    h = Math.max(...zs) - top
  return { w, h, x: left + w / 2, z: top + h / 2 }
}
export function drawing(tier: string, visible: Set<string>) {
  const plan = theShip().plans.get(tier)!
  const rooms = plan.spaces
    .filter((r) => visible.has(r.id))
    .map((room) => ({
      room,
      area: polygonArea(room.footprint),
      mid: interiorPoint(room.footprint),
      extent: bounds(room.footprint),
    }))
    .sort((a, b) => b.area - a.area)
  const doors = plan.doorways.filter((d) => visible.has(d.a) && visible.has(d.b))
  const walls = rooms.flatMap((r) => r.room.footprint)
  const fittings = plan.structures
    .filter((s) => visible.has(s.spaceId))
    .map((s) => ({
      id: s.id,
      outline: structureFootprint(s).join(' '),
      name: s.name,
      nameFr: s.nameFr,
    }))
  return { rooms, doors, fittings, tier: plan.tier, bounds: bounds(walls) }
}
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
