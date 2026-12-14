import { describe, expect, it } from 'vitest'
import { shipAtlas } from './shipRoutes'
import { connectedPlaces, isolateRoom, planTrip } from '$lib/shipRoutes'
import { theShip } from '$lib/tour/blueprint'

const room = 'tier-1-royal-residential-sector-room-1009'
const outside = 'tier-1-royal-residential-sector-corridor-outside-room-1009'
const locations = [{ slug: room }, { slug: outside }]

describe('map travel planner', () => {
  it('distinguishes the corridor from the room and respects its first reference', () => {
    const early = shipAtlas(locations, 362)
    expect(early.places.some((p) => p.location === room)).toBe(false)
    const atlas = shipAtlas(locations, 363)
    const from = String(atlas.places.findIndex((p) => p.location === outside))
    const to = String(atlas.places.findIndex((p) => p.location === room))
    expect(connectedPlaces(atlas, from).has(to)).toBe(true)
    expect(planTrip(atlas, { from, to })?.status).toBe('FEASIBLE')
    expect(planTrip(atlas, { from, to }, { leastSeconds: 10, mostSeconds: 300 })?.status).toBe(
      'UNKNOWN',
    )
    const isolated = isolateRoom(atlas, room)
    expect(connectedPlaces(isolated, from).has(to)).toBe(false)
    expect(connectedPlaces(isolated, to).has(from)).toBe(true)
    expect(connectedPlaces(atlas, from).has(to)).toBe(true)
    expect(planTrip(atlas, { from, to: from })).toBeNull()
  })
  it('returns only visible locations, with no dangling passage', () => {
    const places = theShip().blueprint.spaces.flatMap((s) =>
      s.locationId ? [{ slug: s.locationId }] : [],
    )
    const atlas = shipAtlas(places)
    expect(atlas.edges.length).toBeGreaterThan(180)
    for (const [a, b] of atlas.edges) {
      expect(atlas.places[a]).toBeDefined()
      expect(atlas.places[b]).toBeDefined()
    }
    expect(shipAtlas([])).toEqual({ edges: [], places: [] })
  })
})
