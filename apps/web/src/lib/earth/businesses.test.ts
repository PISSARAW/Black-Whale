import { describe, it, expect } from 'vitest'
import { catalogue } from './catalogue.server'
import { market } from './ground/market/plan'
import { specialty } from './ground/market/specialties'
import { merchant } from './ground/market/merchants'
import { nextDoor } from './ground/market/tour'
import { opposite } from './ground/market/neighbours'
import { record, visits } from './ground/market/journal'
const cities = catalogue(null, true).directory!.filter((e) => e.kind === 'city')
describe('Market discovery', () => {
  it.each(cities)('finds all merchants and their neighbours in $name', ({ id }) => {
    const seed = Number(id.slice(3)),
      shops = market(seed)
    const seen: number[] = [],
      names = new Set<string>()
    let visitor = { x: 0, z: -17 }
    for (const _shop of shops) {
      const target = nextDoor(shops, seen, visitor)!
      expect(seen).not.toContain(target.trade)
      if (!seen.length) expect(target.z).toBe(-12)
      for (const fr of [true, false]) {
        const seller = merchant(seed, target.trade, fr)
        names.add(seller.name)
        expect(seller.welcome).toBeTruthy()
        expect(specialty(target.trade, fr).story).toBeTruthy()
        const other = opposite(shops, target, fr)!
        expect(other.label).toBeTruthy()
        expect(opposite(shops, other.other, fr)?.other).toBe(target)
      }
      visitor = { x: target.side * 7, z: target.z }
      seen.push(target.trade)
    }
    expect(names.size).toBe(6)
    expect(nextDoor(shops, seen, visitor)).toBeUndefined()
  })
  it('isolates visits by city, discards corrupt progress and handles blocked storage', () => {
    const data = new Map<string, string>()
    const store = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => {
        data.set(k, v)
      },
    }
    expect(record(47, [1, 1, 2, -1, 6, 0.5], store)).toBe(true)
    expect(visits(47, store)).toEqual([1, 2])
    expect(visits(48, store)).toEqual([])
    expect(visits(47, { getItem: () => '{' })).toEqual([])
    expect(
      record(47, [3], {
        setItem: () => {
          throw Error()
        },
      }),
    ).toBe(false)
  })
})
