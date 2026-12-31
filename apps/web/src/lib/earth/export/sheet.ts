import type { Atlas, Pin, XY } from '../types'
import type { Trail } from '../trails/types'
import { humanPoint } from '../survey/frame'
export type Scope = 'world' | 'human' | 'countries' | 'favorites' | 'trail'
export type Selection = { numbering?: Pin[]; scope: Scope; favorites?: string[]; trail?: Trail }
export function position(p: Pin) {
  return p.survey?.precision === 'unknown' ? undefined : p.at
}
export function sheet(a: Atlas, s: Selection) {
  const allowed = a.pins.filter((p) => p.chapter <= (a.limit ?? Infinity))
  const byId = new Map(allowed.map((p) => [p.id, p]))
  const lookup = (ids: string[]) => [...new Set(ids)].flatMap((id) => byId.get(id) ?? [])
  switch (s.scope) {
    case 'human':
      return allowed.filter((p) => position(p) && humanPoint(a, p.at))
    case 'countries':
      return allowed.filter((p) => p.group === 'country')
    case 'favorites':
      return lookup(s.favorites ?? [])
    case 'trail':
      return lookup(trailIds(a, s.trail))
    default:
      return allowed
  }
}
export function projection(a: Atlas, s: Selection, pins: Pin[]) {
  const points = pins.flatMap((p) => (position(p) ? [p.at] : []))
  if (s.scope === 'world' || !points.length)
    return ([x, y]: XY): XY => [50 + x * 1500, 60 + y * 770]
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1])
  const left = Math.min(...xs),
    top = Math.min(...ys),
    w = Math.max(...xs) - left,
    h = Math.max(...ys) - top
  const span = Math.max(w, h, 0.09 / a.home) * 1.17
  return ([x, y]: XY): XY => [
    800 + ((x - left - w / 2) * 1500) / span,
    445 + ((y - top - h / 2) * 770) / span,
  ]
}
function trailIds(a: Atlas, trail?: Trail) {
  if (!trail || (trail.work && a.limit != null)) return []
  return trail.stops.filter((t) => t.ch <= (a.limit ?? Infinity)).map((t) => t.id)
}
