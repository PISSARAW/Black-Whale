import type { Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { dock } from './portDock'
import { distance } from './terrain'

export const portRivalAnchor = { x: 116.9, y: 359.35 }

export function portResidentRoutes() {
  const { edge } = dock()
  return [
    [-3.15, -1.65, 0.45, 1.65].map((x) => offset(edge, x, 0.56)),
    [
      { x: 120.8, y: 368.85 },
      { x: 122.65, y: 368.9 },
      { x: 124.3, y: 368.75 },
      { x: 125.75, y: 368.72 },
    ],
    [
      { x: 121.55, y: 356.29 },
      { x: 119.85, y: 356.7 },
      { x: 118.85, y: 357.85 },
      { x: 118.4, y: 359 },
    ],
    [
      { x: 116.75, y: 365.85 },
      { x: 117.35, y: 367.3 },
      { x: 119.1, y: 367.85 },
      { x: 120.55, y: 367.85 },
    ],
  ]
}

export function portRivalRoute(anchor: Point, index: number) {
  const start = nearbyActorGround(anchor, openGround) ?? anchor
  if (distance(start, portRivalAnchor) < 0.5)
    return [start, { x: 116.45, y: 360.85 }, { x: 115.95, y: 362.85 }, { x: 115.95, y: 364.55 }]
  const side = index % 2 ? -1 : 1
  return [
    start,
    offset(start, 0.45 * side, 1.05),
    offset(start, 0.25 * side, 2.05),
    offset(start, -1.3, 0.9),
  ]
}
