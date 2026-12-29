import {
  inspectJourney,
  reachableLocations,
  type Passage,
  type TravelWindow,
} from '@black-whale/world-model'

export type RoomShape = { level: string; footprint: (readonly [number, number])[]; height: number }
export type RoutePlace = {
  shape?: RoomShape
  space?: string
  name: string
  nameFr: string
  location: string
  deck: string
}
export type DeckDetails = {
  large: string
  fine: string
  doors: string
  stairs: (readonly [number, number])[]
}
export interface RouteAtlas {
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
  return inspectJourney(atlasPassages(atlas), pair, window)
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
    edges: atlas.edges.map(([a, b, kind]) => {
      if (inside(a) === inside(b)) return [a, b, kind]
      return inside(a) ? [a, b, kind, false] : [b, a, kind, false]
    }),
  }
}
