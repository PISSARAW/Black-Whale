import type { Point } from '@black-whale/island-kit/geography'

export const doriasTurretHall = 'Édifice du chemin boisé'

export const doriasTrailTrees = [
  { center: { x: 123.5, y: 470.8 }, height: 4.65 },
  { center: { x: 125.3, y: 473.65 }, height: 4.38 },
  { center: { x: 128.9, y: 472.7 }, height: 3.75 },
  { center: { x: 128.1, y: 480.15 }, height: 4.47 },
  { center: { x: 132.5, y: 477.45 }, height: 4.1 },
]

export function inDoriasVista(point: Point) {
  return point.x >= 127.35 && point.x <= 131.15 && point.y >= 470.3 && point.y < 479.55
}
