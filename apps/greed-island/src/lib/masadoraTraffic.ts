import { masadora, type Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'

type Shift = readonly [number, number]

const routes: Shift[][] = [
  [
    [-7.5, 2.95],
    [-4.8, 3.15],
    [-1.95, 2.85],
    [-1.2, 0.75],
  ],
  [
    [0.8, 0],
    [1.9, 2.6],
    [3.5, 3.7],
    [5.5, 3.7],
    [7.05, 3.5],
  ],
  [
    [-1.7, 7.05],
    [-2.2, 4.4],
    [-0.5, 3.4],
    [1.45, 3.35],
  ],
  [
    [-7.55, -1.9],
    [-9.3, -2.35],
    [-12.1, -2.5],
    [-14.1, -1.45],
  ],
]

export function masadoraResidentRoutes() {
  return routes.map((route) => route.map((shift) => offset(masadora, ...shift)))
}

export function masadoraRivalRoute(anchor: Point, index: number) {
  const start = nearbyActorGround(anchor, openGround) ?? anchor
  const side = index % 2 ? -1 : 1
  const shifts: Shift[] = [
    [0.25 * side, -1.6],
    [0.35 * side, -3.2],
    [-0.5 * side, -4.5],
    [1.3 * side, -3.4],
  ]
  return [start, ...shifts.map((shift) => offset(anchor, ...shift))]
}
