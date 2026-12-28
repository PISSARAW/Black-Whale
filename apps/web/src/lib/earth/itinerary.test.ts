import { it, expect } from 'vitest'
import { catalogue } from './catalogue.server'
import { explorable } from './exploration.server'
import { bundle } from './journey/bundle.server'
import { transport } from './geo/transport/network'
import { connections } from './geo/transport/connections'
import { cursor } from './geo/transport/cursor'
import { findRoute } from './geo/transport/route'
import { coverage } from './geo/transport/coverage'
import { schedule, stamp } from './geo/transport/schedule'
import { ticket } from './geo/transport/ticket'
import { modes, type Options } from './geo/transport/cost'
const a = catalogue(null, true),
  atlas = explorable(a, bundle(a, null)),
  g = transport(atlas)
const options: Options = { modes, island: false, priority: 'time' }
it('requires the waypoint in either direction without charging a second train wait', () => {
  const trip = findRoute(g, 150, 58, options, 151)!
  expect(trip.stages.map((e) => e.to)).toEqual([151, 58])
  expect(trip.stages[1]!.delay).toBe(0)
  expect(findRoute(g, 58, 150, options, 151)?.stages[0]?.to).toBe(151)
  expect(findRoute(g, 47, 133, options, 70)).toBeUndefined()
})
it('closes a stop for departures, transfers and coverage', () => {
  const closed = { ...options, closed: 151 }
  expect(connections(g, 151, closed)).toEqual([])
  expect(findRoute(g, 150, 58, closed, 151)).toBeUndefined()
  expect(findRoute(g, 151, 58, closed)).toBeUndefined()
  expect(coverage(atlas, g, closed).links).toBeLessThan(coverage(atlas, g, options).links)
  expect(findRoute(g, 150, 58, closed)?.stages.every((s) => s.to !== 151)).toBe(true)
})
it('tracks wait time, final position and midnight on a common clock', () => {
  const trip = findRoute(g, 150, 58, options)!
  const times = schedule(trip, 23)
  expect(times[0]?.depart).toBe(23.25)
  expect(times.at(-1)?.arrive).toBeCloseTo(23 + trip.hours)
  expect(stamp(23.999, true)).toBe('J+1 · 00:00')
  expect(stamp(49.5, false)).toBe('D+2 · 01:30')
  expect(cursor(trip, 0, true)?.waiting).toBe(true)
  expect(cursor(trip, 1, true)?.at[0]).toBeCloseTo(g.nodes.get(58)!.at[0], 8)
})
it('keeps fictional access explicit in the exported trip', () => {
  const trip = findRoute(g, 47, 70, { ...options, island: true })!
  const text = ticket(trip, 8, true, (n) => g.nodes.get(n)!.label, {
    air: 'Vol',
    road: 'Route',
    rail: 'Train',
    ferry: 'Ferry',
  })
  expect(text).toContain('Ferry fictif')
  expect(text).toContain(g.nodes.get(70)!.label)
})
