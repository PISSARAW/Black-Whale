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

// Within an orthogonal passage the usable strip can narrow along its
// length, e.g. behind Route C. Intersect the open cross-sections between
// both doors. A fork or disconnected section has no single centreline.
function centreline(polygon: Point[], a: number, b: number) {
  const xMin = Math.min(a, b),
    xMax = Math.max(a, b)
  const cuts = [
    xMin,
    ...new Set(polygon.map((p) => p.x).filter((x) => x > xMin && x < xMax)),
    xMax,
  ].sort((a, b) => a - b)
  let bottom = -Infinity,
    top = Infinity
  for (let i = 1; i < cuts.length; i++) {
    const x = (cuts[i - 1] + cuts[i]) / 2
    const edges = polygon.flatMap((p, j) => {
      const q = polygon[(j + 1) % polygon.length]
      return p.y === q.y && x > Math.min(p.x, q.x) && x < Math.max(p.x, q.x) ? [p.y] : []
    })
    if (edges.length !== 2) return null
    bottom = Math.max(bottom, Math.min(...edges))
    top = Math.min(top, Math.max(...edges))
  }
  return top > bottom ? (bottom + top) / 2 : null
}

function corridorLeg(place: RoutePlace, a: Point | null, b: Point | null) {
  if (!a || !b || place.category !== 'corridor' || !place.shape) return null
  const vertices = place.shape.footprint.map(deckPoint)
  if (a.y === b.y) {
    const y = centreline(vertices, a.x, b.x)
    return y === null ? null : { entry: { x: a.x, y }, exit: { x: b.x, y } }
  }
  if (a.x !== b.x) return null
  const x = centreline(
    vertices.map((p) => ({ x: p.y, y: p.x })),
    a.y,
    b.y,
  )
  return x === null ? null : { entry: { x, y: a.y }, exit: { x, y: b.y } }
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

export { otherRoute } from '$lib/shipRouting'
