/** A traversable link in an already reader-filtered graph. Times are not map distances. */
export interface Passage {
  from: string
  to: string
  sourceId: string
  minSeconds?: number
  maxSeconds?: number
  bidirectional?: boolean
}

export interface ReachQuery {
  from: string
  availableSeconds?: number
}

export interface RouteQuery extends ReachQuery {
  to: string
  /** Only true when all possible connections and exceptions have been accounted for. */
  complete?: boolean
}

export interface RouteResult {
  status: 'FEASIBLE' | 'EXCLUDED' | 'UNKNOWN'
  path: string[]
  required: string[]
  sourceIds: string[]
  /** Lower bound along the example path. Missing minima remain unknown. */
  minimumSeconds: number | null
}

type Graph = Map<string, Passage[]>
type Weight = 'optimistic' | 'guaranteed' | 'hops'
type Visits = Map<string, { seconds: number; via?: Passage }>

function checkSeconds(value?: number) {
  if (value !== undefined && (!Number.isFinite(value) || value < 0))
    throw new RangeError('Expected finite, non-negative seconds')
}

function add(graph: Graph, passage: Passage) {
  const links = graph.get(passage.from) ?? []
  links.push(passage)
  graph.set(passage.from, links)
}

function graphFor(edges: readonly Passage[], query: ReachQuery) {
  checkSeconds(query.availableSeconds)
  if (!query.from.trim()) throw new Error('Missing departure')
  const graph: Graph = new Map()
  for (const edge of edges) {
    checkSeconds(edge.minSeconds)
    checkSeconds(edge.maxSeconds)
    if (!edge.from.trim() || !edge.to.trim() || !edge.sourceId.trim())
      throw new Error('Every passage requires two locations and a source')
    if ((edge.minSeconds ?? 0) > (edge.maxSeconds ?? Infinity))
      throw new RangeError('Inverted passage bounds')
    add(graph, edge)
    if (edge.bidirectional !== false) add(graph, { ...edge, from: edge.to, to: edge.from })
  }
  return graph
}

/** Zero is an optimistic bound only. It never certifies a traversal or becomes a reported time. */
function cost(edge: Passage, weight: Weight) {
  if (weight === 'hops') return 1
  if (weight === 'optimistic') return edge.minSeconds ?? 0
  return edge.maxSeconds ?? Infinity
}

function closest(frontier: Map<string, number>) {
  let best = ''
  let lowest = Infinity
  for (const [location, seconds] of frontier) {
    if (seconds < lowest) {
      best = location
      lowest = seconds
    }
  }
  return best
}

interface Search {
  weight: Weight
  avoid?: string
  destination?: string
}

/** Dijkstra with one pending distance per place. No enumeration of simple paths. */
function visit(graph: Graph, query: ReachQuery, search: Search): Visits {
  const visits: Visits = new Map([[query.from, { seconds: 0 }]])
  const frontier = new Map([[query.from, 0]])
  while (frontier.size) {
    const current = closest(frontier)
    if (current === search.destination) break
    frontier.delete(current)
    const elapsed = visits.get(current)!.seconds
    for (const via of graph.get(current) ?? []) {
      if (via.to === search.avoid) continue
      const seconds = elapsed + cost(via, search.weight)
      if (seconds >= (visits.get(via.to)?.seconds ?? Infinity)) continue
      visits.set(via.to, { seconds, via })
      frontier.set(via.to, seconds)
    }
  }
  return visits
}

function fits(visits: Visits, query: RouteQuery) {
  const arrival = visits.get(query.to)
  return arrival !== undefined && arrival.seconds <= (query.availableSeconds ?? Infinity)
}

function passageChain(visits: Visits, destination: string) {
  const chain: Passage[] = []
  let edge = visits.get(destination)?.via
  while (edge) {
    chain.push(edge)
    edge = visits.get(edge.from)?.via
  }
  return chain.reverse()
}

function lowerBound(chain: readonly Passage[]) {
  let seconds = 0
  for (const edge of chain) {
    if (edge.minSeconds === undefined) return null
    seconds += edge.minSeconds
  }
  return seconds
}

/** A necessary intermediate must lie on the witness and have no plausible bypass. */
function requiredStops(graph: Graph, query: RouteQuery, path: string[]) {
  if (!query.complete) return []
  return path.slice(1, -1).filter((avoid) => {
    const bypass = visit(graph, query, { weight: 'optimistic', avoid, destination: query.to })
    return !fits(bypass, query)
  })
}

/** Only an upper bound guarantees timely arrival. Without a deadline, connectivity suffices. */
function guaranteedWeight(query: ReachQuery): Weight {
  return query.availableSeconds === undefined ? 'hops' : 'guaranteed'
}

/** Includes the departure. Missing destinations may still be reachable via unknown links. */
export function reachableLocations(edges: readonly Passage[], query: ReachQuery): string[] {
  const visits = visit(graphFor(edges, query), query, { weight: guaranteedWeight(query) })
  const budget = query.availableSeconds ?? Infinity
  return [...visits]
    .filter(([, entry]) => entry.seconds <= budget)
    .map(([id]) => id)
    .sort()
}

export function routeBetween(edges: readonly Passage[], query: RouteQuery): RouteResult {
  if (!query.to.trim()) throw new Error('Missing destination')
  const graph = graphFor(edges, query)
  const best = visit(graph, query, { weight: guaranteedWeight(query), destination: query.to })
  const feasible = fits(best, query)
  const candidate = feasible
    ? best
    : visit(graph, query, { weight: 'optimistic', destination: query.to })
  const plausible = fits(candidate, query)
  const chain = passageChain(candidate, query.to)
  const path = plausible ? [query.from, ...chain.map((edge) => edge.to)] : []
  return {
    status: feasible ? 'FEASIBLE' : !plausible && query.complete ? 'EXCLUDED' : 'UNKNOWN',
    path,
    required: feasible ? requiredStops(graph, query, path) : [],
    sourceIds: [...new Set(chain.map((edge) => edge.sourceId))],
    minimumSeconds: candidate.has(query.to) ? lowerBound(chain) : null,
  }
}
