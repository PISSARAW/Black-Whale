import type { Point } from '@black-whale/island-kit/geography'

export const masadoraTrailTrees = [
  { center: { x: 118.75, y: 318.8 }, height: 3.8 },
  { center: { x: 122.8, y: 320.6 }, height: 3.35 },
  { center: { x: 120.5, y: 325.6 }, height: 3.2 },
]

export function inMasadoraApproach(point: Point) {
  return point.x >= 119.8 && point.x <= 129.85 && point.y >= 321.1 && point.y <= 327.65
}
