import { dorias, type Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

const streets: Point[][] = [
  [
    { x: 125.8, y: 458.05 },
    { x: 128.15, y: 457.95 },
    { x: 130.4, y: 458.05 },
    { x: 132, y: 458.15 },
  ],
  [
    { x: 123.35, y: 464.1 },
    { x: 126, y: 463.95 },
    { x: 128.95, y: 464.05 },
    { x: 131.35, y: 464 },
  ],
  [
    { x: 129.6, y: 467.85 },
    { x: 129.05, y: 467.1 },
    { x: 127.9, y: 465.35 },
    { x: 125.9, y: 464.7 },
  ],
  [
    { x: 121.8, y: 454.8 },
    { x: 119.3, y: 454.95 },
    { x: 116.9, y: 455.15 },
    { x: 114.2, y: 455.2 },
  ],
]

export function doriasResidentRoutes() {
  return streets
}

const timedStops: Partial<Record<string, Point[]>> = {
  nara: [
    { x: 126.75, y: 458.6 },
    { x: 126.35, y: 457.45 },
  ],
  soren: [
    { x: 130.12, y: 463.5 },
    { x: 129.85, y: 465.12 },
  ],
}

export function doriasRivalRoute(anchor: Point, actor: string, index: number) {
  const start = nearbyActorGround(anchor, openGround) ?? anchor
  const local = timedStops[actor]
  if (local && distance(anchor, dorias) < 4) return [start, ...local]
  const side = index % 2 ? -1 : 1
  const nearCasino = distance(anchor, dorias) < 9
  const spots = nearCasino
    ? [
        [1.4 * side, 0.1],
        [2.4 * side, 0.15],
        [2.2 * side, 1.15],
        [1.65 * side, 2.8],
        [-1.6 * side, 0],
      ]
    : [
        [0.35, -1.6],
        [0.7, -3.1],
        [1.55 * side, -2.35],
        [0.45, 1.8],
      ]
  return [start, ...spots.map(([x, z]) => offset(anchor, x, z))]
}
