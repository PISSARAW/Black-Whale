import { rankedJourneys } from './shipRouting'
import type { SpaceCategory, Vec2 } from '@black-whale/scene-kit/tour/types'
import {
  inspectJourney,
  reachableLocations,
  type Passage,
  type TravelWindow,
} from '@black-whale/world-model'

export type RoomShape = { level: string; footprint: (readonly [number, number])[]; height: number }
export type RoutePlace = {
  transit?: true
  category?: SpaceCategory
  shape?: RoomShape
  space?: string
  name: string
  nameFr: string
  location: string
  deck: string
}
export type Landing = {
  at: Vec2
  target?: { deck: string; at: Vec2 }
  inferred: boolean
  kind: 'stair' | 'bulkhead'
}
export type DeckDetails = {
  large: string
  fine: string
  doors: string
  stairs: Landing[]
  fixtures: string
  columns?: string
}
export interface RouteAtlas {
  restricted?: true
  exitOnly?: string
  reconstructed?: string[]
  landings?: Record<string, Vec2>
  details?: Record<string, DeckDetails>
  doors?: Record<string, readonly number[]>
  places: RoutePlace[]
  edges: [number, number, string, boolean?][]
}

export function atlasPassages(atlas: RouteAtlas): Passage[] {
  return atlas.edges.map(([a, b, kind, bidirectional], i) => ({
    bidirectional,
    from: String(a),
    to: String(b),
    sourceId: kind + '-' + i,
  }))
}

export function planTrip(
  atlas: RouteAtlas,
  pair: { from: string; to: string; stops?: string[] },
  window?: TravelWindow,
) {
  const points = [pair.from, ...(pair.stops ?? []), pair.to]
  if (new Set(points).size !== points.length) return null
  if (points.some((id) => !id || !atlas.places[Number(id)])) return null
  const passages = atlasPassages(atlas)
  const ranked = rankedJourneys(atlas, points, !!pair.stops)
  if (ranked.missing)
    return {
      ...inspectJourney(passages, ranked.missing, window),
      missing: ranked.missing,
      stops: [] as number[],
      second: null,
    }
  // Connectivity and mandatory passages come from the full admissible
  // graph. The atlas has no timed edges, even when the story has a clock.
  const legs = points
    .slice(1)
    .map((to, i) => inspectJourney(passages, { from: points[i], to }, window))
  return {
    ...legs[0],
    required: [...new Set(legs.flatMap((leg) => leg.required))],
    path: ranked.primary.path,
    sourceIds: ranked.primary.sources,
    stops: ranked.primary.stops,
    second: ranked.second,
    missing: null,
  }
}

export function connectedPlaces(atlas: RouteAtlas, origin: string) {
  if (!origin || !atlas.places[Number(origin)]) return new Set<string>()
  return new Set(reachableLocations(atlasPassages(atlas), { from: origin }))
}

/** At this scene outsiders reach a duplicate. The occupied room is exit-only. */
export function isolateRoom(atlas: RouteAtlas, location: string): RouteAtlas {
  const inside = (i: number) => atlas.places[i].location === location
  return {
    ...atlas,
    exitOnly: location,
    edges: atlas.edges.flatMap<RouteAtlas['edges'][number]>((edge) => {
      const [a, b, kind, both] = edge
      if (inside(a) === inside(b)) return [edge]
      if (!inside(a) && both === false) return []
      return [inside(a) ? [a, b, kind, false] : [b, a, kind, false]]
    }),
  }
}
