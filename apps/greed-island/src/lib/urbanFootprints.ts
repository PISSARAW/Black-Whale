import { aspect, type Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import type { UrbanWard } from './urbanPlans'

const gap = 0.18
export const urbanFloorRise = 2.38

export type Area = { center: Point; width: number; depth: number; angle?: number; footpath?: true }
export type UrbanLot = Area & {
  ward: UrbanWard
  height: number
  floors: number
  facing: number
  color: string
  roof: string
  name: string
  entry: string
  shop?: true
  shell?: UrbanWard['plan']['roof']
  use?: 'home' | 'shop' | 'inn' | 'hall' | 'workshop'
  historic?: true
  streetFront?: true
  entryRise?: number
}

export function halfExtents(area: Area) {
  const sine = Math.abs(Math.sin(area.angle ?? 0))
  const cosine = Math.abs(Math.cos(area.angle ?? 0))
  return [
    (area.width * cosine + area.depth * sine) / 2,
    (area.depth * cosine + area.width * sine) / 2,
  ]
}

export function overlaps(area: Area, other: Area) {
  const [x, z] = halfExtents(area)
  const [otherX, otherZ] = halfExtents(other)
  return (
    Math.abs(other.center.x - area.center.x) < x + otherX + gap &&
    Math.abs(other.center.y - area.center.y) / aspect < z + otherZ + gap
  )
}

export function urbanFootprintCoordinates(area: Area, point: Point) {
  const x = point.x - area.center.x
  const z = (point.y - area.center.y) / aspect
  const sine = Math.sin(area.angle ?? 0)
  const cosine = Math.cos(area.angle ?? 0)
  return [x * cosine - z * sine, x * sine + z * cosine] as const
}

export function insideUrbanLot(area: Area, point: Point, margin = 0) {
  const [x, z] = urbanFootprintCoordinates(area, point)
  return Math.abs(x) < area.width / 2 + margin && Math.abs(z) < area.depth / 2 + margin
}

export function urbanPoint(lot: UrbanLot, x: number, z: number) {
  const turn = lot.angle ?? 0
  const sine = Math.sin(turn)
  const cosine = Math.cos(turn)
  const forward = z * lot.facing
  return offset(lot.center, x * cosine + forward * sine, forward * cosine - x * sine)
}

export function urbanDoor(lot: UrbanLot, clearance = 0) {
  return urbanPoint(lot, 0, lot.depth / 2 + clearance)
}

export function urbanDoorWidth(lot: UrbanLot) {
  return Math.min(1.18, lot.width * 0.64)
}

export function urbanWall(lot: UrbanLot) {
  return lot.historic ? 0.14 : 0.2
}
