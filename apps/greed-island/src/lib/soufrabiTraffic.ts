import { soufrabi, type Point } from '@black-whale/island-kit/geography'
import { clearActorRoute, nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

const streets: Point[][] = [
  [
    { x: 265.4, y: 349.55 },
    { x: 264.9, y: 346.55 },
    { x: 264.4, y: 344.3 },
    { x: 264.4, y: 342.8 },
  ],
  [
    { x: 272.1, y: 345.45 },
    { x: 274.2, y: 345.82 },
    { x: 276.2, y: 346.15 },
    { x: 277, y: 346.22 },
  ],
  [
    { x: 269.4, y: 357 },
    { x: 270, y: 361 },
    { x: 271, y: 362 },
    { x: 271, y: 365.1 },
  ],
  [
    { x: 257.05, y: 336.3 },
    { x: 256.55, y: 339.3 },
    { x: 255.05, y: 340.05 },
    { x: 252.55, y: 340.8 },
  ],
]

export function soufrabiResidentRoutes() {
  return streets
}

export function soufrabiRivalRoute(anchor: Point, index: number) {
  const preferred = offset(anchor, ((index % 3) - 1) * 0.6, (index % 2) * 0.35)
  const start =
    openGround(anchor) && clearActorRoute(anchor, preferred, openGround)
      ? preferred
      : (nearbyActorGround(anchor, openGround) ?? anchor)
  if (distance(anchor, soufrabi) > 10)
    return [start, offset(start, 0.6, 1.5), offset(start, 0.25, 3.2)]
  return [
    start,
    { x: 263.76, y: 351.6 },
    { x: 263.7, y: 354.6 },
    { x: 263.7, y: 357.6 },
    { x: 265.6, y: 358.05 },
    offset(start, 0, -2.95),
    offset(start, -0.75, 1.65),
  ]
}
