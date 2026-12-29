import type { SpaceCategory, Vec2 } from './tour/types'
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
  pair: { from: string; to: string },
  window?: TravelWindow,
) {
  if (!pair.from || !pair.to || pair.from === pair.to) return null
  if (!atlas.places[Number(pair.from)] || !atlas.places[Number(pair.to)]) return null
  const passages = atlasPassages(atlas)
  const result = inspectJourney(passages, pair, window)
  // Prefer circulation areas over shortcuts through a cabin or private office.
  // Keep the full graph for the set of unavoidable stops and time constraints.
  const allowed = (id: string) => {
    const place = atlas.places[Number(id)]
    return id === pair.from || id === pair.to || place.category === 'corridor'
  }
  if (result.path.every(allowed)) return result
  const publicPath = inspectJourney(
    passages.filter((p) => allowed(p.from) && allowed(p.to)),
    pair,
    window,
  )
  return publicPath.path.length ? { ...publicPath, required: result.required } : result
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
