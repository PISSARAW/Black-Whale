import { describe, it, expect } from 'vitest'
import { isolateRoom, planTrip, type RouteAtlas } from '$lib/shipRoutes'
import { mapJourney, otherRoute } from '../map/journey'
import { routeLink, sharedEndpoints, sharedStep } from './routeLink'
import { missingPassage } from './routeStatus'

const atlas: RouteAtlas = {
  places: ['a', 'hall', 'b', 'bridge'].map((space) => ({
    space,
    location: space,
    deck: 'tier-1',
    name: space,
    nameFr: space,
    ...(space === 'bridge' && { transit: true as const }),
  })),
  edges: [
    [0, 1, 'door'],
    [1, 2, 'door'],
    [0, 3, 'wall'],
    [3, 2, 'wall'],
  ],
  reconstructed: ['a|bridge', 'b|bridge'],
}
const pair = { from: '0', to: '2' }
describe('shared Ship journeys', () => {
  it('round-trips an alternative and its step using stable space keys without copying private view filters', () => {
    const alt = otherRoute(atlas, planTrip(atlas, pair)!.path)
    const journey = mapJourney(atlas, alt, 1)
    expect(journey.reconstructed).toEqual([true, true])
    const url = new URL(
      routeLink(
        new URL('https://example.test/fr/ship?target=character&location=old#private'),
        journey,
        { alternate: true, start: 'early', eventId: 'scene', moment: 'noon' },
      ),
    )
    expect(url.searchParams.get('eventId')).toBe('scene')
    expect(url.searchParams.get('moment')).toBe('noon')
    expect(url.href).not.toMatch(/target|location|private/)
    const reordered = { ...atlas, places: [...atlas.places].reverse() }
    const endpoint = sharedEndpoints(url.searchParams, reordered, new Set(['early']))!
    expect(endpoint).toEqual({
      from: '3',
      to: '1',
      step: 'bridge',
      alternate: true,
      start: 'early',
    })
    expect(sharedStep(reordered, ['3', '0', '1'], endpoint.step)).toBe(1)
    expect(sharedStep(reordered, ['3', '2', '1'], endpoint.step)).toBe(0)
    expect(sharedEndpoints(url.searchParams, atlas, new Set())?.start).toBe('')
  })
  it('rejects transit-only, unknown and identical endpoints and preserves directed restrictions', () => {
    const params = new URLSearchParams({ routeFrom: 'a', routeTo: 'b' })
    const locked = isolateRoom(atlas, 'b')
    const endpoints = sharedEndpoints(params, locked, new Set())!
    expect(planTrip(locked, endpoints)!.path).toEqual([])
    expect(missingPassage(locked, endpoints, true)).toContain('quitter')
    expect(missingPassage({ ...atlas, restricted: true }, pair, true)).toContain('limite')
    for (const name of ['bridge', 'hidden', 'a', '0', '__proto__']) {
      params.set('routeTo', name)
      expect(sharedEndpoints(params, atlas, new Set())).toBeNull()
    }
    const directed: RouteAtlas = { ...atlas, edges: [[0, 1, 'door', false]] }
    expect(isolateRoom(directed, 'b').edges).toEqual(directed.edges)
    expect(isolateRoom(directed, 'hall').edges).toEqual([])
  })
})
