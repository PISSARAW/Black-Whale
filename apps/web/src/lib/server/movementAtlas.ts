import { locationCoordinates } from '$lib/components/map/projection/tierAnchors'
import { includeCheckpoint } from './movementGate'
import { visibleFixtures } from './deckDetails'
import { shipAtlas } from './shipRoutes'
import { theShip } from '$lib/tour/blueprint'
import type { DeckDetails, RouteAtlas } from '$lib/shipRoutes'
import { distance, passengerFloorRoute } from '$lib/tour/floorRoute'
import { pointInPolygon } from '$lib/tour/geometry'
import { rankedJourneys } from '$lib/shipRouting'
import { deckPoint, mapJourney, routeOnDeck } from '$lib/components/map/journey'
import type { Vec2, Polygon } from '@black-whale/scene-kit/tour/types'
import { movements, type WindowFilters } from './warPeople'

type Row = Awaited<ReturnType<typeof movements>>['hits'][number]
const areas: Record<string, [string, string]> = {
  'tier-1-royal-residential-sector': ['Royal residential sector', 'Secteur résidentiel royal'],
  'tier-1-vvip-living-quarters': ['VVIP quarters', 'Quartiers VVIP'],
  'tier-1-queens-living-quarters': ['Queens’ quarters', 'Quartiers des reines'],
  'tier-1-lifeboats': ['Lifeboats', 'Canots de sauvetage'],
  'tier-3-political-ward': ['Political ward', 'Quartier politique'],
}
function xy(point: Vec2) {
  const { x, y } = deckPoint(point)
  return [Number(x.toFixed(2)), Number(y.toFixed(2))] as const
}
function path(points: Polygon) {
  return 'M' + points.map(xy).join('L') + 'Z'
}

function fittings(details?: DeckDetails) {
  if (!details) return { furniture: '', fixtures: '', columns: '', doors: '', stairs: [] }
  return {
    furniture: details.large + details.fine,
    fixtures: details.fixtures,
    columns: details.columns ?? '',
    doors: details.doors,
    stairs: details.stairs.map((s) => xy(s.at)),
  }
}

function titleFor(row: Row, fr: boolean) {
  if (row.door) return (fr ? 'Devant la chambre ' : 'Outside room ') + row.door
  return areas[row.location]?.[fr ? 1 : 0] ?? row.place
}

// Export only anonymous deck geometry. Labels and evidence on the blueprint
// can name future occupants even when the chapter filter hides their stops.
function drawing(atlas: RouteAtlas, deck: string, limit?: number) {
  const plan = theShip().plans.get(deck)!
  const admitted = new Set(atlas.places.flatMap((p) => (p.space ? [p.space] : [])))
  const spaces = plan.spaces.filter((s) => !atlas.restricted || admitted.has(s.id))
  const lines = plan.walls.filter(
    (w) => !w.structureId && !w.jambOf && (!atlas.restricted || admitted.has(w.spaceId)),
  )
  const details = atlas.details?.[deck]
  const rooms = spaces.flatMap((s) => {
    const number = s.id.match(/-room-(10\d\d)$/)?.[1]
    if (!number) return []
    const pin = locationCoordinates[deck]?.[s.id]
    return pin ? [{ x: pin.x, y: pin.y, number }] : []
  })
  return {
    volumes: visibleFixtures(plan, { rooms: admitted, limit })
      .filter((s) => s.base < 2 && s.kind !== 'duct')
      .map((s) => [s.kind, ...s.at, ...s.size, s.rotation, s.base, s.height, s.sides] as const),
    hull: path(plan.tier.hull),
    floors: spaces
      .filter((s) => s.category !== 'corridor')
      .map((s) => path(s.footprint))
      .join(''),
    publicAreas: spaces
      .filter((s) => s.category === 'public')
      .map((s) => path(s.footprint))
      .join(''),
    rooms,
    walls: [...new Set(lines.map((w) => [xy(w.start), xy(w.end)].sort().join('L')))]
      .map((line) => 'M' + line)
      .join(''),
    ...fittings(details),
  }
}

function pinFor(row: Row) {
  const { location, door } = row
  if (door) {
    const approach = theShip().spaces.get('tier-1-royal-residential-approach-' + door)
    if (approach) {
      const corners = approach.footprint.map(deckPoint)
      const mean = (axis: 'x' | 'y') =>
        corners.reduce((sum, p) => sum + p[axis], 0) / corners.length
      return { x: mean('x'), y: mean('y'), deck: approach.tierId }
    }
  }
  for (const [deck, anchors] of Object.entries(locationCoordinates)) {
    const point = anchors[location]
    if (point) return { x: point.x, y: point.y, deck }
  }
  return null
}

type Point = { x: number; y: number }
type Pin = NonNullable<ReturnType<typeof pinFor>>
type Visit = Row & { pin: Pin | null }

function endpoint(atlas: RouteAtlas, visit: Visit) {
  const { x, y, deck } = visit.pin!
  const point: Vec2 = [(x - 500) * 0.35, (y - 300) * 0.35]
  const index = atlas.places.findIndex(
    (p) => p.shape?.level === deck && pointInPolygon(point, p.shape.footprint),
  )
  return index < 0 ? '' : String(index)
}

function metres({ x, y }: Point): Vec2 {
  return [(x - 500) * 0.35, (y - 300) * 0.35]
}

// Keep Ship's door sequence, routing each span around the solid furniture.
// The full collision mesh must never influence a chapter-limited drawing.
function avoidObstacles(deck: string, points: Point[]) {
  const plan = theShip().plans.get(deck)!
  const path = [points[0]]
  let from = metres(points[0])
  for (const point of points.slice(1)) {
    const to = metres(point)
    if (distance(from, to) < 0.1) continue
    const steps = passengerFloorRoute(plan, from, to)
    if (!steps.length) return []
    path.push(...steps.map(deckPoint))
    from = to
  }
  path[path.length - 1] = points.at(-1)!
  return path
}

// Only draw a connection when Ship can walk the entire leg on this deck.
// Coordinates alone leave a straight line through the walls of the suites.
function trace(atlas: RouteAtlas, from: Visit, to: Visit) {
  const a = from.pin!,
    b = to.pin!
  const start = endpoint(atlas, from),
    end = endpoint(atlas, to)
  if (!start || !end || start === end) return []
  const trip = rankedJourneys(atlas, [start, end], false)
  if (!trip.primary) return []
  const journey = mapJourney(atlas, trip.primary.path, 0)
  if (journey.path.some((p) => p.shape?.level !== a.deck)) return []
  const route = routeOnDeck(journey, a.deck)
  const points = route.segments.flatMap((s) => s.vertices.slice(1))
  const raw = [a, ...points.slice(0, -1), b]
  const walk = atlas.restricted ? raw : avoidObstacles(a.deck, raw)
  return walk.map(({ x, y }) => ({ x: +x.toFixed(2), y: +y.toFixed(2) }))
}

function pathsFor(atlas: RouteAtlas) {
  const previous = new Map<string, Visit>()
  const cache = new Map<string, Point[]>()
  return (visit: Visit) => {
    const before = previous.get(visit.id)
    previous.set(visit.id, visit)
    if (
      !before?.pin ||
      !visit.pin ||
      before.order + 1 !== visit.order ||
      before.pin.deck !== visit.pin.deck
    )
      return []
    const key = [before.pin.deck, before.pin.x, before.pin.y, visit.pin.x, visit.pin.y].join(',')
    if (!cache.has(key)) cache.set(key, trace(atlas, before, visit))
    return cache.get(key)!
  }
}

export async function movementAtlas(filters: WindowFilters) {
  const data = await movements({ ...filters, room: '', query: '' })
  const fr = filters.locale === 'fr'
  const limit = filters.mapLimit === null ? undefined : filters.chapter
  const locations =
    limit === undefined
      ? theShip().blueprint.spaces.flatMap((s) => (s.locationId ? [{ slug: s.locationId }] : []))
      : data.hits.map((s) => ({ slug: s.location }))
  const atlas = shipAtlas(locations, limit)
  if (limit !== undefined) atlas.restricted = true
  includeCheckpoint(atlas)
  const incoming = pathsFor(atlas)
  const hits = data.hits
    .sort((a, b) => a.chapter - b.chapter || a.order - b.order)
    .map((row) => {
      const title = titleFor(row, fr)
      const pin = pinFor(row)
      const space = row.space ? theShip().spaces.get(row.space) : undefined
      const shape = space && space.tierId === pin?.deck && !row.door ? path(space.footprint) : null
      return { ...row, title, pin, shape, via: incoming({ ...row, pin }) }
    })
  const decks = new Set(hits.flatMap((hit) => (hit.pin ? [hit.pin.deck] : [])))
  return {
    hits,
    room: hits.some((h) => h.place === filters.room || h.title === filters.room)
      ? filters.room
      : '',
    plans: Object.fromEntries([...decks].map((deck) => [deck, drawing(atlas, deck, limit)])),
  }
}
