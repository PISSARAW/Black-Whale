import type { Point } from '@black-whale/island-kit/geography'
import type { InteriorPart } from './three/urbanSections'
import { urbanDoorWidth, urbanFootprintCoordinates, type UrbanLot } from './urbanFootprints'

const treadDepth = 0.24
const riserLimit = 0.18

function steps(lot: UrbanLot) {
  return Math.ceil((lot.entryRise ?? 0) / riserLimit)
}

export function approachLength(lot: UrbanLot) {
  return steps(lot) * treadDepth
}

function stairWidth(lot: UrbanLot) {
  return Math.max(0.82, urbanDoorWidth(lot) + 0.12)
}

export function approachStairs(lot: UrbanLot): InteriorPart[] {
  const count = steps(lot)
  if (!lot.entryRise || !count) return []
  const rise = lot.entryRise / count
  return Array.from({ length: count }, (_, index) => ({
    at: [0, -index * rise - 0.05, lot.depth / 2 + (index + 0.5) * treadDepth],
    size: [stairWidth(lot), 0.1, treadDepth + 0.005],
    color: '#765139',
  }))
}

export function approachTread(lot: UrbanLot, point: Point) {
  const [x, z] = urbanFootprintCoordinates(lot, point)
  const distance = z * lot.facing - lot.depth / 2
  if (
    !lot.entryRise ||
    Math.abs(x) > stairWidth(lot) / 2 ||
    distance < 0 ||
    distance >= approachLength(lot)
  )
    return undefined
  return (-Math.floor(distance / treadDepth) * lot.entryRise) / steps(lot)
}
