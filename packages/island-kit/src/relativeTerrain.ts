import { aspect, caveShore, type Point } from './geography'

export const caveEntrance = { x: 293.5, y: 328 }
export const caveRoom = { x: 298.2, y: 328 }

export const grottoLookout = {
  center: { x: caveShore.x - 1.6, y: caveShore.y - 3.65 * aspect },
  halfDepth: 1.4,
  halfWidth: 3.21,
  stair: { start: -3.74, z: 2.12, width: 1.38, tread: 0.4, count: 10, rise: 0.147 },
}

function isOverStairwell(x: number, z: number, end: number) {
  return x < end && z > 1.32 && z < 2.92
}

export function grottoLookoutLevel(point: Point) {
  const { center, halfDepth, halfWidth, stair } = grottoLookout
  const x = point.x - center.x
  const z = (point.y - center.y) / aspect
  const end = stair.start + stair.tread * stair.count
  if (Math.abs(z - stair.z) < stair.width / 2 && x >= stair.start && x < end)
    return (Math.floor((x - stair.start) / stair.tread) + 1) * stair.rise
  if (Math.abs(x) > halfDepth || Math.abs(z) > halfWidth) return
  const onWall = Math.abs(x) > halfDepth - 0.21 || z > halfWidth - 0.2
  if (onWall || isOverStairwell(x, z, end)) return null
  return stair.count * stair.rise
}

export function caveHalfWidth(x: number) {
  return x < 295 ? 1.65 : 2.45
}

export function inCavePassage(point: Point) {
  return (
    point.x >= caveShore.x &&
    point.x <= 301 &&
    Math.abs(point.y - caveShore.y) / aspect < caveHalfWidth(point.x)
  )
}

export const hisokaWater = {
  center: { x: 98, y: 509 },
  width: 4.1,
  depth: 3.25,
  level: 6.7,
}

export function hisokaWaterRadius(point: Point) {
  const { center, width, depth } = hisokaWater
  return Math.hypot((point.x - center.x) / width, (point.y - center.y) / (depth * aspect))
}
