import type { Point } from './geography'

export const soufrabiCoastView = { x: 275, y: 371.5 }

export function inSoufrabiCoast(point: Point) {
  return point.x >= 268.8 && point.x <= 276 && point.y >= 352.9 && point.y <= 372.3
}
