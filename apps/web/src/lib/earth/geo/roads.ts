import type { Atlas, XY } from '../types'
import { transport } from './transport/network'
import { findRoute } from './transport/route'
export function network(atlas: Atlas) {
  const graph = transport(atlas)
  const pins = new Map([...graph.nodes].map(([id, node]) => [id, node.at]))
  const links = new Map<number, number[]>()
  for (const { mode, from, to } of graph.edges)
    if (mode === 'road') {
      links.set(from, [...(links.get(from) ?? []), to])
      links.set(to, [...(links.get(to) ?? []), from])
    }
  return { pins, links, graph }
}
export function drive({ pins, graph }: ReturnType<typeof network>, start: XY, end: XY) {
  const id = ([x, y]: XY) => [...pins].find(([, p]) => Math.hypot(p[0] - x, p[1] - y) < 1e-10)?.[0]
  const a = id(start),
    b = id(end)
  if (a === undefined || b === undefined) return
  const path = findRoute(graph, {
    start: a,
    end: b,
    options: { modes: ['road'], priority: 'distance', island: false },
  })
  if (path) return [start, ...path.stages.flatMap((edge) => edge.points.slice(1))]
}
