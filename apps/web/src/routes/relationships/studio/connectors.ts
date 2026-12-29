import type { Piece } from './document'
import type { Point } from '../model'

export const anchorable = (p: Piece) => p.kind !== 'arrow' && p.kind !== 'pen'
const center = (p: Piece) => ({ x: p.x + p.w / 2, y: p.y + p.h / 2 })
function boundary(p: Piece, toward: Point) {
  const c = center(p)
  const dx = toward.x - c.x,
    dy = toward.y - c.y
  const x = Math.abs(dx) / (p.w / 2 + 6),
    y = Math.abs(dy) / (p.h / 2 + 6)
  const norm = p.kind === 'ellipse' ? Math.hypot(x, y) : Math.max(x, y)
  const ratio = 1 / Math.max(1, norm)
  return { x: c.x + dx * ratio, y: c.y + dy * ratio }
}
export function attach(arrow: Piece, from?: Piece, to?: Piece): Piece {
  const a = from ? center(from) : { x: arrow.x, y: arrow.y }
  const b = to ? center(to) : { x: arrow.x + arrow.w, y: arrow.y + arrow.h }
  const start = from ? boundary(from, b) : a
  const end = to ? boundary(to, a) : b
  return {
    ...arrow,
    ...start,
    w: end.x - start.x,
    h: end.y - start.y,
    startId: from?.id,
    endId: to?.id,
  }
}
function hit(items: Piece[], p: Point) {
  return items.findLast(
    (i) =>
      anchorable(i) &&
      p.x >= i.x - 12 &&
      p.y >= i.y - 12 &&
      p.x <= i.x + i.w + 12 &&
      p.y <= i.y + i.h + 12,
  )
}
export function snap(arrow: Piece, items: Piece[]) {
  const from = hit(items, arrow)
  const to = hit(items, { x: arrow.x + arrow.w, y: arrow.y + arrow.h })
  return attach(arrow, from, from !== to ? to : undefined)
}
export function connect(items: Piece[]) {
  const nodes = new Map(items.filter(anchorable).map((i) => [i.id, i]))
  return items.map((i) => {
    if (i.kind !== 'arrow' || (!i.startId && !i.endId)) return i
    return attach(i, nodes.get(i.startId ?? ''), nodes.get(i.endId ?? ''))
  })
}
export function copies(items: Piece[], group?: string) {
  const ids = new Map(items.map((i) => [i.id, crypto.randomUUID()]))
  return items.map((i) => ({
    ...i,
    id: ids.get(i.id)!,
    x: i.x + 26,
    y: i.y + 26,
    locked: false,
    group,
    startId: ids.get(i.startId ?? ''),
    endId: ids.get(i.endId ?? ''),
  }))
}
