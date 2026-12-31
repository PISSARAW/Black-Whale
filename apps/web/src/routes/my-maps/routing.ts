import { rankedJourneys } from '$lib/shipRouting'
import { mapJourney, routeOnDeck } from '$lib/components/map/journey'
import { routeMetrics } from '$lib/components/ship/routeMetrics'
import { pointInPolygon } from '@black-whale/scene-kit/tour/geometry-math'
import type { RouteAtlas } from '$lib/shipRoutes'
import { isDeck, type Deck, type Layer, type Pin, type Position } from './atlas'
import { routeStats, type Place } from './places'

export type Passage = { deck: Deck; points: string; inferred: boolean }
export type Leg = {
  from: number
  to: number
  metres: number | null
  via: string[]
  decks: Deck[]
  access: string[]
  inferred: number
  partial: boolean
  changes: number
  segments: Passage[]
}
export type Route = { metres: number; transfers: number; legs: Leg[]; missing: number[] }

function describe(atlas: RouteAtlas, path: string[], fr: boolean) {
  const journey = mapJourney(atlas, path, 0)
  const metrics = routeMetrics(journey)
  const decks = [...new Set(journey.path.map((p) => p.deck).filter(isDeck))]
  const segments = decks.flatMap((deck) =>
    routeOnDeck(journey, deck)
      .segments.filter(
        ({ i }) =>
          journey.path[i - 1].shape?.level === deck && journey.path[i].shape?.level === deck,
      )
      .map((s) => ({
        deck,
        points: s.points,
        inferred: !!s.inferred,
      })),
  )
  const name = (p: RouteAtlas['places'][number]) => (fr ? p.nameFr : p.name)
  return {
    ...metrics,
    decks,
    segments,
    via: journey.path.slice(1, -1).map(name),
    access: metrics.access.map(name),
  }
}

// Keep the graph behind the same spoiler gate as the catalogue. Pin coordinates
// must match the room anchor, even when a shared document supplies a space id.
export function planner(atlas: RouteAtlas | null, places: Place[], fr: boolean) {
  const indices = new Map(atlas?.places.map((p, i) => [p.space, String(i)]))
  const anchors = new Map(places.map((p) => [p.deck + '|' + p.x + '|' + p.y, p]))
  const cache = new Map<string, ReturnType<typeof describe> | null>()
  function id(pin: Pin) {
    const place = anchors.get(pin.deck + '|' + pin.x + '|' + pin.y)
    if (!place || (pin.space && place.space !== pin.space)) return
    return indices.get(place.space)
  }
  function leg(a: Pin, b: Pin) {
    const from = id(a),
      to = id(b)
    if (!atlas || !from || !to) return null
    const key = from + '|' + to
    if (!cache.has(key)) {
      const result = rankedJourneys(atlas, [from, to], false)
      cache.set(key, result.primary ? describe(atlas, result.primary.path, fr) : null)
    }
    return cache.get(key)
  }
  function route(layer: Layer): Route {
    const legs: Leg[] = [],
      missing: number[] = []
    const { pins, mode } = layer
    if (mode === 'direct') return { ...routeStats(pins), legs, missing }
    if (mode === 'ship')
      pins.slice(1).forEach((pin, i) => {
        const part = leg(pins[i], pin)
        if (!part) missing.push(i)
        else legs.push({ ...part, from: i, to: i + 1 })
      })
    return {
      legs,
      missing,
      metres: legs.reduce((n, l) => n + (l.metres ?? 0), 0),
      transfers: legs.reduce((n, l) => n + l.changes, 0),
    }
  }
  function room(at: Position) {
    if (!atlas) return
    return places.find((p) => {
      if (p.deck !== at.deck) return false
      const shape = atlas.places[Number(indices.get(p.space))]?.shape
      return (
        shape?.level === at.deck &&
        pointInPolygon([(at.x - 500) * 0.35, (at.y - 300) * 0.35], shape.footprint)
      )
    })
  }
  return { route, room, leg }
}
