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

describe('deck details', () => {
  it('only includes furnishings for admitted spaces and omits the source notes', () => {
    const screening = [{ slug: 'tier-2-screening-room' }]
    expect(shipAtlas(screening, 1).details).toBeUndefined()
    const ink = shipAtlas(screening).details!
    expect(Object.keys(ink)).toEqual(['tier-2'])
    const details = ink['tier-2']
    expect(details.large.match(/M/g)?.length).toBeGreaterThanOrEqual(12)
    expect(details.doors).toContain('L')
    expect(JSON.stringify(ink)).not.toContain('Ch.')
    const without = shipAtlas([{ slug: 'tier-2-ministry-of-justice' }])
    expect(without.details?.['tier-2'].large).toBe('')
  })
  it('does not present retractable gangways as stairs', () => {
    expect(shipAtlas([{ slug: 'tier-2-screening-room' }]).details?.['tier-2'].stairs).toEqual([])
  })
})

describe('circulation on the filtered deck plan', () => {
  const screen = 'tier-2-screening-room'
  const justice = 'tier-2-ministry-of-justice'
  const catalogue = theShip().blueprint.spaces.flatMap((s) =>
    s.locationId ? [{ slug: s.locationId }] : [],
  )
  const atlas = shipAtlas(catalogue)
  const id = (space: string) => String(atlas.places.findIndex((p) => p.space === space))
  it('connects the screening room to Justice via a reconstructed corridor', () => {
    const trip = planTrip(atlas, { from: id(screen), to: id(justice) })!
    expect(trip.path.map((k) => atlas.places[Number(k)].space)).toEqual([
      screen,
      'tier-2-main-corridor',
      justice,
    ])
    expect(atlas.places[Number(trip.path[1])].transit).toBe(true)
    for (const place of [screen, justice]) {
      const key = [place, 'tier-2-main-corridor'].sort().join('|')
      expect(atlas.reconstructed).toContain(key)
      expect(atlas.doors?.[key]).toHaveLength(2)
    }
  })
  it('does not disclose anonymous connections with a reading limit, even for a late chapter', () => {
    const limited = shipAtlas(catalogue, 420)
    expect(limited.restricted).toBe(true)
    expect(limited.places.some((p) => p.transit)).toBe(false)
    expect(JSON.stringify(limited)).not.toContain('tier-2-main-corridor')
    expect(
      shipAtlas([{ slug: screen }]).places.every((p) => p.transit || p.location === screen),
    ).toBe(true)
  })
  it('uses the correct end of the armour bulkhead on each deck', () => {
    const gate = atlas.details!['tier-2'].stairs.find((s) => s.target?.deck === 'tier-3')!
    expect(gate.at[1]).toBeGreaterThan(60)
    expect(gate.inferred).toBe(false)
    expect(gate.target?.at).toEqual([0, -84])
    expect(atlas.details!['tier-3'].stairs).toContainEqual(
      expect.objectContaining({
        at: gate.target!.at,
        target: { deck: 'tier-2', at: gate.at },
      }),
    )
    expect(atlas.details!['tier-3'].stairs.find((s) => s.target?.deck === 'tier-4')?.inferred).toBe(
      true,
    )
  })
  it('prefers corridors to cutting through private offices and never crosses retractable gangways', () => {
    const trip = planTrip(atlas, {
      from: id('tier-3-central-hospital'),
      to: id('tier-5-warehouse'),
    })!
    expect(trip.path.length).toBeGreaterThan(3)
    expect(
      trip.path.slice(1, -1).every((i) => atlas.places[Number(i)].category === 'corridor'),
    ).toBe(true)
    expect(planTrip(atlas, { from: id(room), to: id(screen) })!.path).toEqual([])
  })
})
