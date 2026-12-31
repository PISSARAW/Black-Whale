import { aiai, type Point } from '@black-whale/island-kit/geography'
import { nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

const promenades: Point[][] = [
  [
    { x: 84.9, y: 497.9 },
    { x: 84.8, y: 496.05 },
    { x: 84.85, y: 494.05 },
    { x: 85.65, y: 492.7 },
  ],
  [
    { x: 86.65, y: 487.3 },
    { x: 89.2, y: 487.35 },
    { x: 92.15, y: 487.6 },
    { x: 93.8, y: 486.75 },
  ],
  [
    { x: 90.9, y: 490 },
    { x: 88.4, y: 489.25 },
    { x: 86.4, y: 488.5 },
    { x: 85.9, y: 487.75 },
  ],
  [
    { x: 84.95, y: 503.45 },
    { x: 84.95, y: 506.5 },
    { x: 85.1, y: 508.65 },
    { x: 86.65, y: 509.75 },
  ],
]

const visitorStops: Partial<Record<string, Point[]>> = {
  nara: [
    { x: 82.4, y: 495.9 },
    { x: 81.7, y: 496.3 },
  ],
  soren: [
    { x: 87.08, y: 491.7 },
    { x: 86.65, y: 490.88 },
  ],
}

export function aiaiResidentRoutes() {
  return promenades
}

export function aiaiRivalRoute(anchor: Point, actor: string, index: number) {
  const start = nearbyActorGround(anchor, openGround) ?? anchor
  const visit = visitorStops[actor]
  if (visit && distance(anchor, aiai) < 4.5) return [start, ...visit]
  if (distance(anchor, aiai) <= 8)
    return [
      start,
      { x: 84.8, y: 497.15 },
      { x: 84.85, y: 495.6 },
      { x: 84.15, y: 494.35 },
      { x: 82.3, y: 493.8 },
    ]
  const side = index % 2 ? -1 : 1
  return [start, offset(start, 0.35 * side, 1.65), offset(start, 0.75 * side, 3.1)]
}
