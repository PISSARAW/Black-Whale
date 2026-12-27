import { describe, it, expect } from 'vitest'
import { evaluate } from './constraints'
import { direction, neighbours } from './bearings'
import { sites, distance } from './distances'
import { travel } from './transport'
import { compare } from './compare'
import { encode, decode } from './recipe'
import { scan } from './zones'
import type { Entry } from '../urban/powers.server'

const [north, short, east] = sites
const a = decode(null, 0),
  b = decode(null, 1)
describe('Local geography', () => {
  it('keeps independent frames and inclusive tolerance', () => {
    expect(evaluate({ east: 0, north: 360 }, distance(north, 0.1)).allowed).toBe(true)
    expect(evaluate({ east: 0, north: 360 }, distance(short, 0.1)).allowed).toBe(false)
    expect(distance(east, 0)).toEqual([])
  })
  it('reports each failure independently', () => {
    expect(
      evaluate({ east: 500, north: -20 }, [
        ...distance(north, 0),
        ...direction(north),
        ...travel(a),
      ]).failed,
    ).toEqual(['distance', 'north', 'time'])
    expect(evaluate({ east: 30, north: 0 }, direction(east)).allowed).toBe(true)
  })
  it('does not impose a cruising speed on Nen', () => {
    expect(travel({ ...a, vehicle: 'nen' })).toEqual([])
    expect(evaluate({ east: 360, north: 0 }, travel(a)).allowed).toBe(true)
  })
  it('rejects invalid measurements', () => {
    expect(() => evaluate({ east: NaN, north: 0 }, [])).toThrow()
    expect(() => travel({ ...a, hours: -1 })).toThrow()
    expect(() => distance(short, Infinity)).toThrow()
    expect(() => scan([], 0)).toThrow()
  })
  it('requires reciprocal borders', () => {
    const entries = [
      { id: 'a', adjacent: ['b', 'c'] },
      { id: 'b', adjacent: ['a'] },
      { id: 'c', adjacent: [] },
    ] as Entry[]
    expect(neighbours(entries, 'a')).toEqual([entries[1]])
  })
  it('never excludes a cell on synthetic climate alone', () => {
    const grid = scan([], 60)
    expect(grid).toHaveLength(3721)
    expect(grid.every((c) => c.allowed)).toBe(true)
  })
  it('preserves intersections under exchange', () => {
    const l = compare(short, a, b),
      r = compare(short, b, a)
    expect(l.counts).toEqual([r.counts[1], r.counts[0], r.counts[2]])
    expect(l.counts[2]).toBeGreaterThan(0)
  })
  it('replays a shared scenario with the same mask', () => {
    const masks = (scenario: typeof a) => compare(north, scenario, b).cells.map((c) => c.mask)
    expect(masks(decode(encode(a), 0))).toEqual(masks(a))
    expect(decode('walk,Infinity,1,0', 1)).toEqual(b)
    expect(decode('ship,,1,0', 1)).toEqual(b)
  })
})
