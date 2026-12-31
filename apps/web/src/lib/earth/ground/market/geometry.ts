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
export type Box = {
  at: [number, number, number]
  size: [number, number, number]
  color: number
  solid?: boolean
}
export function block(
  parts: Part[],
  { at: [x, y, z], size: [w, h, d], color, solid = false }: Box,
) {
  parts.push({ x, y, z, w, h, d, color, solid })
}
// Shop coordinates measure depth from the street centre and lateral offset from the door.
export function local(parts: Part[], s: Shop) {
  return ({ at: [x, y, z], ...rest }: Box) =>
    block(parts, { ...rest, at: [s.side * x, y, s.z + z] })
}
export function shell(parts: Part[], s: Shop) {
  const box = local(parts, s)
  box({ at: [9, 0.01, 0], size: [8, 0.02, 11], color: 0xcfa77a })
  box({ at: [13, 1.8, 0], size: [0.24, 3.6, 11], color: s.wall, solid: true })
  for (const side of [-1, 1]) {
    box({ at: [9, 1.8, side * 5.5], size: [8, 3.6, 0.24], color: s.wall, solid: true })
    box({ at: [5, 1.8, side * 3.35], size: [0.24, 3.6, 4.3], color: s.wall, solid: true })
  }
  box({ at: [5, 3.17, 0], size: [0.24, 0.86, 2.4], color: s.wall })
  box({ at: [9, 3.65, 0], size: [8.35, 0.22, 11.4], color: s.roof })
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
