import { rubicuta, type Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

const terraces: Point[][] = [
  [
    { x: 127.8, y: 430.4 },
    { x: 130.55, y: 430.85 },
    { x: 133.6, y: 431.3 },
    { x: 136.55, y: 431.85 },
  ],
  [
    { x: 135.55, y: 436.65 },
    { x: 138.3, y: 436.75 },
    { x: 140.6, y: 435.9 },
    { x: 142.45, y: 435.1 },
  ],
  [
    { x: 121.4, y: 435.95 },
    { x: 123.6, y: 435.55 },
    { x: 126.4, y: 435.45 },
    { x: 128.45, y: 436.05 },
  ],
  [
    { x: 134.55, y: 418.8 },
    { x: 131.35, y: 419.25 },
    { x: 128.65, y: 418.95 },
    { x: 126.4, y: 419.05 },
  ],
]

const visitorStops: Partial<Record<string, Point[]>> = {
  nara: [
    { x: 130.4, y: 429.8 },
    { x: 129.9, y: 427.85 },
  ],
  soren: [
    { x: 135.55, y: 431.75 },
    { x: 136.95, y: 430.85 },
  ],
}

export function rubicutaResidentRoutes() {
  return terraces
}

export function rubicutaRivalRoute(anchor: Point, actor: string, index: number) {
  const start = nearbyActorGround(anchor, openGround) ?? anchor
  const visit = visitorStops[actor]
  if (visit && distance(anchor, rubicuta) < 4.5) return [start, ...visit]
  const side = index % 2 ? -1 : 1
  return [
    start,
    offset(start, 0.6 * side, -1.35),
    offset(start, 1.65 * side, -2.35),
    offset(start, -1.4 * side, -2.5),
    offset(start, 1.25, 1.5),
  ]
}
