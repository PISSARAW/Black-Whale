import type { Doorway, Link } from '@black-whale/scene-kit/tour/types'
import { deckDetails, landingPoint } from './deckDetails'
import { buildTopology } from '@black-whale/world-model'
import { ceilingOf, deckOf, theShip } from '$lib/tour/blueprint'
import type { RouteAtlas } from '$lib/shipRoutes'

// The catalogue describes destinations. An unnamed corridor can still connect
// two of them. Give these spaces private graph ids only on unrestricted decks.
function circulation(locations: readonly { slug: string }[], limit?: number) {
  const { blueprint, decks } = theShip()
  const allowedLocationIds = new Set(locations.map((l) => l.slug))
  const admitted = new Set(
    blueprint.spaces
      .filter((s) => s.locationId && allowedLocationIds.has(s.locationId))
      .map((s) => s.tierId),
  )
  const levels = new Set(decks.filter((d) => admitted.has(d.id)).map((d) => d.id))
  const spaces = blueprint.spaces.map((space) => {
    if (
      limit !== undefined ||
      space.locationId ||
      space.category !== 'corridor' ||
      !levels.has(space.tierId)
    )
      return space
    const locationId = 'transit:' + space.id
    allowedLocationIds.add(locationId)
    return { ...space, locationId }
  })
  return { plan: { ...blueprint, spaces }, allowedLocationIds }
}

function connectedSpaces(topology: ReturnType<typeof buildTopology>) {
  const graph = new Map<string, string[]>()
  const queue: string[] = []
  for (const [id, location] of topology.locationBySpace) {
    graph.set(id, [])
    if (!location.startsWith('transit:')) queue.push(id)
  }
  for (const { from, to } of topology.passages) {
    graph.get(from)!.push(to)
    graph.get(to)!.push(from)
  }
  const connected = new Set(queue)
  for (const id of queue) {
    for (const next of graph.get(id)!) {
      if (connected.has(next)) continue
      connected.add(next)
      queue.push(next)
    }
  }
  return connected
}

function linkId(link: Link) {
  return `blueprint:link:${link.kind}:${link.from}|${link.to}:${link.at.join(',')}`
}

function inferredRoom(id: string) {
  const { provenance } = theShip().spaces.get(id)!
  return provenance === 'map' || provenance === 'inferred'
}

function addLandings(atlas: RouteAtlas, link: Link) {
  const ship = theShip()
  const { from, to } = link
  if (ship.spaces.get(from)!.tierId === ship.spaces.get(to)!.tierId) return
  atlas.landings ??= {}
  atlas.landings[from + '|' + to] ??= landingPoint(from, link.at)
  atlas.landings[to + '|' + from] ??= landingPoint(to, link.atTo ?? link.at)
}

function documentedDoors() {
  const cited = theShip().blueprint.doors.filter(
    (d) =>
      /\b(?:chs?\.?|chapters?)\s*\d{3}\b/i.test(d.reason) &&
      !/reconstruct|estimated|inferred|conjectur/i.test(d.reason),
  )
  return new Set(
    cited
      .filter((d) => !inferredRoom(d.a) && !inferredRoom(d.b))
      .map((d) => [d.a, d.b].sort().join('|')),
  )
}

function addEdges(
  atlas: RouteAtlas,
  passages: ReturnType<typeof buildTopology>['passages'],
  indices: Map<string, number>,
) {
  const ship = theShip()
  const links = new Map(ship.links.map((link) => [linkId(link), link]))
  const cited = documentedDoors()
  const reconstructed = new Set<string>()
  for (const { from, to, sourceId } of passages) {
    const link = links.get(sourceId)
    const key = [from, to].sort().join('|')
    const kind = link?.kind ?? sourceId.split(':')[1]
    atlas.edges.push([indices.get(from)!, indices.get(to)!, kind])
    if (link) {
      if (link.provenance === 'inferred' || link.provenance === 'map') reconstructed.add(key)
      addLandings(atlas, link)
    } else if (!cited.has(key)) reconstructed.add(key)
  }
  if (reconstructed.size) atlas.reconstructed = [...reconstructed]
}

/** Only expose geometry for rooms admitted by the same topology as the planner. */
export function shipAtlas(
  locations: readonly { slug: string }[],
  limit?: number,
  includeDetails = true,
): RouteAtlas {
  const ship = theShip()
  const doorways = [...ship.plans.values()].flatMap((plan) => plan.doorways)
  const { plan, allowedLocationIds } = circulation(locations, limit)
  const topology = buildTopology(plan, {
    allowedLocationIds,
    revealedThroughChapter: limit,
    doorways,
  })
  const atlas: RouteAtlas = { places: [], edges: [] }
  const connected = connectedSpaces(topology)
  const indices = new Map<string, number>()
  for (const [id, location] of topology.locationBySpace) {
    if (!connected.has(id)) continue
    const space = ship.spaces.get(id)!
    indices.set(id, atlas.places.length)
    atlas.places.push({
      space: id,
      category: space.category,
      ...(!space.locationId && { transit: true as const }),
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
  const passages = topology.passages.filter((edge) => connected.has(edge.from))
  addEdges(atlas, passages, indices)
  addOpenings(atlas, doorways, passages)
  if (!atlas.places.length) return atlas
  if (limit !== undefined) atlas.restricted = true
  if (!includeDetails) return atlas
  atlas.details = deckDetails(atlas, limit)
  return atlas
}

function addOpenings(
  atlas: RouteAtlas,
  doorways: Doorway[],
  passages: { from: string; to: string }[],
) {
  const ship = theShip()
  const openings = new Map(doorways.map((d) => [[d.a, d.b].sort().join('|'), d] as const))
  for (const { from, to } of passages) {
    const key = [from, to].sort().join('|')
    const door = openings.get(key)
    if (!door || !ship.decks.some((deck) => deck.id === door.tierId)) continue
    atlas.doors ??= {}
    atlas.doors[key] = door.start.map((n, i) => (n + door.end[i]) / 2)
  }
}
