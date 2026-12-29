import type { Atlas } from './atlas.svelte'
import type { Position, Size } from './geometry'
import type { Piece } from './layout'
import type { Edge, Point } from './model'

type Box = { left: number; right: number; top: number; bottom: number }
function box(p: Point, halfWidth: number, range: [number, number]): Box {
  return {
    left: p.x - halfWidth,
    right: p.x + halfWidth,
    top: p.y + range[0],
    bottom: p.y + range[1],
  }
}
function bounds(p: Piece, atlas: Atlas, size: Size) {
  const name = atlas.people.get(p.id)?.short ?? ''
  const narrow = size.width < 760
  const font = narrow ? 13 : 17
  const width = Math.min(narrow ? 95 : 163, name.length * font * 0.61)
  const base = p.radius * 0.48
  const lines = width < name.length * font * 0.56 ? 2 : 1
  return [
    box(p, p.radius * 1.14, [-p.height - 0.42 * p.radius, base]),
    box(p, width * 0.5 + 3, [base, base + font * lines * 1.3 + 7]),
  ]
}
function free({ x, y }: Point, blocks: Box[], pad: number) {
  return blocks.every(
    (b) => x < b.left - pad || x > b.right + pad || y < b.top - pad || y > b.bottom + pad,
  )
}
// A quadratic thread has a small handle at its midpoint. Slide the handle
// along the same curve before changing its bend to clear a tall piece.
function thread(a: Position, b: Position, blocks: Box[]) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const length = Math.hypot(dx, dy) || 1
  const bend = a.level && b.level ? 0 : (a.level ? -1 : 1) * 0.017 * length
  const arc = (t: number, d: number) => {
    const amount = (4 * t * (1 - t) * d) / length
    return { x: a.x + dx * t - dy * amount, y: a.y + dy * t + dx * amount }
  }
  for (const d of [bend, 16, -16, 29, -29, 42, -42]) {
    for (const pad of [10, 5]) {
      for (const t of [0.5, 0.4, 0.6, 0.305, 0.695, 0.22, 0.78]) {
        const handle = arc(t, d)
        if (free(handle, blocks, pad)) return { handle, control: arc(0.5, d * 2) }
      }
    }
  }
  return { handle: arc(0.5, bend), control: arc(0.5, bend * 2) }
}
function draw(edge: Edge, byId: Map<string, Piece>, blocks: Box[]) {
  const a = byId.get(edge.a)!,
    b = byId.get(edge.b)!
  const { handle, control } = thread(a, b, blocks)
  blocks.push(box(handle, 18, [-18, 18]))
  const d = 'M' + a.x + ' ' + a.y + ' Q' + control.x + ' ' + control.y + ' ' + b.x + ' ' + b.y
  return {
    edge,
    d,
    ...handle,
    outer: !!(a.level && b.level),
    length: Math.hypot(b.x - a.x, b.y - a.y),
  }
}
export function threads(atlas: Atlas, entries: Piece[], size: Size) {
  const blocks = entries.flatMap((piece) => bounds(piece, atlas, size))
  const byId = new Map(entries.map((v) => [v.id, v]))
  return atlas.visible.map((edge) => draw(edge, byId, blocks))
}
