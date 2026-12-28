import type { Graph } from './graph'
import { allowed, type Options } from './cost'
export function connections(graph: Graph, id: number, options: Options) {
  return graph.edges
    .filter((edge) => allowed(edge, options) && (edge.from === id || edge.to === id))
    .map((edge) => ({ id: edge.from === id ? edge.to : edge.from, mode: edge.mode, km: edge.km }))
    .sort((a, b) => a.km - b.km)
}
