import { limeiroLowerTownArrival, type Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

export function limeiroResidentRoutes() {
  return [
    [
      { x: 188.85, y: 181.5 },
      { x: 187.4, y: 182.3 },
      { x: 186, y: 183.1 },
      { x: 184.6, y: 183.4 },
    ],
    [
      { x: 169.05, y: 182.3 },
      { x: 169.3, y: 184.25 },
      { x: 169.1, y: 186.5 },
      { x: 169.15, y: 189.4 },
    ],
    [
      { x: 184.7, y: 165.55 },
      { x: 184.8, y: 163.85 },
      { x: 185.35, y: 162.05 },
      { x: 185.65, y: 161.15 },
    ],
    [
      { x: 173.65, y: 184.35 },
      { x: 175.95, y: 184.45 },
      { x: 177.75, y: 185.35 },
    ],
  ]
}

export function limeiroRivalRoute(anchor: Point, index: number) {
  const start = nearbyActorGround(anchor, openGround) ?? anchor
  if (distance(start, limeiroLowerTownArrival) < 4.5)
    return [start, { x: 191.95, y: 180.95 }, { x: 192.9, y: 182.95 }, { x: 192.75, y: 185.16 }]
  const side = index % 2 ? -1 : 1
  return [
    start,
    offset(start, 0.45 * side, 1.2),
    offset(start, 0.85 * side, 2.45),
    offset(start, -1.25, 1.2),
  ]
}
