import type { XY } from '../types'
import { inside } from '../journey/coasts'
import { check } from './frame'
export type Edge = readonly [XY, XY]
export function edges(ring: XY[]): Edge[] {
  return ring.slice(1).map((p, i) => [ring[i]!, p])
}
export function length([a, b]: Edge) {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}
export function cross([a, b]: Edge, p: XY) {
  return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
}
function crosses(a: Edge, b: Edge) {
  return cross(a, b[0]) * cross(a, b[1]) < 0 && cross(b, a[0]) * cross(b, a[1]) < 0
}
export function validate(ring: XY[]) {
  if (ring.length < 4 || length([ring[0]!, ring.at(-1)!]) > 1e-10) throw Error('Open polygon')
  ring.forEach(check)
  const lines = edges(ring)
  if (lines.some((l) => length(l) < 1e-10)) throw Error('Empty edge')
  if (lines.some((a) => lines.some((b) => crosses(a, b)))) throw Error('Crossing edges')
  if (Math.abs(lines.reduce((sum, e) => sum + cross(e, [0, 0]), 0)) < 1e-12)
    throw Error('Empty area')
}
export function coverage(ring: XY[], at: XY) {
  const on = edges(ring).some(
    ([a, b]) => Math.abs(length([a, at]) + length([at, b]) - length([a, b])) < 1e-11,
  )
  if (on) return 'edge'
  return inside(at, ring) ? 'inside' : 'outside'
}
