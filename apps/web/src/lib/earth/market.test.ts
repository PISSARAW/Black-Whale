import { describe, it, expect } from 'vitest'
import { Scene } from 'three'
import { marketSite } from './ground/market/site'
import { market, shopAt } from './ground/market/plan'
import { street } from './ground/market/street'
import { move } from './ground/move'
import { catalogue } from './catalogue.server'
const cities = catalogue(null, true).directory!.filter((e) => e.kind === 'city')
describe('Simulated market', () => {
  it('excludes non-city locations', () => {
    expect(cities).toHaveLength(28)
    expect(market(115)).toEqual([])
    expect(market(44)).toEqual([])
  })
  it.each(cities)('walks into all six businesses and returns in $name', ({ id }) => {
    const seed = Number(id.slice(3)),
      shops = market(seed)
    expect(new Set(shops.map((s) => s.trade)).size).toBe(6)
    const scene = new Scene()
    const model = marketSite(scene, seed)
    const space = { accepts: model.accepts, floor: () => 0, walls: [], shore: 0 }
    const parts = street(shops)
    expect(parts.length).toBeLessThan(4000)
    expect(
      parts.every((p) => p.w > 0 && p.h > 0 && p.d > 0 && Number.isFinite(p.x + p.y + p.z)),
    ).toBe(true)
    expect(model.stops.every(model.accepts)).toBe(true)
    for (let z = -17; z <= 17; z += 0.1)
      if (!model.accepts({ x: 0, z })) throw Error('Blocked aisle')
    for (const [i, s] of shops.entries()) {
      const start = model.stops[i + 1]!
      const visitor = { ...start, walked: 0 }
      const walk = (forward: number) =>
        move(space, visitor, { forward, dt: 0.1, run: false, turn: 0 })
      for (let j = 0; j < 25; j++) walk(1)
      expect(shopAt(shops, visitor)).toEqual(s)
      expect(Math.abs(visitor.x)).toBeCloseTo(7.25, 5)
      for (let j = 0; j < 25; j++) walk(-1)
      expect(visitor.x).toBeCloseTo(start.x, 5)
      expect(shopAt(shops, visitor)).toBeUndefined()
      for (const x of [5, 10, 13])
        expect(model.accepts({ x: s.side * x, z: s.z + 1.6 })).toBe(false)
      for (let j = 0; j < 60; j++) walk(1)
      expect(Math.abs(visitor.x)).toBeLessThan(9.2)
    }
    model.dispose()
    expect(scene.children).toHaveLength(0)
  })
})
