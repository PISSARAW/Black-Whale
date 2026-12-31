import { bunzen, type Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'

export function bunzenResidentRoutes() {
  return [
    [
      { x: 94.6, y: 239.55 },
      { x: 94.45, y: 237.8 },
      { x: 94.55, y: 235.5 },
      { x: 94.65, y: 232.25 },
    ],
    [
      { x: 99.1, y: 233.3 },
      { x: 102.45, y: 233.25 },
      { x: 105.5, y: 233.25 },
      { x: 108.35, y: 233.25 },
    ],
    [
      { x: 113.8, y: 227.65 },
      { x: 113.95, y: 230 },
      { x: 114.05, y: 232.2 },
      { x: 113.85, y: 235.35 },
    ],
  ]
}

export function bunzenRivalRoute(anchor: Point, index: number) {
  const start = nearbyActorGround(anchor, openGround) ?? anchor
  const north = index % 2 === 0
  if (start.x > bunzen.x + 5)
    return [start, offset(start, 0.6, -1.2), offset(start, 0.2, -2.35), offset(start, 1.6, 0.75)]
  return [
    start,
    { x: 99.2, y: 238.25 },
    { x: 101.05, y: north ? 236.15 : 238.55 },
    { x: 103.15, y: north ? 234.8 : 239.15 },
  ]
}
