import type { RouteAtlas } from '$lib/shipRoutes'
import { theShip } from '$lib/tour/blueprint'

const id = 'tier-1-princes-quarters-gate'

// Ship's public planner lists destinations and corridors. The checkpoint
// between the banquet and the suites is a staffed post, not a destination.
// Keep it local to this reconstruction, with the actual openings from Tour.
export function includeCheckpoint(atlas: RouteAtlas) {
  if (atlas.restricted) return
  const gate = theShip().spaces.get(id)
  if (!gate || atlas.places.some((p) => p.space === id)) return
  const deck = gate.tierId
  const index = atlas.places.length
  atlas.places.push({
    space: id,
    name: '',
    nameFr: '',
    location: '',
    deck,
    transit: true,
    category: gate.category,
    shape: { level: deck, footprint: gate.footprint, height: 0 },
  })
  connectDoors(atlas, index, deck)
}

function connectDoors(atlas: RouteAtlas, index: number, deck: string) {
  for (const d of theShip().plans.get(deck)!.doorways) {
    if (d.a !== id && d.b !== id) continue
    const other = d.a === id ? d.b : d.a
    const end = atlas.places.findIndex((p) => p.space === other)
    if (end < 0) continue
    atlas.edges.push([index, end, 'door'])
    const key = [id, other].sort().join('|')
    atlas.doors ??= {}
    atlas.doors[key] = d.start.map((n, i) => (n + d.end[i]) / 2)
    atlas.reconstructed ??= []
    atlas.reconstructed.push(key)
    const details = atlas.details?.[deck]
    if (details) details.doors += 'M' + d.start.join(',') + 'L' + d.end.join(',')
  }
}
