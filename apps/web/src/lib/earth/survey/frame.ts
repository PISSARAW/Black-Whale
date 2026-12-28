import type { Atlas, XY } from '../types'
export function check(p: XY) {
  if (!p.every((n) => Number.isFinite(n) && n >= 0 && n <= 1))
    throw Error('Outside the atlas frame')
}
function axes(a: Atlas) {
  const inset = a.inset
  if (!inset) throw Error('No human inset')
  const [x, y] = inset.start
  const w = inset.end[0] - x,
    h = inset.end[1] - y
  if (!(w > 0 && h > 0)) throw Error('Empty inset')
  return { x, y, w, h }
}
export function fromHuman(a: Atlas, p: XY): XY {
  check(p)
  if (!a.outer) return p
  const { x, y, w, h } = axes(a)
  return [x + w * p[0], y + h * p[1]]
}
// Points outside the human inset must never acquire human-map coordinates.
export function humanPoint(a: Atlas, p: XY): XY | undefined {
  check(p)
  if (!a.outer) return p
  const { x, y, w, h } = axes(a)
  const [u, v] = [(p[0] - x) / w, (p[1] - y) / h]
  if (Math.min(u, v) < -1e-10 || Math.max(u, v) > 1 + 1e-10) return
  const clamp = (n: number) => Math.max(0, Math.min(n, 1))
  return [clamp(u), clamp(v)]
}
