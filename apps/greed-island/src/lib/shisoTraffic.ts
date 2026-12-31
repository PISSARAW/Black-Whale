import { shiso, type Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

export function shisoPoints(offsets: [x: number, z: number][]) {
  return offsets.map(([x, z]) => offset(shiso, x, z))
}

export function shisoResidentRoutes() {
  return [
    shisoPoints([
      [3.5, 0.65],
      [6.8, 0.9],
      [9.6, 1.35],
    ]),
    shisoPoints([
      [-9.2, 0.85],
      [-6.6, 0.7],
      [-4.25, 0.55],
    ]),
    shisoPoints([
      [3.5, 6.35],
      [5.8, 6.22],
      [8.4, 6.45],
    ]),
  ]
}

const campWalks = {
  nara: shisoPoints([
    [-2.65, 0.35],
    [-4.25, 0.24],
  ]),
  soren: shisoPoints([
    [2.65, 0.42],
    [4.25, 0.12],
  ]),
}

export function shisoRivalRoute(anchor: Point, actor: string) {
  if (distance(anchor, shiso) > 5) return
  const start = nearbyActorGround(anchor, openGround)
  if (!start) return
  const route = actor === 'nara' ? campWalks.nara : actor === 'soren' ? campWalks.soren : undefined
  if (route) return [start, ...route]
}
