import type { Point } from '@black-whale/island-kit/geography'

export const soufrabiCoastView = { x: 275, y: 371.5 }

export function inSoufrabiCoast(point: Point) {
  return point.x >= 268.8 && point.x <= 276 && point.y >= 352.9 && point.y <= 372.3
}

export const soufrabiCoastStones = [
  { x: 267.7, y: 380.3 },
  { x: 270.7, y: 375.35 },
  { x: 275.4, y: 373.4 },
  { x: 272.45, y: 367.85 },
  { x: 269.9, y: 365.1 },
  { x: 270.9, y: 355.75 },
]
