import {
  distanceKm,
  planet,
  spherical,
  normalized,
} from '../../../../../../packages/canon-compiler/src/geography/atlas/planet'
import type { XY } from '../types'
import { duration } from './waters'
export function along(a: XY, b: XY, t: number): XY {
  if (t <= 0) return a
  if (t >= 1) return b
  const d = distanceKm(a, b) / planet.radiusKm
  if (d < 1e-12) return a
  const [x, y] = spherical(a),
    [u, v] = spherical(b)
  const m = Math.sin((1 - t) * d) / Math.sin(d),
    n = Math.sin(t * d) / Math.sin(d)
  const X = m * Math.cos(y) * Math.cos(x) + n * Math.cos(v) * Math.cos(u)
  const Y = m * Math.cos(y) * Math.sin(x) + n * Math.cos(v) * Math.sin(u)
  return normalized([
    Math.atan2(Y, X),
    Math.atan2(m * Math.sin(y) + n * Math.sin(v), Math.hypot(X, Y)),
  ])
}
export function track(points: XY[]) {
  const subdivisions = Math.max(16, Math.ceil(100 / Math.max(1, points.length - 1)))
  return points.flatMap((p, i) =>
    i === 0
      ? [p]
      : Array.from({ length: subdivisions }, (_, j) =>
          along(points[i - 1]!, p, (j + 1) / subdivisions),
        ),
  )
}
export function sail(route: XY[], hours: number) {
  if (route.length < 2 || !Number.isFinite(hours)) throw Error('Invalid voyage')
  const segments = route.slice(1).map((b, i) => distanceKm(route[i]!, b))
  const fraction = Math.min(1, Math.max(0, hours / duration))
  const totalKm = segments.reduce((s, n) => s + n, 0)
  const km = totalKm * fraction
  const kmh = totalKm / duration
  let d = km
  let i = 0
  while (i < segments.length - 1 && d > segments[i]!) {
    d -= segments[i]!
    i++
  }
  const a = route[i]!,
    b = route[i + 1]!,
    t = Math.min(1, d / (segments[i] || 1))
  const at = fraction === 1 ? route[route.length - 1]! : along(a, b, t)
  return {
    at,
    i,
    fraction,
    km,
    totalKm,
    kmh,
    knots: kmh / 1.852,
    heading: Math.atan2((b[1] - a[1]) * 0.6, b[0] - a[0]),
  }
}
