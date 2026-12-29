import { describe, expect, it } from 'vitest'
import { projection, zoomAt, faces } from '$lib/war/movements/projection'
import {
  heading,
  position,
  shortestTurn,
  travelDistance,
  walkBetween,
} from '$lib/war/movements/travel'
import { theShip } from '$lib/tour/blueprint'
import { floorFree } from '$lib/tour/floorRoute'
import { movementAtlas } from './movementAtlas'
import {
  filterStops,
  initialIds,
  latestAt,
  markers,
  passengers,
  places,
  segments,
} from '$lib/war/movements/model'

const all = { chapter: 420, since: 340, locale: 'fr', query: '', actor: '', room: '' } as const
const filters = { ids: [], deck: '', query: '', room: '' }
describe('passenger movement atlas', () => {
  it('only serializes permitted chapters, including fractional stops, and anonymous deck geometry', async () => {
    const early = await movementAtlas({ ...all, chapter: 359 })
    const later = await movementAtlas({ ...all, chapter: 360, since: 359 })
    expect(early.hits.every((s) => s.chapter <= 359)).toBe(true)
    expect(later.hits.filter((s) => s.id === 'kurapika').map((s) => s.chapter)).toEqual([
      359.4, 359.5, 360,
    ])
    expect(JSON.stringify(early.plans)).not.toMatch(/source|woble|room-|chapter/i)
    expect(JSON.stringify(early)).not.toMatch(/borksen/i)
    expect(await movementAtlas({ ...all, chapter: 0, since: 0 })).toEqual({
      hits: [],
      plans: {},
      room: '',
    })
  })
  it('groups repeat visits and searches across names, rooms and deck filters', async () => {
    const { hits } = await movementAtlas(all)
    const result = filterStops(hits, { ...filters, query: 'KURÁPIKA 1014', deck: 'tier-1' })
    expect(result.map((s) => s.chapter)).toEqual([358, 360, 366.4])
    expect(places(result)).toHaveLength(1)
    expect(passengers(result)).toEqual([{ id: 'kurapika', name: 'Kurapika', count: 3 }])
    expect(filterStops(hits, { ...filters, room: 'Chambre 1014', ids: ['kurapika'] })).toEqual(
      result,
    )
    expect(segments(result, 'tier-1')).toHaveLength(0)
    expect(filterStops(hits, { ...filters, query: 'Kurapika', deck: 'tier-3' })).toHaveLength(0)
  })
  it('keeps doorways separate from the room and does not invent an unknown position', async () => {
    const { hits, plans } = await movementAtlas(all)
    const threshold = hits.find((s) => s.door === '1001')!
    expect(threshold.title).toBe('Devant la chambre 1001')
    expect(threshold.pin).not.toEqual(hits.find((s) => s.title === 'Chambre 1001')?.pin)
    expect(threshold.shape).toBeNull()
    const inside = filterStops(hits, { ...filters, room: 'Chambre 1012' })
    expect(inside.length).toBeGreaterThan(0)
    expect(inside.every((s) => !s.door)).toBe(true)
    expect(hits.find((s) => s.lastKnown)?.pin).toBeNull()
    expect(hits.some((s) => s.probable && s.pin?.deck === 'tier-2')).toBe(true)
    expect(hits.every((s) => !s.pin || plans[s.pin.deck]?.hull.startsWith('M'))).toBe(true)
  })
  it('retains each passenger on a shared segment and in the map marker', async () => {
    const { hits } = await movementAtlas({ ...all, chapter: 360, locale: 'en' })
    const ids = ['kurapika', 'queen-oito']
    const trail = filterStops(hits, { ...filters, ids })
    const at = latestAt(trail, 359.4, ids)
    expect(at.get('kurapika')?.title).toBe('Banquet Hall')
    expect(at.get('queen-oito')?.chapter).toBe(359.4)
    const shared = markers(trail, latestAt(trail, 360, ids), trail.at(-1)!).find(
      (p) => p.stop.title === 'Room 1014',
    )
    expect(shared?.faces.map((s) => s.id).sort()).toEqual(ids)
    expect(segments(trail, 'tier-1').some((s) => s.ids.length === 2)).toBe(true)
    expect(segments(trail, 'tier-2')).toHaveLength(0)
  })
  it('limits comparisons to four distinct, visible passengers and respects incoming filters', async () => {
    const people = passengers((await movementAtlas(all)).hits)
    const requested = ['missing', 'kurapika', 'kurapika', ...people.map((p) => p.id)].join(',')
    expect(initialIds(people, null, false)).toEqual(['kurapika'])
    expect(initialIds(people, null, true)).toEqual([])
    expect(initialIds(people, requested, false)).toEqual([
      'kurapika',
      ...people.slice(0, 3).map((p) => p.id),
    ])
  })
})

describe('movement map geometry', () => {
  it('uses the ship doors and does not invent paths for missing or cross-deck connections', async () => {
    const { hits, plans } = await movementAtlas({ ...all, mapLimit: null })
    const trail = hits.filter((s) => s.id === 'kurapika')
    expect(trail.slice(1).every((s) => s.via.length > 1)).toBe(true)
    expect(plans['tier-1'].volumes.every(([kind]) => kind !== 'duct')).toBe(true)
    const arrival = trail.at(-1)!
    expect(arrival.via.length).toBeGreaterThan(5)
    expect(arrival.via[0]).toMatchObject({ x: trail.at(-2)!.pin!.x, y: trail.at(-2)!.pin!.y })
    expect(arrival.via.at(-1)).toMatchObject({ x: arrival.pin!.x, y: arrival.pin!.y })
    expect(plans['tier-1'].rooms).toHaveLength(14)
    expect(plans['tier-1'].doors).toContain('L')
    for (const s of hits.filter((s) => s.via.length)) {
      const previous = hits.find((x) => x.id === s.id && x.order === s.order - 1)
      expect(previous?.pin?.deck).toBe(s.pin!.deck)
    }
    const limited = await movementAtlas({ ...all, chapter: 360 })
    expect(limited.plans['tier-1'].rooms).toHaveLength(0)
    expect(limited.hits.filter((s) => s.id === 'kurapika').every((s) => !s.via.length)).toBe(true)
  })
  it('paces a continuous walk by metres and turns along the shortest arc', async () => {
    const { hits } = await movementAtlas({ ...all, mapLimit: null })
    const [a, b, c] = hits.filter((s) => s.id === 'kurapika')
    const leg = walkBetween(a, b)
    expect(leg.length).toBeGreaterThan(50)
    expect(position(leg, 0)).toEqual(b.via[0])
    expect(position(leg, travelDistance(leg, 1))).toEqual(b.via.at(-1))
    expect(travelDistance(leg, 0.5)).toBeCloseTo(leg.length / 2)
    expect(heading(leg, 0, 0.7)).toBeCloseTo(0)
    expect(shortestTurn(Math.PI - 0.01, -Math.PI + 0.01)).toBeCloseTo(Math.PI + 0.01)
    expect(position(walkBetween(a, c), 1)).toBeNull()
    expect(walkBetween(a, { ...b, id: 'other' }).length).toBe(0)
    expect(walkBetween(a, { ...b, pin: null }).length).toBe(0)
    expect(walkBetween(a, { ...b, pin: { ...b.pin!, deck: 'tier-2' } }).length).toBe(0)
    expect(walkBetween(a, { ...b, via: [] }).length).toBe(0)
  })
  it('passes through the aisles between the banquet tables', async () => {
    const { hits } = await movementAtlas({ ...all, mapLimit: null })
    const [a, b] = hits.filter((s) => s.id === 'kurapika')
    const leg = walkBetween(a, b)
    const deck = theShip().plans.get(a.pin!.deck)!
    for (let d = leg.length - 13; d < leg.length; d += 0.1) {
      const p = position(leg, d)!
      expect(floorFree(deck, [(p.x - 500) * 0.35, (p.y - 300) * 0.35])).toBe(true)
    }
  })
  it('keeps the cursor anchored on zoom and extrudes only the drawn wall segments', () => {
    const start = { x: 391, y: 423, scale: 2 }
    const offset = { x: 178, y: -52 }
    const zoomed = zoomAt(start, offset, 1.8)
    expect(zoomed.x + offset.x / zoomed.scale).toBeCloseTo(start.x + offset.x / start.scale)
    expect(zoomed.y + offset.y / zoomed.scale).toBeCloseTo(start.y + offset.y / start.scale)
    const flat = projection(0, false)
    expect(flat.point(offset)).toEqual(offset)
    const { light, shade } = faces('M5,3L10,3M12,3L20,3', projection(25, true).lift)
    expect((light + shade).match(/M/g)).toHaveLength(2)
  })
})
