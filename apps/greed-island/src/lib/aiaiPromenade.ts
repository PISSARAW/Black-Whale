import { aiaiPromenadeGate, type Point } from '@black-whale/island-kit/geography'

export const aiaiTrailTrees = [
  { center: { x: 120.5, y: 481.8 }, height: 3.8 },
  { center: { x: 124.55, y: 503.5 }, height: 4.45 },
  { center: { x: 122.2, y: 517.8 }, height: 3.9 },
  { center: { x: 108.5, y: 512.8 }, height: 4.25 },
  { center: { x: 101, y: 519 }, height: 3.85 },
  { center: { x: 94.2, y: 512.1 }, height: 3.6 },
  { center: { x: 82.75, y: 511.2 }, height: 3.28 },
  { center: { x: 90.15, y: 511.4 }, height: 2.62 },
]

function smooth(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

function promenadeCenter(y: number) {
  return aiaiPromenadeGate.x + 0.54 * Math.max(0, y - 509.6)
}

export function onAiaiApproach(point: Point) {
  return (
    point.y >= aiaiPromenadeGate.y &&
    point.y < 515 &&
    Math.abs(point.x - promenadeCenter(point.y)) < 2.35
  )
}

export function promenadeGrade(point: Point, height: number, gateHeight: () => number) {
  if (!onAiaiApproach(point)) return height
  const verge = 1 - smooth(Math.abs(point.x - promenadeCenter(point.y)), 0.8, 2.25)
  const cut = Math.min(height, gateHeight() + 2.5 * smooth(point.y, aiaiPromenadeGate.y, 514))
  return height + (cut - height) * verge * (1 - smooth(point.y, 512, 515))
}

export function inAiaiPromenade(point: Point) {
  return point.x >= 83.8 && point.x <= 85.18 && point.y >= 495.9 && point.y <= 510.05
}
