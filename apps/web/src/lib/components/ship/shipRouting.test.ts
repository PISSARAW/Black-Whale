import { describe, it, expect } from 'vitest'
import { planTrip, isolateRoom, type RouteAtlas } from '$lib/shipRoutes'
import { nearbyPlaces } from '$lib/shipRouting'
import { progress, resumeHref, walkUrl } from '$lib/tour/shipDirections'
import { mapJourney, routeOnDeck } from '../map/journey'
import { directions } from '../map/guidance'
import { routeMetrics } from './routeMetrics'
import { sharedEndpoints, sharedStep, routeLink } from './routeLink'
import { shipAtlas } from '$lib/server/shipRoutes'
import { tourDirections } from '$lib/server/tourDirections'
import { theShip } from '$lib/tour/blueprint'

const pair = { from: '0', to: '2', stops: [] as string[] }
const floor: RouteAtlas = {
  places: ['start', 'hall', 'end', 'office', 'lobby', 'passage', 'stair'].map((space, i) => ({
    space,
    name: space,
    nameFr: space,
    location: space,
    deck: 'tier-1',
    category: space === 'office' ? 'military' : 'corridor',
    shape: {
      height: 3,
      level: 'tier-1',
      footprint: [
        [10 * i - 1, -1],
        [10 * i + 1, -1],
        [10 * i + 1, 1],
        [10 * i - 1, 1],
      ],
    },
  })),
  edges: [
    [0, 1, 'door'],
    [1, 2, 'door'],
    [0, 3, 'door'],
    [3, 2, 'door'],
    [0, 4, 'door'],
    [4, 5, 'door'],
    [5, 2, 'door'],
    [1, 6, 'stair'],
  ],
  reconstructed: ['end|hall'],
}
describe('access, reliability and stops', () => {
  it('prefers documented passages to a shorter reconstruction and keeps both paths out of private rooms', () => {
    const result = planTrip(floor, pair)!
    expect(result.path).toEqual(['0', '4', '5', '2'])
    expect(result.sourceIds).toEqual(['door-4', 'door-5', 'door-6'])
    expect(result.second?.path).toEqual(['0', '1', '2'])
    expect(routeMetrics(mapJourney(floor, result.second!.path, 0))).toMatchObject({
      metres: 20,
      inferred: 1,
      changes: 0,
    })
  })
  it('names unavoidable uncertain rooms and omits inaccessible nearby rooms', () => {
    const isolated = isolateRoom(floor, 'office')
    expect(nearbyPlaces(isolated, '0').map((p) => p.place.space)).not.toContain('office')
    expect(planTrip(isolated, { ...pair, stops: ['3'] })!.missing).toEqual({ from: '0', to: '3' })
    expect(routeMetrics(mapJourney(floor, ['0', '3', '2'], 0)).access[0].name).toBe('office')
  })
  it('keeps a requested stop even on a straight line and on the alternative', () => {
    const trip = planTrip(floor, { ...pair, stops: ['1'] })!
    const journey = { ...mapJourney(floor, trip.path, 0), stops: trip.stops }
    expect(directions(journey).stops).toContain(1)
    expect(trip.second!.path[trip.second!.stops[0]]).toBe('1')
  })
  it('keeps the correct visit after a stop and a return through the same hall', () => {
    const options = { ...pair, stops: ['6'] }
    const trip = planTrip(floor, options)!
    const journey = { ...mapJourney(floor, trip.path, 3), stops: trip.stops }
    const url = new URL(
      routeLink(new URL('https://example.test/ship'), journey, { alternate: false, start: '' }),
    )
    expect(url.searchParams.get('routeVisit')).toBe('1')
    const request = sharedEndpoints(url.searchParams, floor, new Set())!
    expect(request.stops).toEqual(['6'])
    expect(sharedStep(floor, trip.path, request)).toBe(3)
    url.searchParams.append('routeStop', 'hidden')
    expect(sharedEndpoints(url.searchParams, floor, new Set())).toBeNull()
  })
  it('does not convert a projected local anchor into a measured distance', () => {
    const journey = mapJourney(floor, ['0', '1', '2'], 0)
    journey.path[2] = { ...journey.path[2], shape: undefined }
    expect(routeMetrics(journey)).toMatchObject({ metres: 10, partial: true })
  })
})

const locations = theShip().blueprint.spaces.flatMap((s) =>
  s.locationId ? [{ slug: s.locationId, id: s.locationId }] : [],
)
const atlas = shipAtlas(locations)
const id = (space: string) => String(atlas.places.findIndex((p) => p.space === space))
const event = {
  id: 'scene',
  title: 'Scene',
  chapter: { number: 420 },
  chapterId: '420',
  sequence: 1,
}
const view = { event, events: [event], locations, cap: null }
const walk = new URL(
  'https://example.test/fr/tour?eventId=scene&routeFrom=tier-2-screening-room&routeTo=tier-2-ministry-of-justice&routeVia=alternate&routeStep=tier-2-aft-corridor',
)

describe('map to walk', () => {
  it('compares the two interdeck crossings without the private office shortcut', () => {
    const trip = planTrip(atlas, {
      from: id('tier-3-central-hospital'),
      to: id('tier-5-warehouse'),
      stops: [],
    })!
    for (const path of [trip.path, trip.second!.path]) {
      const metrics = routeMetrics(mapJourney(atlas, path, 0))
      expect(metrics.changes).toBe(2)
      expect(metrics.metres).toBeGreaterThan(0)
      expect(metrics.access.map((p) => p.space)).not.toContain('tier-3-heilly-family-office')
    }
  })
  it('recomputes the chosen route, advances only along it and retains the scene', async () => {
    const route = (await tourDirections(walk, view))!
    expect(route.path[route.step].space).toBe('tier-2-aft-corridor')
    const journey = mapJourney(
      atlas,
      route.path.map((p) => id(p.space)),
      1,
    )
    const middle = routeOnDeck(journey, 'tier-2').points[1]!
    // Between the armour recess and the outer wall of the aft passage.
    expect((middle.y - 300) * 0.35).toBeGreaterThan(61.5)
    expect((middle.y - 300) * 0.35).toBeLessThan(63)
    expect(progress(route, 1, 'elsewhere')).toBe(1)
    expect(progress(route, 1, 'tier-2-ministry-of-justice')).toBe(2)
    const updated = walkUrl(new URL(walk.href + '&at=1,2&heading=2&world=free'), route, 2)
    expect(updated.searchParams.get('space')).toBe('tier-2-ministry-of-justice')
    expect(updated.searchParams.get('world')).toBe('free')
    expect(updated.searchParams.has('at')).toBe(false)
    expect((await tourDirections(updated, view))?.step).toBe(2)
    const back = new URL(resumeHref(route, 2), walk)
    expect(back.searchParams.get('eventId')).toBe('scene')
    expect(back.searchParams.get('routeVia')).toBe('alternate')
    expect(back.searchParams.get('routeStep')).toBe('tier-2-ministry-of-justice')
  })
  it('rejects outdated scenes and does not restore routes outside the reader cap', async () => {
    expect(await tourDirections(walk, { ...view, cap: 359 })).toBeNull()
    expect(await tourDirections(walk, { ...view, event: { ...event, id: 'other' } })).toBeNull()
  })
})
