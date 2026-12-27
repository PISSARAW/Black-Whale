import type { XY } from '../types'
import { duration } from './waters'
const length = (a: XY, b: XY) => Math.hypot(a[0] - b[0], 0.6 * (a[1] - b[1]))
export function sail(route: XY[], hours: number) {
  if (route.length < 2 || !Number.isFinite(hours)) throw Error('Invalid voyage')
  const segments = route.slice(1).map((b, i) => length(route[i]!, b))
  const fraction = Math.min(1, Math.max(0, hours / duration))
  let d = segments.reduce((s, n) => s + n, 0) * fraction
  let i = 0
  while (i < segments.length - 1 && d > segments[i]!) {
    d -= segments[i]!
    i++
  }
  const a = route[i]!,
    b = route[i + 1]!,
    t = Math.min(1, d / (segments[i] || 1))
  const at: XY = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  return { at, i, fraction, heading: Math.atan2((b[1] - a[1]) * 0.6, b[0] - a[0]) }
}
