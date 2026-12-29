import { describe, it, expect } from 'vitest'
import { isolateRoom, type RouteAtlas, type RoutePlace } from '$lib/shipRoutes'
import { mapJourney, routeOnDeck, otherRoute } from './journey'
import { findEntries, type ShipEntry } from '../ship/voyageSearch'
import { onScreen, resultPins } from './pinProjection'
function room(space: string, x: number, deck = 'tier-1'): RoutePlace {
  return {
    space,
    deck,
    name: space,
    nameFr: space,
    location: space,
    shape: {
      level: deck,
      height: 3,
      footprint: [
        [x - 1, -1],
        [x + 1, -1],
        [x + 1, 1],
        [x - 1, 1],
      ],
    },
  }
}
const atlas: RouteAtlas = {
  places: [room('a', 0), room('b', 14), room('c', 28), room('d', 14, 'tier-2')],
  edges: [
    [0, 1, 'door'],
    [1, 2, 'door'],
    [0, 3, 'stairs'],
    [3, 2, 'stairs'],
  ],
  doors: { 'a|b': [7, 0], 'b|c': [21, 0] },
}
describe('deck routes', () => {
  it('passes through doorway midpoints and preserves their order in reverse', () => {
    const view = routeOnDeck(mapJourney(atlas, ['2', '1', '0'], 0), 'tier-1')
    expect(view.segments[0].points).toContain('560,300')
    expect(view.segments[1].points).toContain('520,300')
  })
  it('does not draw a line through an excursion to another deck', () => {
    const alternate = otherRoute(atlas, ['0', '1', '2'])
    expect(alternate).toEqual(['0', '3', '2'])
    const view = routeOnDeck(mapJourney(atlas, alternate, 0), 'tier-1')
    expect(view.segments).toEqual([])
    expect(view.points[1]).toBeNull()
  })
  it('cannot route around the entry restriction of an isolated room', () => {
    const locked = isolateRoom(atlas, 'c')
    expect(otherRoute(locked, ['0', '1', '2'])).toEqual([])
    expect(otherRoute(locked, ['2', '1', '0'])).toEqual(['2', '3', '0'])
  })
})
describe('search results on the plan', () => {
  const entry: ShipEntry = {
    kind: 'place',
    key: 'a',
    label: 'Chambre 1014',
    terms: 'room 1014 chambre 1014 woble',
    aliases: ['Room 1014'],
    detail: '',
    open: () => {},
  }
  it.each(['chamrbe 1014', 'chambr 1014', 'chambre 1014', 'Room 1014', 'chambbre 1014'])(
    'finds %s',
    (q) => {
      expect(findEntries([entry], q)).toEqual([entry])
    },
  )
  it('keeps numeric identifiers, facets and exact matches strict', () => {
    expect(findEntries([entry], 'chambre 1013')).toEqual([])
    expect(findEntries([entry], 'chamrbe', 'event')).toEqual([])
    const exact = { ...entry, terms: 'chamrbe' }
    expect(findEntries([entry, exact], 'chamrbe')).toEqual([exact])
  })
  it('clusters neighbouring rooms without shifting the highlighted tip', () => {
    const deck = 'tier-1'
    const entries = ['1001', '1003'].map((key) => ({
      ...entry,
      key,
      pin: { deck, slug: 'tier-1-royal-residential-sector-room-' + key },
    }))
    expect(resultPins(entries, '1003', { deck, unit: 2 })).toMatchObject([
      { active: true, count: 2, x: 578.3 },
    ])
    expect(resultPins(entries, '1003', { deck, unit: 0.5 })).toHaveLength(2)
  })
  it('excludes missing pins and anchors outside the visible map rectangle', () => {
    const bounds = { x: 5, y: 5, width: 10, height: 20 }
    expect(onScreen(null, bounds)).toBe(false)
    expect(onScreen({ x: 4, y: 12 }, bounds)).toBe(false)
    expect(onScreen({ x: 5, y: 25 }, bounds)).toBe(true)
  })
})
