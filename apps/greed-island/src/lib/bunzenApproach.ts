import type { Point } from '@black-whale/island-kit/geography'

export const bunzenVergeTrees = [
  { center: { x: 89.2, y: 253.3 }, height: 3.2 },
  { center: { x: 93.45, y: 251.35 }, height: 3.5 },
  { center: { x: 92.15, y: 244.1 }, height: 3.1 },
  { center: { x: 98.8, y: 242.65 }, height: 3.4 },
]

export function inBunzenApproach(point: Point) {
  return point.x >= 93.65 && point.x <= 98.55 && point.y >= 232.8 && point.y <= 246.15
}
