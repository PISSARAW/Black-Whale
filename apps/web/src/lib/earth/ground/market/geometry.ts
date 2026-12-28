import { VISITOR_RADIUS } from '../../../walking/gait'
import type { Point } from '../metres'
import type { Shop } from './plan'
export type Part = {
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  color: number
  solid: boolean
}
export function block(
  parts: Part[],
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  solid = false,
) {
  parts.push({ x, y, z, w, h, d, color, solid })
}
// Shop coordinates measure depth from the street centre and lateral offset from the door.
export function local(parts: Part[], s: Shop) {
  return (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    solid = false,
  ) => block(parts, s.side * x, y, s.z + z, w, h, d, color, solid)
}
export function shell(parts: Part[], s: Shop) {
  const box = local(parts, s)
  box(9, 0.01, 0, 8, 0.02, 11, 0xcfa77a)
  box(13, 1.8, 0, 0.24, 3.6, 11, s.wall, true)
  for (const side of [-1, 1]) {
    box(9, 1.8, side * 5.5, 8, 3.6, 0.24, s.wall, true)
    box(5, 1.8, side * 3.35, 0.24, 3.6, 4.3, s.wall, true)
  }
  box(5, 3.17, 0, 0.24, 0.86, 2.4, s.wall)
  box(9, 3.65, 0, 8.35, 0.22, 11.4, s.roof)
}
export function walkable(parts: Part[]) {
  const obstacles = parts.filter((b) => b.solid)
  return ({ x, z }: Point) =>
    Math.abs(z) < 19.75 &&
    Math.abs(x) < 13 &&
    !obstacles.some(
      (b) =>
        Math.abs(x - b.x) < b.w / 2 + VISITOR_RADIUS &&
        Math.abs(z - b.z) < b.d / 2 + VISITOR_RADIUS,
    )
}
