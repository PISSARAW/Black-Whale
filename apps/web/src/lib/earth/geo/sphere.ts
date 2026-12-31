import { angle } from '../navigation'
import {
  spherical,
  normalized,
} from '../../../../../../packages/canon-compiler/src/geography/atlas/planet'
import type { XY } from '../types'
export type Vector = readonly [number, number, number]
export function vector(point: XY, outer = true): Vector {
  const [lon, lat] = spherical(point, outer)
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)]
}
export function length(points: XY[], outer = true) {
  return points.slice(1).reduce((sum, p, i) => sum + angle(points[i]!, p, outer), 0)
}
export function leg(
  a: XY,
  b: XY,
  { count = 64, outer = true }: { count?: number; outer?: boolean } = {},
): XY[] {
  if (!Number.isInteger(count) || count < 1 || count > 512) throw Error('Invalid subdivision')
  const u = vector(a, outer),
    v = vector(b, outer),
    theta = (angle(a, b, outer) * Math.PI) / 180
  if (theta < 1e-10) return [a, b]
  const result: XY[] = [a]
  for (let i = 1; i < count; i++) {
    const s = Math.sin((1 - i / count) * theta),
      t = Math.sin((i / count) * theta)
    const x = u[0] * s + v[0] * t,
      y = u[1] * s + v[1] * t,
      z = u[2] * s + v[2] * t
    result.push(normalized([Math.atan2(y, x), Math.atan2(z, Math.hypot(x, y))], outer))
  }
  return [...result, b]
}
export const km = (degrees: number, radius: number) => ((degrees * Math.PI) / 180) * radius
