import { expect, it } from 'vitest'
import { catalogue } from '../catalogue.server'
import { layers } from './landscape'
import { address, extent, requests, tileCache, terrainPoint, type Address } from './tiles'
const world = layers(catalogue(null, true), 128)
const a = { x: 3, y: 3, n: 8 }
it('retains identical overlapping tiles when scrolling and evicts old regions', () => {
  const cache = tileCache(world)
  const first = cache.mosaic(a)
  const next = cache.mosaic({ ...a, x: 4 })
  expect(cache.count).toBe(12)
  const stride = extent * 4
  for (let row = 0; row < extent; row++) {
    const offset = row * stride
    const shared = first.pixels.subarray(offset + stride / 3, offset + stride)
    expect(shared.every((b, i) => b === next.pixels[offset + i])).toBe(true)
  }
  for (const n of [16, 32, 64]) cache.mosaic({ ...a, n })
  expect(cache.count).toBe(27)
})
it('skips obsolete tiles after fast movement and keeps the loaded mosaic', () => {
  const sent: Address[] = []
  const q = requests((at) => sent.push(at))
  const b = { ...a, x: 4 },
    c = { ...a, x: 5 }
  q.view(a)
  q.view(b)
  q.view(c)
  expect(q.receive(a)).toBe(false)
  expect(sent).toEqual([a, c])
  expect(q.receive(c)).toBe(true)
  q.view(c)
  expect(sent).toHaveLength(2)
})
it('refines both map projections and keeps coastlines finite at the atlas limits', () => {
  for (const flat of [false, true]) {
    const levels = [5, 18, 26, 34].map(
      (zoom) => address({ zoom, x: 0.47, y: 0.51, flat }, { width: 950, height: 700 })!.n,
    )
    expect(new Set(levels).size).toBeGreaterThan(2)
  }
  for (const x of [0, 0.5, 1])
    for (const y of [0, 0.5, 1])
      expect(Object.values(terrainPoint(world, x, y)).every(Number.isFinite)).toBe(true)
})
