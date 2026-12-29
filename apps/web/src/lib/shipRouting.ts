import type { RouteAtlas, RoutePlace } from './shipRoutes'

export function accessUncertain(place: RoutePlace) {
  return !!place.category && !['corridor', 'public', 'evacuation'].includes(place.category)
}

type Edge = { to: string; source: string; inferred: number; change: number }
type Graph = Map<string, Edge[]>
type Path = { path: string[]; sources: string[]; access: number; inferred: number; changes: number }
type Leg = { from: string; to: string; skip?: string }

function network(atlas: RouteAtlas) {
  const links: Graph = new Map()
  const inferred = new Set(atlas.reconstructed)
  const add = (a: number, b: number, source: string) => {
    const from = atlas.places[a],
      to = atlas.places[b]
    const key = [from.space, to.space].sort().join('|')
    const edges = links.get(String(a)) ?? []
    edges.push({
      to: String(b),
      source,
      inferred: Number(inferred.has(key)),
      change: Number(from.deck !== to.deck),
    })
    links.set(String(a), edges)
  }
  atlas.edges.forEach(([a, b, kind, both], i) => {
    add(a, b, kind + '-' + i)
    if (both !== false) add(b, a, kind + '-' + i)
  })
  return { links, places: atlas.places }
}

// Lexicographic weights: no number of saved doorways justifies a detour
// through a private room. The same order applies to every alternative.
function compare(a: Path, b: Path) {
  return (
    a.access - b.access ||
    a.inferred - b.inferred ||
    a.changes - b.changes ||
    a.path.length - b.path.length
  )
}

function origin(from: string): Path {
  return { path: [from], sources: [], access: 0, inferred: 0, changes: 0 }
}

function extend(path: Path, edge: Edge, uncertain: boolean): Path {
  return {
    path: [...path.path, edge.to],
    sources: [...path.sources, edge.source],
    access: path.access + Number(uncertain),
    inferred: path.inferred + edge.inferred,
    changes: path.changes + edge.change,
  }
}

type Network = ReturnType<typeof network>
function bestPath({ links, places }: Network, leg: Leg) {
  const best = new Map([[leg.from, origin(leg.from)]])
  const pending = new Set([leg.from])
  while (pending.size) {
    const at = [...pending].reduce((a, b) => (compare(best.get(a)!, best.get(b)!) <= 0 ? a : b))
    if (at === leg.to) return best.get(at)!
    pending.delete(at)
    for (const edge of links.get(at) ?? []) {
      if (leg.skip === at + '|' + edge.to) continue
      const next = extend(
        best.get(at)!,
        edge,
        edge.to !== leg.to && accessUncertain(places[Number(edge.to)]),
      )
      const previous = best.get(edge.to)
      if (previous && compare(previous, next) <= 0) continue
      best.set(edge.to, next)
      pending.add(edge.to)
    }
  }
  return null
}

// Every distinct simple path omits at least one directed edge of the first.
function alternative(graph: Network, path: string[]) {
  let best: Path | null = null
  for (let i = 1; i < path.length; i++) {
    const option = bestPath(graph, {
      from: path[0],
      to: path.at(-1)!,
      skip: path[i - 1] + '|' + path[i],
    })
    if (option && (!best || compare(option, best) < 0)) best = option
  }
  return best
}

export function otherRoute(atlas: RouteAtlas, path: string[]) {
  return alternative(network(atlas), path)?.path ?? []
}

function join(legs: Path[]) {
  const stops: number[] = []
  const trip = origin(legs[0].path[0])
  for (const leg of legs) {
    trip.path.push(...leg.path.slice(1))
    trip.sources.push(...leg.sources)
    trip.access += leg.access
    trip.inferred += leg.inferred
    trip.changes += leg.changes
    stops.push(trip.path.length - 1)
  }
  return { ...trip, stops: stops.slice(0, -1) }
}

export function rankedJourneys(atlas: RouteAtlas, points: string[], compareRoutes: boolean) {
  const graph = network(atlas)
  const legs: Path[] = []
  for (const [i, to] of points.slice(1).entries()) {
    const leg = bestPath(graph, { from: points[i], to })
    if (!leg) return { missing: { from: points[i], to } }
    legs.push(leg)
  }
  let second: ReturnType<typeof join> | null = null
  if (compareRoutes) {
    for (const [i, leg] of legs.entries()) {
      const detour = alternative(graph, leg.path)
      if (!detour) continue
      const candidate = join(legs.map((l, j) => (i === j ? detour : l)))
      if (!second || compare(candidate, second) < 0) second = candidate
    }
  }
  return { primary: join(legs), second }
}

// A nearby room must have an outward path through circulation spaces.
// Never expand a private room to recommend places on the far side of it.
export function nearbyPlaces(atlas: RouteAtlas, from: string) {
  const { links, places } = network(atlas)
  const source = places[Number(from)]
  if (!from || !source) return []
  const queue = [origin(from)]
  const seen = new Set([from])
  const found: Path[] = []
  for (const path of queue) {
    if (path.path.length > 3) continue
    for (const edge of links.get(path.path.at(-1)!) ?? []) {
      if (seen.has(edge.to)) continue
      seen.add(edge.to)
      const place = places[Number(edge.to)]
      const next = extend(path, edge, false)
      if (place.category === 'corridor') queue.push(next)
      if (!discoverable(place, source)) continue
      found.push(next)
    }
  }
  return closestLocations(places, found)
}

function discoverable(place: RoutePlace, source: RoutePlace) {
  return !place.transit && place.location !== source.location
}

function closestLocations(places: RoutePlace[], found: Path[]) {
  const locations = new Set<string>()
  return found
    .sort((a, b) => a.path.length - b.path.length || compare(a, b))
    .flatMap((p) => {
      const place = places[Number(p.path.at(-1))]
      if (locations.has(place.location)) return []
      locations.add(place.location)
      return [{ place, passages: p.path.length - 1, inferred: p.inferred }]
    })
    .slice(0, 4)
}
