import type { Vector3 } from 'three'
import { groundPoint } from '@black-whale/island-kit/geography'
import { structureHeight } from '../terrain'
import { groundHeight } from './landscape'

export function cameraClearance(pivot: Vector3, offset: Vector3, radius: number) {
  for (let length = 0.5; length <= radius; length += 0.25) {
    const point = groundPoint(pivot.x + offset.x * length, pivot.z + offset.z * length)
    const ceiling = groundHeight(point) + structureHeight(point)
    if (pivot.y + offset.y * length < ceiling + 0.32) {
      return Math.max(0.5, length - 0.25)
    }
  }
  return radius
}
