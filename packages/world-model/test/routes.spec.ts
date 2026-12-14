import { describe, expect, it } from 'vitest'
import { reachableLocations, routeBetween, type Passage } from '../src/routes.js'

function passage(from: string, to: string, seconds?: number): Passage {
  return { from, to, sourceId: from + to, minSeconds: seconds, maxSeconds: seconds }
}

const direct = [passage('a', 'b', 8), passage('b', 'c', 2)]
const query = { from: 'a', to: 'c', complete: true, availableSeconds: 10 }

describe('ship routes', () => {
  it('accepts the exact deadline, reverses ordinary passages and cites a route', () => {
    expect(routeBetween(direct, { ...query, from: 'c', to: 'a' })).toEqual({
      status: 'FEASIBLE',
      path: ['c', 'b', 'a'],
      required: ['b'],
      sourceIds: ['bc', 'ab'],
      minimumSeconds: 10,
    })
  })

  it('requires an explicit completeness claim to exclude or require a passage', () => {
    const partial = { from: 'a', to: 'c' }
    expect(routeBetween(direct, partial).required).toEqual([])
    expect(routeBetween([], partial).status).toBe('UNKNOWN')
    expect(routeBetween([], query).status).toBe('EXCLUDED')
    expect(routeBetween(direct, { ...partial, availableSeconds: 9 }).status).toBe('UNKNOWN')
    expect(routeBetween(direct, { ...query, availableSeconds: 9 })).toMatchObject({
      status: 'EXCLUDED',
      minimumSeconds: 10,
      path: [],
      required: [],
    })
  })

  it('keeps possible but unproven trips separate from guaranteed ones', () => {
    const link = { ...passage('a', 'c'), minSeconds: 4, maxSeconds: 12 }
    expect(routeBetween([link], query)).toMatchObject({
      status: 'UNKNOWN',
      minimumSeconds: 4,
      path: ['a', 'c'],
    })
    expect(routeBetween([{ ...link, maxSeconds: undefined }], query).status).toBe('UNKNOWN')
    expect(routeBetween([{ ...link, maxSeconds: 10 }], query).status).toBe('FEASIBLE')
    expect(routeBetween([passage('a', 'c')], query)).toMatchObject({
      status: 'UNKNOWN',
      minimumSeconds: null,
    })
    expect(routeBetween([passage('a', 'c')], { from: 'a', to: 'c' }).status).toBe('FEASIBLE')
  })

  it('does not require a place with an untimed or equally fast bypass', () => {
    for (const duration of [undefined, 10]) {
      const result = routeBetween([...direct, passage('a', 'c', duration)], query)
      expect(result.status).toBe('FEASIBLE')
      expect(result.required).toEqual([])
    }
    const slower = [...direct, passage('a', 'c', 12)]
    expect(routeBetween(slower, query).required).toEqual(['b'])
    expect(routeBetween(slower, { ...query, availableSeconds: 12 }).required).toEqual([])
  })

  it('handles directed edges, free cycles, parallel edges, and deduplicated sources', () => {
    const links = [
      { ...passage('a', 'b', 0), bidirectional: false },
      passage('b', 'd', 0),
      passage('d', 'c', 11),
      { ...passage('d', 'c', 1), sourceId: 'ab' },
      passage('d', 'e'),
    ]
    expect(routeBetween(links, query)).toMatchObject({
      required: ['b', 'd'],
      sourceIds: ['ab', 'bd'],
      minimumSeconds: 1,
    })
    expect(routeBetween(links, { ...query, from: 'c', to: 'a' }).status).toBe('EXCLUDED')
    expect(reachableLocations(links, query)).toEqual(['a', 'b', 'c', 'd'])
    expect(reachableLocations(links, { from: 'b' })).toEqual(['b', 'c', 'd', 'e'])
    expect(reachableLocations(links, { from: 'a', availableSeconds: 0 })).toEqual(['a', 'b', 'd'])
  })

  it('does not demand movement at the origin', () => {
    expect(routeBetween([], { ...query, to: 'a', availableSeconds: 0 })).toEqual({
      status: 'FEASIBLE',
      path: ['a'],
      required: [],
      sourceIds: [],
      minimumSeconds: 0,
    })
  })

  it('rejects invalid bounds, unknown endpoints and missing sources', () => {
    for (const value of [-1, Infinity, NaN]) {
      expect(() => routeBetween(direct, { ...query, availableSeconds: value })).toThrow()
      expect(() => routeBetween([passage('a', 'c', value)], query)).toThrow()
    }
    expect(() => routeBetween([{ ...passage('a', 'c', 2), minSeconds: 3 }], query)).toThrow()
    expect(() => routeBetween([{ ...passage('a', 'c'), sourceId: ' ' }], query)).toThrow()
    expect(() => routeBetween([], { ...query, from: '' })).toThrow()
    expect(() => routeBetween([], { ...query, to: '' })).toThrow()
  })

  it('identifies bottlenecks without enumerating the 2^30 alternative routes', () => {
    const links: Passage[] = []
    for (let i = 0; i < 30; i++) {
      for (const side of ['left', 'right']) {
        links.push(passage(String(i), side + i, 1), passage(side + i, String(i + 1), 1))
      }
    }
    const result = routeBetween(links, { ...query, from: '0', to: '30', availableSeconds: 60 })
    expect(result.required).toEqual(Array.from({ length: 29 }, (_, index) => String(index + 1)))
  })
})
