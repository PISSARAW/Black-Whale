import type { Graph } from './graph'
import { allowed, type Options } from './cost'
import type { Atlas } from '../../types'
// Count unordered city pairs by connected component. Keep isolated cities
// in the denominator even if they have no accessible transport stop.
export function coverage(atlas: Atlas, graph: Graph, options: Options) {
  const total = atlas.directory?.filter((item) => item.kind === 'city').length ?? 0
  const unseen = new Set(graph.nodes.keys())
  const neighbours = new Map<number, number[]>()
  let links = 0
  for (const edge of graph.edges) {
    if (!allowed(edge, options)) continue
    links++
    neighbours.set(edge.from, [...(neighbours.get(edge.from) ?? []), edge.to])
    neighbours.set(edge.to, [...(neighbours.get(edge.to) ?? []), edge.from])
  }
  return {
    total,
    ...components(graph, unseen, neighbours),
    possible: (total * (total - 1)) / 2,
    links,
  }
}
function components(graph: Graph, unseen: Set<number>, neighbours: Map<number, number[]>) {
  let pairs = 0,
    served = 0
  for (const id of unseen) {
    const stack = [id]
    let count = 0
    while (stack.length) {
      const n = stack.pop()!
      if (!unseen.delete(n)) continue
      if (graph.nodes.get(n)?.city) count++
      for (const next of neighbours.get(n) ?? []) if (unseen.has(next)) stack.push(next)
    }
    if (count > 1) served += count
    pairs += (count * (count - 1)) / 2
  }
  return { served, pairs }
}
