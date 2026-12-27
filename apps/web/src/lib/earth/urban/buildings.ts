import { lots, type Lot, type Block } from './blocks'
import type { Site } from './site'
export type Detail = 0 | 1 | 2
export function detail(scale: number): Detail {
  return scale < 1.4 ? 0 : scale < 2.4 ? 1 : 2
}
function build(s: Site, lot: Lot, index: number) {
  const { block: b, left, top, w, h } = lot
  const r = s.random(300 + b.i * 4 + index)
  const floors = b.district === 'core' ? 6 + Math.floor(15 * r) : 2 + Math.floor(4 * r)
  const inset = 0.095 + 0.022 * r
  const depth = 0.14 + 0.17 * s.random(800 + b.i * 4 + index)
  const dx = w === 1 ? depth : inset,
    dy = h === 1 ? depth : inset
  return { lot, x: left + dx, y: top + dy, w: w - 2 * dx, h: h - 2 * dy, base: b.z, floors }
}
export function buildings(s: Site, b: Block) {
  const count = b.district === 'works' ? 1 : s.random(b.i + 500) > 0.65 ? 3 : 2
  return lots(b, count).map((lot, i) => build(s, lot, i))
}
export type Building = ReturnType<typeof build>
