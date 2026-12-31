import type { Graph, Link, Mode } from './graph'
import { allowed, timing, type Options } from './cost'
export type Stage = Link & ReturnType<typeof timing>
export type Journey = { stages: Stage[]; km: number; hours: number; changes: number }
type State = Journey & { node: number; last?: Mode; visited: boolean }
export function findRoute(
  graph: Graph,
  { start, end, options, via }: { start: number; end: number; options: Options; via?: number },
): Journey | undefined {
  if (![start, end, via].every((id) => id === undefined || graph.nodes.has(id))) return
  const byTime = options.priority === 'time'
  const compare = (a: State, b: State) =>
    byTime ? a.hours - b.hours || a.km - b.km : a.km - b.km || a.hours - b.hours
  const queue: State[] = [
    {
      node: start,
      visited: via === undefined || via === start,
      km: 0,
      hours: 0,
      changes: 0,
      stages: [],
    },
  ]
  const done = new Set<string>()
  const adjacent = adjacency(graph, options)
  while (queue.length) {
    queue.sort(compare)
    const current = queue.shift()!
    if (current.node === end && current.visited) return current
    const key = current.node + '/' + current.last + '/' + current.visited
    if (done.has(key)) continue
    done.add(key)
    for (const edge of adjacent.get(current.node) ?? []) {
      const visited = hasVisited(current, edge, via)
      if (done.has(edge.to + '/' + edge.mode + '/' + visited)) continue
      const times = timing(edge, current.last)
      queue.push({
        node: edge.to,
        visited,
        last: edge.mode,
        km: current.km + edge.km,
        hours: current.hours + times.hours,
        changes: current.changes + Number(times.transfer),
        stages: [...current.stages, { ...edge, ...times }],
      })
    }
  }
}

function adjacency(graph: Graph, options: Options) {
  const adjacent = new Map<number, Link[]>()
  function add(edge: Link) {
    const links = adjacent.get(edge.from) ?? []
    links.push(edge)
    adjacent.set(edge.from, links)
  }
  for (const edge of graph.edges) {
    if (!allowed(edge, options)) continue
    add(edge)
    add({ ...edge, from: edge.to, to: edge.from, points: edge.points.slice().reverse() })
  }
  return adjacent
}
function hasVisited(current: State, edge: Link, via?: number) {
  return current.visited || edge.to === via
}
