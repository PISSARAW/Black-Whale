import type { DeckDetails, Landing, RouteAtlas } from '$lib/shipRoutes'
import { theShip } from '$lib/tour/blueprint'
import { interiorPoint, pointInPolygon, structureFootprint } from '$lib/tour/geometry'
import type { TierPlan } from '$lib/tour/blueprint'
import type { Vec2, Link } from '@black-whale/scene-kit/tour/types'

// Keep the blueprint's metre frame. Batch outlines by pen so a whole deck
// needs only a handful of SVG paths, with no names or source notes attached.
function point([x, y]: Vec2) {
  return Math.round(x * 100) / 100 + ',' + Math.round(y * 100) / 100
}

type Scope = { rooms: Set<string>; passages: Set<string>; limit?: number }

export function visibleFixtures(plan: TierPlan, scope: Pick<Scope, 'rooms' | 'limit'>) {
  return plan.structures.filter((item) => {
    if (!scope.rooms.has(item.spaceId) || item.aura) return false
    // A room may be known long before its furnishings are shown.
    return scope.limit === undefined || citedBy(item.source, scope.limit)
  })
}

function fixtures(plan: TierPlan, scope: Scope) {
  let large = '',
    fine = '',
    fixtures = ''
  for (const item of visibleFixtures(plan, scope)) {
    const path = 'M' + structureFootprint(item).map(point).join('L') + 'Z'
    if (Math.max(...item.size) >= 3) large += path
    else if (Math.max(...item.size) >= 1.25) fine += path
    else fixtures += path
  }
  return { large, fine, fixtures }
}

function citedBy(source: string, limit: number) {
  const chapters = source.match(/\b\d{3}\b/g)
  return (
    /\b(?:chs?\.?|chapters?)\s*\d{3}\b/i.test(source) &&
    !!chapters?.every((n) => Number(n) <= limit)
  )
}

function connected(a: string, b: string, scope: Scope) {
  return scope.passages.has([a, b].sort().join('|'))
}

// These are the reconstructed support positions used for collisions in
// the walk. Omit geometry without a chapter citation for capped readers.
function supports(plan: TierPlan, scope: Scope) {
  if (scope.limit !== undefined) return ''
  let path = ''
  for (const [id, centres] of plan.columns) {
    if (!scope.rooms.has(id)) continue
    for (const centre of centres) path += 'M' + point(centre) + 'm-.42-.42h.84v.84h-.84Z'
  }
  return path
}

function detailsFor(plan: TierPlan, scope: Scope): DeckDetails {
  const doors = plan.doorways
    .filter((d) => connected(d.a, d.b, scope))
    .map((d) => 'M' + point(d.start) + 'L' + point(d.end))
    .join('')
  return {
    ...fixtures(plan, scope),
    columns: supports(plan, scope),
    doors,
    stairs: stairways(plan, scope),
  }
}

// A schematic connection can be drawn on opposite sides of its two decks.
// If the blueprint only gives the departure coordinates, keep the other end
// within its own room rather than placing an entrance outside the hull.
export function landingPoint(id: string, at: Vec2) {
  const polygon = theShip().spaces.get(id)!.footprint
  return pointInPolygon(at, polygon) ? at : interiorPoint(polygon)
}

function landing(link: Link, at: Vec2, other: { id: string; at: Vec2 }): Landing {
  const ship = theShip()
  const deck = ship.spaces.get(other.id)!.tierId
  const origin = ship.spaces.get(link.from === other.id ? link.to : link.from)!.tierId
  return {
    at,
    kind: link.kind === 'bulkhead' ? 'bulkhead' : 'stair',
    inferred: link.provenance === 'inferred' || link.provenance === 'map',
    target:
      deck !== origin && ship.decks.some((d) => d.id === deck) ? { deck, at: other.at } : undefined,
  }
}

function crossing(link: Link) {
  return ['stair', 'bulkhead'].includes(link.kind) && !link.retractable && !link.viewOnly
}

function stairways(plan: TierPlan, scope: Scope) {
  const stairs: Landing[] = []
  const ship = theShip()
  for (const link of ship.links) {
    if (!crossing(link)) continue
    if (!connected(link.from, link.to, scope)) continue
    const to = landingPoint(link.to, link.atTo ?? link.at)
    const from = landingPoint(link.from, link.at)
    if (ship.spaces.get(link.from)?.tierId === plan.tier.id)
      stairs.push(landing(link, from, { id: link.to, at: to }))
    if (ship.spaces.get(link.to)?.tierId === plan.tier.id)
      stairs.push(landing(link, to, { id: link.from, at: from }))
  }
  return stairs
}

export function deckDetails(atlas: RouteAtlas, limit?: number) {
  const scope: Scope = {
    limit,
    rooms: new Set(atlas.places.flatMap((p) => (p.space ? [p.space] : []))),
    passages: new Set(
      atlas.edges.map(([a, b]) => [atlas.places[a].space, atlas.places[b].space].sort().join('|')),
    ),
  }
  const decks: Record<string, DeckDetails> = {}
  for (const tier of theShip().decks) {
    const plan = theShip().plans.get(tier.id)!
    if (!plan.spaces.some((space) => scope.rooms.has(space.id))) continue
    decks[tier.id] = detailsFor(plan, scope)
  }
  return decks
}
