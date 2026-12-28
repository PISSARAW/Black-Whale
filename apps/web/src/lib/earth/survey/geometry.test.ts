import { it, expect } from 'vitest'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { audit } from './audit.server'
import { countries } from './countries'
import { check, fromHuman, humanPoint } from './frame'
import { matches } from './bearings'
import { overlap } from './borders'
import { validate, coverage } from './rings'
import type { XY } from '../types'
function world(cap: number | null) {
  const a = catalogue(cap, true)
  return explorable(a, bundle(a, cap))
}
it('checks political rings, positions and bearings across 420 chapter limits', () => {
  for (let cap = 1; cap <= 420; cap++) expect(audit(world(cap)), String(cap)).toEqual([])
  expect(audit(world(null))).toEqual([])
}, 60000)
it('keeps unsurveyed borders unknown and checks symmetry', () => {
  const states = countries(world(null))
  expect(states).toHaveLength(19)
  expect(states.filter((s) => s.mapped)).toHaveLength(11)
  for (const s of states)
    for (const id of s.neighbors) expect(states.find((t) => t.id === id)?.neighbors).toContain(s.id)
})
it('round trips the human frame and rejects outside coordinates', () => {
  const a = world(null)
  expect(humanPoint(a, [0, 0])).toBeUndefined()
  for (const x of [0, 0.5, 1]) {
    const p = humanPoint(a, fromHuman(a, [x, 1 - x]))!
    expect(p[0]).toBeCloseTo(x, 10)
    expect(p[1]).toBeCloseTo(1 - x, 10)
  }
  expect(() => check([NaN, 1])).toThrow()
  expect(() => check([0, -1])).toThrow()
})
it('checks image axes without assuming near implies a radius', () => {
  expect(matches('northOf', [0, 0], [0, 1])).toBe(true)
  expect(matches('southOf', [0, 0], [0, 1])).toBe(false)
  expect(matches('eastOf', [1, 0], [0, 0])).toBe(true)
  expect(matches('near', [1, 0], [0, 0])).toBeUndefined()
})
it('distinguishes partial edges from corners and parallel lines', () => {
  const a = [
    [0, 0],
    [1, 0],
  ] as const
  expect(
    overlap(a, [
      [0.5, 0],
      [0, 0],
    ]),
  ).toEqual([
    [0, 0],
    [0.5, 0],
  ])
  expect(
    overlap(a, [
      [1, 0],
      [1, 1],
    ]),
  ).toBeUndefined()
  expect(
    overlap(a, [
      [0, 0.01],
      [1, 0.01],
    ]),
  ).toBeUndefined()
})
it('rejects broken polygons and counts edge points separately', () => {
  const r: XY[] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 0],
  ]
  validate(r)
  expect(coverage(r, [0.5, 0.5])).toBe('edge')
  expect(coverage(r, [0.8, 0.2])).toBe('inside')
  expect(coverage(r, [0.2, 0.8])).toBe('outside')
  expect(() => validate(r.slice(1))).toThrow()
  expect(() => validate([[0, 0], ...r])).toThrow()
  expect(() =>
    validate([
      [0, 0],
      [1, 1],
      [0, 1],
      [1, 0],
      [0, 0],
    ]),
  ).toThrow()
})
