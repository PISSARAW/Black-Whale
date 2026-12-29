import type { DeckDetails, RouteAtlas } from '$lib/shipRoutes'
import { theShip } from '$lib/tour/blueprint'
import { structureFootprint } from '$lib/tour/geometry'
import type { TierPlan } from '$lib/tour/blueprint'
import type { Vec2, Link } from '$lib/tour/types'

// Keep the blueprint's metre frame. Batch outlines by pen so a whole deck
// needs only a handful of SVG paths, with no names or source notes attached.
function point([x, y]: Vec2) {
  return Math.round(x * 100) / 100 + ',' + Math.round(y * 100) / 100
}

type Scope = { rooms: Set<string>; passages: Set<string>; limit?: number }

function fixtures(plan: TierPlan, scope: Scope) {
  let large = '',
    fine = ''
  for (const item of plan.structures) {
    if (!scope.rooms.has(item.spaceId) || item.aura) continue
    // A room may be known long before its furnishings are shown.
    if (scope.limit !== undefined && !citedBy(item.source, scope.limit)) continue
    const path = 'M' + structureFootprint(item).map(point).join('L') + 'Z'
    if (Math.max(...item.size) >= 3) large += path
    else fine += path
  }
  return { large, fine }
}

function citedBy(source: string, limit: number) {
  const chapters = source.match(/\b\d{3}\b/g)
  return (
    /\b(?:chs?\.?|chapters?)\s*\d{3}\b/i.test(source) &&
    !!chapters?.every((n) => Number(n) <= limit)
  )
}

function admitted(id: string, scope: Scope) {
  if (scope.rooms.has(id)) return true
  const space = theShip().spaces.get(id)
  // Uncatalogued circulation spaces are schematic, never route vertices.
  return scope.limit === undefined && space?.locationId === null && space.category === 'corridor'
}

function connected(a: string, b: string, scope: Scope) {
  if (scope.limit !== undefined) return scope.passages.has([a, b].sort().join('|'))
  return admitted(a, scope) && admitted(b, scope)
}

function detailsFor(plan: TierPlan, scope: Scope): DeckDetails {
  const doors = plan.doorways
    .filter((d) => connected(d.a, d.b, scope))
    .map((d) => 'M' + point(d.start) + 'L' + point(d.end))
    .join('')
  return { ...fixtures(plan, scope), doors, stairs: stairways(plan, scope) }
}

function permanentStairs(link: Link) {
  return link.kind === 'stair' && !link.retractable && !link.viewOnly
}

function stairways(plan: TierPlan, scope: Scope) {
  const stairs: Vec2[] = []
  const ship = theShip()
  for (const link of ship.links) {
    if (!permanentStairs(link)) continue
    if (!connected(link.from, link.to, scope)) continue
    if (ship.spaces.get(link.from)?.tierId === plan.tier.id) stairs.push(link.at)
    if (ship.spaces.get(link.to)?.tierId === plan.tier.id) stairs.push(link.atTo ?? link.at)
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
