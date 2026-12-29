import { buildTopology } from '@black-whale/world-model'
import { ceilingOf, deckOf, theShip } from '$lib/tour/blueprint'
import type { RouteAtlas } from '$lib/shipRoutes'

/** Only expose geometry for rooms admitted by the same topology as the planner. */
export function shipAtlas(locations: readonly { slug: string }[], limit?: number): RouteAtlas {
  const ship = theShip()
  const topology = buildTopology(ship.blueprint, {
    allowedLocationIds: new Set(locations.map((l) => l.slug)),
    revealedThroughChapter: limit,
    doorways: [...ship.plans.values()].flatMap((plan) => plan.doorways),
  })
  const atlas: RouteAtlas = { places: [], edges: [] }
  const indices = new Map<string, number>()
  for (const [id, location] of topology.locationBySpace) {
    const space = ship.spaces.get(id)!
    indices.set(id, atlas.places.length)
    atlas.places.push({
      space: id,
      shape: {
        level: space.tierId,
        footprint: space.footprint,
        height: ceilingOf(space, ship.plans.get(space.tierId)!.tier),
      },
      name: space.name,
      nameFr: space.nameFr,
      location,
      deck: deckOf(ship, space.tierId)?.id ?? '',
    })
  }
  for (const edge of topology.passages) {
    const type = edge.sourceId.split(':')
    atlas.edges.push([
      indices.get(edge.from)!,
      indices.get(edge.to)!,
      type[1] === 'link' ? type[2] : type[1],
    ])
  }
  return atlas
}
