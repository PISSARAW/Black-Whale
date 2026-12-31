import { aspect, type Point } from '@black-whale/island-kit/geography'
import { insideUrbanLot } from './urbanFootprints'
import { urbanWards, type UrbanWard } from './urbanPlans'

export const streetHalfWidth = 1.65

export function urbanLocal(ward: UrbanWard, point: Point): [number, number] {
  return [point.x - ward.point.x, (point.y - ward.point.y) / aspect]
}

export function inUrbanStreet(ward: UrbanWard, point: Point) {
  const [x, z] = urbanLocal(ward, point)
  if (Math.abs(x) > ward.width + streetHalfWidth || Math.abs(z) > ward.depth + streetHalfWidth)
    return false
  const dx = Math.min(Math.abs(x), Math.abs(Math.abs(x) - ward.width))
  const dz = Math.min(Math.abs(z), Math.abs(Math.abs(z) - ward.depth))
  return dx <= streetHalfWidth || dz <= streetHalfWidth || Math.hypot(x, z) < 3.4
}

export function urbanPavingAt(point: Point) {
  return urbanWards.some((ward) => inUrbanStreet(ward, point))
}

export function urbanWardAt(point: Point) {
  return urbanWards.find((ward) =>
    insideUrbanLot(
      { center: ward.point, width: ward.width * 2, depth: ward.depth * 2 },
      point,
      streetHalfWidth,
    ),
  )
}
