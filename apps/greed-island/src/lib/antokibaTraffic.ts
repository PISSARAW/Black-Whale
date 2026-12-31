import { antokiba, type Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'

type Shift = readonly [number, number]

const streetRoutes: Shift[][] = [
  [
    [-6.1, -5.05],
    [-3.35, -4.95],
    [-0.85, -4.8],
    [-0.85, -8.7],
  ],
  [
    [-0.8, 1.4],
    [-0.9, -2.35],
    [-0.75, -4.6],
    [0.2, -4.35],
    [3.15, -3.55],
  ],
  [
    [-6.05, 7.3],
    [-3.1, 7.65],
    [0.8, 7.6],
    [5.0, 7.58],
  ],
  [
    [10.4, 3.3],
    [10.3, 5.2],
    [9.6, 7.25],
    [6.8, 7.65],
    [3.25, 7.9],
  ],
]

function streetPoint(shift: Shift) {
  return offset(antokiba, ...shift)
}

export function antokibaResidentRoutes() {
  return streetRoutes.map((route) => route.map(streetPoint))
}

export function antokibaRivalRoute(anchor: Point, scripted: boolean) {
  const start = nearbyActorGround(anchor, openGround) ?? anchor
  const shifts: Shift[] = scripted
    ? [
        [0.35, 1.1],
        [-0.18, -1.05],
        [0.3, 0.65],
        [0.85, 0],
      ]
    : [
        [0.55, 2.4],
        [0.55, 5],
        [0.5, 7.4],
        [-2.4, 3.8],
        [2.4, 3.8],
      ]
  return [start, ...shifts.map((shift) => offset(anchor, ...shift))]
}
