import { inDistrictWater } from '@black-whale/island-kit/atlasDistricts'
import { approachLength } from './urbanApproach'
import type { Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { hisokaWaterRadius } from '@black-whale/island-kit/relativeTerrain'
import { coastDistance, lakeDistance } from './terrainField'
import { terrainModelObstacle } from './terrainModels'
import {
  insideUrbanLot,
  overlaps,
  urbanDoor,
  urbanPoint,
  type Area,
  type UrbanLot,
} from './urbanFootprints'

function clearCityGround(point: Point) {
  return (
    coastDistance(point) > 0.39 &&
    lakeDistance(point) < -0.55 &&
    hisokaWaterRadius(point) > 1.07 &&
    !inDistrictWater(point) &&
    terrainModelObstacle(point) === 0
  )
}

function clearHouseInterior(lot: UrbanLot) {
  const horizontal = Math.ceil(lot.width / 0.18)
  const vertical = Math.ceil(lot.depth / 0.18)
  for (let ix = 0; ix <= horizontal; ix++) {
    for (let iz = 0; iz <= vertical; iz++) {
      const x = (ix * lot.width) / horizontal - lot.width / 2
      const z = (iz * lot.depth) / vertical - lot.depth / 2
      if (!clearCityGround(urbanPoint(lot, x, z))) return false
    }
  }
  return true
}

function frontOptions(lot: UrbanLot) {
  const flipped = { ...lot, facing: -1 }
  const rotated = {
    ...lot,
    angle: (lot.angle ?? 0) + Math.PI / 2,
    width: lot.depth,
    depth: lot.width,
  }
  if (lot.floors > 1 && (rotated.width < 1.57 || rotated.depth < 1.83)) return [lot, flipped]
  return [lot, flipped, rotated, { ...rotated, facing: -1 }]
}

export function entranceSpace(lot: UrbanLot): Area {
  const length = Math.max(0.82, approachLength(lot) + 0.48)
  return {
    center: urbanDoor(lot, length / 2),
    width: lot.entryRise ? 1 : 0.46,
    depth: length,
    angle: lot.angle,
  }
}

function openFront(lot: UrbanLot, neighbors: Area[]) {
  const reach = Math.max(0.99, approachLength(lot) + 0.48)
  const samples = Math.ceil((reach + 0.33) / 0.04)
  return Array.from({ length: samples + 1 }, (_, step) => -0.33 + step * 0.04).every((depth) => {
    const point = urbanDoor(lot, depth)
    return (
      clearCityGround(point) &&
      !neighbors.some((area) => !area.footpath && insideUrbanLot(area, point, 0.26))
    )
  })
}

const nearbyOffsets = Array.from({ length: 49 }, (_, i) =>
  Array.from({ length: 49 }, (_, j) => [(i - 24) * 0.46, (j - 24) * 0.46] as const),
)
  .flat()
  .sort(([x, z], [otherX, otherZ]) => Math.hypot(x, z) - Math.hypot(otherX, otherZ))

export function fitDistrictHouse(house: UrbanLot, reserved: Area[], doors: Area[]) {
  const neighbors = reserved.filter(
    ({ center }) =>
      Math.abs(center.x - house.center.x) < 20 && Math.abs(center.y - house.center.y) < 39,
  )
  const protectedAreas = [...neighbors, ...doors]
  for (const [x, z] of nearbyOffsets) {
    const lot = { ...house, center: offset(house.center, x, z) }
    if (protectedAreas.some((area) => overlaps(lot, area))) continue
    const front = frontOptions(lot).find((option) => openFront(option, neighbors))
    if (front && clearHouseInterior(front)) return front
  }
  return undefined
}
