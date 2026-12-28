import { spherical } from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import type { XY } from './types'
export const centres = [30, 25, 0, -25, -30]
export function centreLatitude(raw: string | null) {
  return centres.find((n) => String(n) === raw) ?? 30
}
export const rad = Math.PI / 180
// Rotate the sphere as a whole. Pairwise distances and the atlas projection
// stay unchanged. Central meridian is a simulation convention.
export function geographic(at: XY, outer: boolean, centre = 30): XY {
  const [x, y] = spherical(at, outer)
  const q = centre * rad,
    forward = Math.cos(y) * Math.cos(x),
    east = Math.cos(y) * Math.sin(x)
  const north = Math.sin(y) * Math.cos(q) + forward * Math.sin(q)
  const zero = forward * Math.cos(q) - Math.sin(y) * Math.sin(q)
  return [Math.atan2(east, zero), Math.atan2(north, Math.hypot(east, zero))]
}
