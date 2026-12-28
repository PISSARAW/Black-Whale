import { roads } from '../island'
import { angle } from '../navigation'
import type { Atlas, XY } from '../types'
export function network(atlas: Atlas) {
  const pins = new Map(atlas.pins.filter((p) => p.island).map((p) => [Number(p.id.slice(3)), p.at]))
  const links = new Map<number, number[]>()
  for (const chain of roads)
    for (let i = 1; i < chain.length; i++) {
      const a = chain[i - 1]!,
        b = chain[i]!
      if (!pins.has(a) || !pins.has(b)) continue
      links.set(a, [...(links.get(a) ?? []), b])
      links.set(b, [...(links.get(b) ?? []), a])
    }
  return { pins, links }
}
export function drive(graph: ReturnType<typeof network>, start: XY, end: XY) {
  const { pins, links } = graph
  const id = (p: XY) => [...pins].find(([, q]) => angle(p, q) < 1e-7)?.[0]
  const a = id(start),
    b = id(end)
  if (a === undefined || b === undefined) return
  const queue = [{ id: a, path: [start], cost: 0 }],
    seen = new Set<number>()
  while (queue.length) {
    const current = queue.sort((u, v) => v.cost - u.cost).pop()!
    if (current.id === b) return current.path
    if (seen.has(current.id)) continue
    seen.add(current.id)
    for (const next of links.get(current.id) ?? []) {
      const p = pins.get(next)!
      queue.push({
        id: next,
        path: [...current.path, p],
        cost: current.cost + angle(current.path.at(-1)!, p),
      })
    }
  }
}
