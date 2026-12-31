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
  const trip = findRoute(g, { start: 150, end: 58, options, via: 151 })!
  expect(trip.stages.map((e) => e.to)).toEqual([151, 58])
  expect(trip.stages[1]!.delay).toBe(0)
  expect(findRoute(g, { start: 58, end: 150, options, via: 151 })?.stages[0]?.to).toBe(151)
  expect(findRoute(g, { start: 47, end: 133, options, via: 70 })).toBeUndefined()
})
it('closes a stop for departures, transfers and coverage', () => {
  const closed = { ...options, closed: 151 }
  expect(connections(g, 151, closed)).toEqual([])
  expect(findRoute(g, { start: 150, end: 58, options: closed, via: 151 })).toBeUndefined()
  expect(findRoute(g, { start: 151, end: 58, options: closed })).toBeUndefined()
  expect(coverage(atlas, g, closed).links).toBeLessThan(coverage(atlas, g, options).links)
  expect(
    findRoute(g, { start: 150, end: 58, options: closed })?.stages.every((s) => s.to !== 151),
  ).toBe(true)
})
it('tracks wait time, final position and midnight on a common clock', () => {
  const trip = findRoute(g, { start: 150, end: 58, options })!
  const times = schedule(trip, 23)
  expect(times[0]?.depart).toBe(23.25)
  expect(times.at(-1)?.arrive).toBeCloseTo(23 + trip.hours)
  expect(stamp(23.999, true)).toBe('J+1 · 00:00')
  expect(stamp(49.5, false)).toBe('D+2 · 01:30')
  expect(cursor(trip, 0, true)?.waiting).toBe(true)
  expect(cursor(trip, 1, true)?.at[0]).toBeCloseTo(g.nodes.get(58)!.at[0], 8)
})
it('keeps fictional access explicit in the exported trip', () => {
  const trip = findRoute(g, { start: 47, end: 70, options: { ...options, island: true } })!
  const text = ticket(trip, 8, {
    fr: true,
    name: (n) => g.nodes.get(n)!.label,
    labels: {
      air: 'Vol',
      road: 'Route',
      rail: 'Train',
      ferry: 'Ferry',
    },
  })
  expect(text).toContain('Ferry fictif')
  expect(text).toContain(g.nodes.get(70)!.label)
})
