import type { Point } from '@black-whale/island-kit/geography'
import { clearActorRoute, makeLocalPatrol } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'
import { lakeDistance } from './terrainField'

export const duckShallows = [
  { x: 141.62, y: 316.35 },
  { x: 142.11, y: 318.88 },
  { x: 142.35, y: 321.24 },
  { x: 142.86, y: 323.11 },
]

const deepWater = [
  { x: 146.35, y: 316.95 },
  { x: 147.05, y: 321.05 },
]
const offsets = [
  [0, 0],
  [0.61, 0.6],
  [0.36, -0.56],
] as const

export function duckFormation(point: Point) {
  return offsets.map(([x, z]) => offset(point, x, z))
}

export function swimmingGround(point: Point) {
  return duckFormation(point).every((spot) => lakeDistance(spot) > 0.58)
}

function openWater(focus: Point, from: Point) {
  return deepWater
    .filter((point) => clearActorRoute(from, point, swimmingGround))
    .sort((a, b) => distance(b, focus) - distance(a, focus))[0]
}

export function lakeDuckFlock() {
  const swim = makeLocalPatrol(duckShallows, swimmingGround)
  let disturbedAt: Point | undefined
  let wake = 0
  let refuge: Point | undefined

  function paddle(focus: Point, elapsed: number) {
    if (refuge) return swim.move(refuge, { speed: 2.04, elapsed })
    if (disturbedAt) {
      swim.face(focus)
      return 0
    }
    return swim.patrol({ speed: 0.68, elapsed }, 0.55)
  }

  return (focus: Point, elapsed: number) => {
    const gap = distance(swim.point, focus)
    const near = gap < 4.65 && lakeDistance(focus) < 0
    if (near && !disturbedAt) {
      disturbedAt = swim.point
      refuge = openWater(focus, swim.point)
    }
    if (disturbedAt && distance(disturbedAt, focus) > 7.1) {
      disturbedAt = undefined
      refuge = undefined
    }
    const moved = paddle(focus, elapsed)
    const pose = swim.pose(moved, elapsed, Boolean(disturbedAt))
    wake += (Math.min(1, pose.speed / 1.65) - wake) * (1 - Math.exp(-elapsed * 5))
    return { point: swim.point, pose, wake }
  }
}
