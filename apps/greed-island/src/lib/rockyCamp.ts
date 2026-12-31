import type { Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { besideRock, rockyOutcrops } from './rockyOutcrops'
import { distance } from './terrain'

const rocks = rockyOutcrops()
export const rockyRivalAnchor = { x: 141.45, y: 373.6 }

export function rockyCampGround(point: Point) {
  return openGround(point) && !besideRock(point, rocks, 0.13)
}

export function rockyCampRoutes() {
  return [
    [
      { x: 143.95, y: 364.08 },
      { x: 143.85, y: 365.55 },
      { x: 144, y: 366.85 },
      { x: 143.95, y: 368.65 },
    ],
    [
      { x: 153.5, y: 364.1 },
      { x: 153.9, y: 365 },
      { x: 154.45, y: 365.75 },
      { x: 154.95, y: 367.4 },
    ],
    [
      { x: 139.25, y: 365.65 },
      { x: 139.55, y: 367.45 },
      { x: 139.65, y: 369.25 },
      { x: 140.15, y: 370.4 },
    ],
  ]
}

export function rockyCampRivalRoute(anchor: Point, index: number) {
  const start = nearbyActorGround(anchor, rockyCampGround) ?? anchor
  if (distance(start, rockyRivalAnchor) < 0.6)
    return [start, { x: 141.35, y: 372.3 }, { x: 141.15, y: 371.1 }, { x: 141.55, y: 369.75 }]
  const side = index % 2 ? -1 : 1
  return [
    start,
    offset(start, 0.35 * side, 1.1),
    offset(start, 0.75 * side, 1.65),
    offset(start, -0.5 * side, 0.9),
  ]
}
