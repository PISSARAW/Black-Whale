import type { Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

export const banditRivalAnchor = { x: 150.7, y: 399.5 }

export function banditResidentRoutes() {
  return [
    [
      { x: 143.2, y: 404.12 },
      { x: 144.55, y: 404.14 },
      { x: 145.76, y: 404.32 },
      { x: 147.05, y: 404.17 },
    ],
    [
      { x: 153.15, y: 398.15 },
      { x: 153.05, y: 397.13 },
      { x: 151.95, y: 397 },
      { x: 150.7, y: 397.15 },
    ],
    [
      { x: 145.35, y: 406.49 },
      { x: 146.55, y: 406.35 },
      { x: 147.1, y: 407.05 },
      { x: 147.05, y: 408.92 },
    ],
  ]
}

export function banditRivalRoute(anchor: Point, index: number) {
  const start = nearbyActorGround(anchor, openGround) ?? anchor
  if (distance(start, banditRivalAnchor) < 0.6)
    return [start, { x: 152.05, y: 399.5 }, { x: 153.45, y: 399.35 }, { x: 154.7, y: 398.8 }]
  const side = index % 2 === 0 ? 1 : -1
  return [
    start,
    offset(start, 0.57 * side, 1.15),
    offset(start, 1.36 * side, 1),
    offset(start, 1.27 * side, -0.5),
  ]
}
