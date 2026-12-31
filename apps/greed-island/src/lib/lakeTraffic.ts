import type { Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

const northBank = { x: 137.25, y: 319.35 }
const southernPath = { x: 134.75, y: 325.65 }

export function lakeRivalAnchor(id: string) {
  return id === 'remi' ? southernPath : northBank
}

export function lakeResidentRoutes() {
  return [
    [
      { x: 138.45, y: 317.85 },
      { x: 138.58, y: 319.4 },
      { x: 138.6, y: 321.1 },
      { x: 138.68, y: 322.75 },
    ],
    [
      { x: 133.95, y: 318.25 },
      { x: 134.35, y: 319.45 },
      { x: 134.65, y: 321.35 },
      { x: 134.25, y: 323.55 },
    ],
    [
      { x: 136.85, y: 311.48 },
      { x: 138.4, y: 311.48 },
      { x: 139.65, y: 311.49 },
      { x: 140.92, y: 311.5 },
    ],
  ]
}

export function lakeRivalRoute(anchor: Point, index: number) {
  const start = nearbyActorGround(anchor, openGround) ?? anchor
  if (distance(anchor, northBank) < 0.6)
    return [start, { x: 137.3, y: 318.1 }, { x: 137.2, y: 316.85 }, { x: 137.05, y: 315.5 }]
  if (distance(anchor, southernPath) < 0.6)
    return [start, { x: 136.1, y: 325.75 }, { x: 137.45, y: 325.62 }, { x: 138.85, y: 325.45 }]
  const side = index % 2 ? -1 : 1
  return [
    start,
    offset(start, 0.45 * side, 1.05),
    offset(start, 0.65 * side, 2.15),
    offset(start, -0.55 * side, 0.75),
  ]
}
