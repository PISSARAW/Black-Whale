import { it, expect } from 'vitest'
import { angle } from '../navigation'
import { length, leg, km } from './sphere'
import { area } from './area'
import { profile } from './profile'
import { inspect } from './constraints'
import { estimate, type Rules } from './transit'
import { plan } from './planner'
import { catalogue } from '../catalogue.server'
import { layers } from '../nature/landscape'
import { region } from '../nature/region'
import type { XY } from '../types'
const a: XY = [0.3, 0.3],
  b: XY = [0.7, 0.6],
  c: XY = [0.6, 0.2]
const rules: Rules = {
  mode: 'air',
  speed: 650,
  radius: 6371,
  closed: false,
  avoid: false,
  ceiling: 1,
}
it('preserves the great-circle length', () => {
  expect(length(leg(a, b))).toBeCloseTo(angle(a, b), 9)
  expect(km(180, 1)).toBeCloseTo(Math.PI)
  expect(leg(a, a)).toEqual([a, a])
})
it('scales area quadratically regardless of winding', () => {
  const triangle = [a, b, c]
  expect(area(triangle, 2)).toBeCloseTo(area([...triangle].reverse(), 1)! * 4)
  expect(area([a, b, a], 1)).toBeUndefined()
  expect(
    area(
      [
        [0, 0],
        [1, 1],
        [0, 1],
        [1, 0],
      ],
      1,
    ),
  ).toBeUndefined()
})
it('only connects authorized road nodes', () => {
  const full = catalogue(null, true),
    path = ['he-067', 'he-076'].map((id) => full.pins.find((p) => p.id === id)!.at)
  expect(plan(full, path, { ...rules, mode: 'road' })!.points.length).toBeGreaterThan(2)
  expect(plan(catalogue(184, true), path, { ...rules, mode: 'road' })).toBeUndefined()
})
it('refuses to infer a walking time without relief', () => {
  const atlas = catalogue(null, true)
  expect(plan(atlas, [a, b], { ...rules, mode: 'foot' })?.blocked).toBe('unknown')
  region(atlas).layers = layers(atlas, 128)
  const result = plan(atlas, [a, b], rules)!
  expect(result.known).toBe(true)
  expect(result.land + result.water).toBeCloseTo(result.degrees)
  expect(result.hours).toBeCloseTo(result.distance / 650)
})
it('enforces only the requested constraints', () => {
  const t = {
    ...profile([a, b]),
    ...inspect(catalogue(1, true))([a, b]),
    known: true,
    water: 5,
    land: 2,
    crossings: 1,
    risks: ['test'],
  }
  expect(estimate(t, { ...rules, mode: 'boat' }).blocked).toBe('land')
  expect(estimate(t, { ...rules, mode: 'foot' }).blocked).toBe('water')
  expect(estimate(t, { ...rules, closed: true }).blocked).toBe('border')
  expect(estimate(t, { ...rules, avoid: true }).blocked).toBe('risk')
  expect(estimate(t, rules).hours).toBeGreaterThan(0)
})
