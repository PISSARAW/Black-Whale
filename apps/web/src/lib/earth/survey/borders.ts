import { cross, length, edges, type Edge } from './rings'
import type { Patch } from '../types'
export function overlap(a: Edge, b: Edge): Edge | undefined {
  const size = length(a)
  if (size < 1e-10 || b.some((p) => Math.abs(cross(a, p)) > size * 1e-10)) return
  const [[x, y], [u, v]] = a
  const dx = (u - x) / size,
    dy = (v - y) / size
  const t = b.map(([i, j]) => (i - x) * dx + (j - y) * dy)
  const start = Math.max(0, Math.min(...t)),
    end = Math.min(size, Math.max(...t))
  if (end - start > 1e-10)
    return [
      [x + start * dx, y + start * dy],
      [x + end * dx, y + end * dy],
    ]
}
export function shared(a: Patch, b: Patch) {
  const result: Edge[] = []
  for (const first of edges(a.ring))
    for (const second of edges(b.ring)) {
      const part = overlap(first, second)
      if (part) result.push(part)
    }
  return result
}
export function adjacent(p: Patch, all: Patch[]) {
  return all
    .filter((q) => q.id !== p.id && q.band === p.band && shared(p, q).length > 0)
    .map((q) => q.id)
}
