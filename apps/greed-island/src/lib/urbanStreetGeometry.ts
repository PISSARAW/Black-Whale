import { aspect, type Point } from '@black-whale/island-kit/geography'
import type { UrbanWard } from './urbanPlans'

export function urbanLocal(ward: UrbanWard, point: Point): [number, number] {
  return [point.x - ward.point.x, (point.y - ward.point.y) / aspect]
}

export function inUrbanStreet(ward: UrbanWard, point: Point) {
  const [x, z] = urbanLocal(ward, point)
  const { streetHalfWidth, width, depth } = ward
  if (Math.abs(x) > width + streetHalfWidth || Math.abs(z) > depth + streetHalfWidth) return false
  const dx = Math.min(Math.abs(x), Math.abs(Math.abs(x) - width))
  const dz = Math.min(Math.abs(z), Math.abs(Math.abs(z) - depth))
  const squareRadius = ward.expansion?.boulevard ? 6.5 : ward.expansion ? 5.2 : 3.4
  return dx <= streetHalfWidth || dz <= streetHalfWidth || Math.hypot(x, z) < squareRadius
}

export function conflictsWithStreet(ward: UrbanWard, other: UrbanWard, point: Point) {
  if (!ward.expansion && other.expansion) return false
  if (!ward.expansion?.boulevard && other.expansion?.boulevard) return false
  if (ward === other && !ward.expansion) return false
  return inUrbanStreet(other, point)
}
