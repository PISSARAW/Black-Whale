import { checkPoint, normalizeImage, type Frame, type Point } from '../coordinates.js'
import { validateShape } from '../geometry.js'
import type { PlaceId } from '../model.js'
export const sizes = { human: [256, 179], lake: [1000, 600] } as const
export type View = keyof typeof sizes
export type Source = 'world' | 'political' | 'regional' | 'voyage' | 'layout'
export type Meta = { id: string; place?: PlaceId; source: Source; host?: string; view?: View }
export function frame(view: View): Frame {
  return { kind: 'image', mapId: 'earth-v1-' + view }
}
export function plot(p: Point, view: View = 'human') {
  return normalizeImage(p, sizes[view])
}
export function pixels(p: Point, view: View = 'human'): Point {
  checkPoint(frame(view), p)
  return [p[0] * sizes[view][0], p[1] * sizes[view][1]]
}
export function vertices(s: string, view: View = 'human') {
  return s
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const values = pair.split(',')
      if (values.length !== 2 || values.some((v) => !v)) throw Error('Expected x,y')
      return plot([Number(values[0]), Number(values[1])], view)
    })
}
export function polygon(meta: Meta, open: Point[]) {
  const view = meta.view ?? 'human'
  if (open.length < 3) throw Error('Insufficient vertices')
  const points = [...open, open[0]!]
  validateShape(frame(view), { kind: 'polygon', points })
  return { ...meta, view, points, level: 'hypothesis' as const }
}
export type Area = ReturnType<typeof polygon>
// Follow an existing shoreline in digitization order, including both endpoints.
export function shore(area: Area, from: Point, to: Point) {
  const ring = area.points.slice(0, -1)
  const index = (p: Point) => ring.findIndex((q) => q[0] === p[0] && q[1] === p[1])
  const a = index(plot(from, area.view)),
    b = index(plot(to, area.view))
  if (a < 0 || b < 0) throw Error('Missing coast vertex ' + area.id)
  return a <= b ? ring.slice(a, b + 1) : [...ring.slice(a), ...ring.slice(0, b + 1)]
}
