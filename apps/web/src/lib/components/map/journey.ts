import type { RouteAtlas, RoutePlace } from '$lib/shipRoutes'
import { anchorFor } from './markerProjection'
import { interiorPoint } from '$lib/tour/geometry'
import type { Journey, Point } from '../ship/shipSession.svelte'

// Same world frame as scripts/generate-deck-maps.py. Interiors have their own origin.
export function deckPoint([x, z]: readonly number[]): Point {
  return { x: 500 + x / 0.35, y: 300 + z / 0.35 }
}
export function placePoint(place: RoutePlace) {
  if (place.shape?.level === place.deck) return deckPoint(interiorPoint(place.shape.footprint))
  return anchorFor(place.deck, place.location)
}
export function extent(points: Point[]) {
  const x = points.map((p) => p.x)
  const y = points.map((p) => p.y)
  const width = Math.max(105, Math.max(...x) - Math.min(...x))
  const height = Math.max(80, Math.max(...y) - Math.min(...y))
  return {
    x: (Math.min(...x) + Math.max(...x) - width) / 2 - 36,
    y: (Math.min(...y) + Math.max(...y) - height) / 2 - 36,
    width: width + 72,
    height: height + 72,
  }
}

function landing(journey: Journey, i: number) {
  const place = journey.path[i]
  for (const other of [journey.path[i + 1], journey.path[i - 1]]) {
    if (!other || other.deck === place.deck) continue
    const at = journey.landings?.[place.space + '|' + other.space]
    if (at && place.shape?.level === place.deck) return deckPoint(at)
  }
  return null
}

function corridorAxes(place: RoutePlace) {
  if (place.category !== 'corridor' || !place.shape) return null
  const vertices = place.shape.footprint.map(deckPoint)
  const xs = [...new Set(vertices.map((p) => p.x))]
  const ys = [...new Set(vertices.map((p) => p.y))]
  return xs.length === 2 && ys.length === 2 ? { xs, ys } : null
}

// Two doors on the same long wall need a short perpendicular leg at
// each end. Otherwise the line follows the wall instead of the corridor.
function corridorLeg(place: RoutePlace, a: Point | null, b: Point | null) {
  if (!a || !b) return null
  const axes = corridorAxes(place)
  if (!axes) return null
  const { xs, ys } = axes
  if (a.y === b.y && Math.abs(xs[0] - xs[1]) > Math.abs(ys[0] - ys[1])) {
    const y = (ys[0] + ys[1]) / 2
    return { entry: { x: a.x, y }, exit: { x: b.x, y } }
  }
  if (a.x !== b.x || Math.abs(xs[0] - xs[1]) >= Math.abs(ys[0] - ys[1])) return null
  const x = (xs[0] + xs[1]) / 2
  return { entry: { x, y: a.y }, exit: { x, y: b.y } }
}

function crossingPoints(
  previous: Point,
  p: Point,
  passage: { door: Point | null; entry?: Point; exit?: Point },
) {
  const { door, entry, exit } = passage
  return [previous, exit, door, entry, p].filter((point): point is Point => !!point)
}

export function routeOnDeck(journey: Journey, deck: string) {
  const centers = journey.path.map((p, i) =>
    p.deck === deck ? (landing(journey, i) ?? placePoint(p)) : null,
  )
  const doors = journey.path.map((p, i) => {
    const previous = journey.path[i - 1]
    if (!centers[i] || !centers[i - 1]) return null
    const door = journey.doors[[previous.space, p.space].sort().join('|')]
    return door ? deckPoint(door) : null
  })
  // A long cross passage may be entered and left at the same end. Travelling
  // via its centre would add a spurious excursion halfway across the deck.
  const legs = journey.path.map((place, i) => corridorLeg(place, doors[i], doors[i + 1]))
  const points = centers.map((center, i) => {
    const a = legs[i]?.entry ?? doors[i],
      b = legs[i]?.exit ?? doors[i + 1]
    if (!a || !b) return center
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  })
  const segments = points.flatMap((p, i) => {
    const previous = points[i - 1]
    if (!p || !previous) return []
    const via = crossingPoints(previous, p, {
      door: doors[i],
      exit: legs[i - 1]?.exit,
      entry: legs[i]?.entry,
    })
    const aim = via.find((q) => Math.hypot(q.x - previous.x, q.y - previous.y) > 0.01)
    const angle = aim ? (Math.atan2(aim.y - previous.y, aim.x - previous.x) * 180) / Math.PI : null
    return [
      {
        i,
        angle,
        inferred: journey.reconstructed?.[i - 1],
        vertices: via,
        points: via.map(({ x, y }) => x + ',' + y).join(' '),
      },
    ]
  })
  // Successive doorways describe the actual approach. A midpoint in a narrow
  // vestibule can make two right-angle corners look like a single U-turn.
  const turns = points.map((p, i) => (i > 0 && i < points.length - 1 ? (doors[i] ?? p) : p))
  const frame = [...points, ...segments.flatMap((s) => s.vertices)].filter((p) => p !== null)
  return { points, segments, turns, frame }
}

export function mapJourney(atlas: RouteAtlas, path: string[], step: number): Journey {
  const passages = path.slice(1).map((id, i) => {
    const a = Number(path[i]),
      b = Number(id)
    return (
      atlas.edges.find(
        ([from, to, , both]) =>
          (from === a && to === b) || (both !== false && from === b && to === a),
      )?.[2] ?? ''
    )
  })
  const places = path.map((i) => atlas.places[Number(i)])
  const inferred = new Set(atlas.reconstructed)
  const reconstructed = places
    .slice(1)
    .map((p, i) => inferred.has([places[i].space, p.space].sort().join('|')))
  return {
    path: places,
    reconstructed,
    landings: atlas.landings,
    step,
    doors: atlas.doors ?? {},
    passages,
  }
}

function graphOf(atlas: RouteAtlas) {
  const graph = atlas.places.map(() => [] as number[])
  for (const [a, b, , both] of atlas.edges) {
    graph[a].push(b)
    if (both !== false) graph[b].push(a)
  }
  return graph
}

// A second simple route must omit at least one directed edge of the first.
function detour(graph: number[][], ends: number[], skip: number[]) {
  const queue = [ends[0]]
  const parents = new Map<number, number>([[ends[0], -1]])
  for (const node of queue) {
    if (node === ends[1]) break
    for (const next of graph[node]) {
      if (parents.has(next) || (node === skip[0] && next === skip[1])) continue
      parents.set(next, node)
      queue.push(next)
    }
  }
  if (!parents.has(ends[1])) return []
  const path: string[] = []
  for (let at = ends[1]; at !== -1; at = parents.get(at)!) path.unshift(String(at))
  return path
}

export function otherRoute(atlas: RouteAtlas, primary: string[]) {
  if (primary.length < 2) return []
  const graph = graphOf(atlas)
  const endpoints = [Number(primary[0]), Number(primary.at(-1))]
  let best: string[] = []
  for (let i = 1; i < primary.length; i++) {
    const path = detour(graph, endpoints, [Number(primary[i - 1]), Number(primary[i])])
    if (path.length && (!best.length || path.length < best.length)) best = path
    if (best.length === primary.length) break
  }
  return best
}
