import { describe, it, expect } from 'vitest'
import { catalogue } from '../catalogue.server'
import { camera } from '../sphere'
import type { Patch } from '../types'
import { field, neighbors } from './field'
import { ranges } from './ridges'
import { landforms } from './landforms'
import { drainage } from './drainage'
import { coast, shore } from './coast'
import { climate } from './climate'
import { biome } from './biomes'
import { layers } from './landscape'
import { render, inverse, lookup } from './render'

const island: Patch = {
  id: 'fixture',
  band: 'isle',
  ring: [
    [0.1, 0.1],
    [0.9, 0.1],
    [0.9, 0.9],
    [0.1, 0.9],
    [0.1, 0.1],
  ],
}
const size = { width: 100, height: 100 }
function sample() {
  const f = landforms(ranges(field(size, [island])))
  const c = coast(f)
  return { f, c, r: drainage(f) }
}
const atlas = catalogue(null, true)
const scene = layers(atlas, 192)
const pose = { flat: false, x: 0.5, y: 0.5, zoom: 1 }
const frame = { ...size, pose, time: 0, token: 1, clouds: false }
describe('Synthetic landscapes', () => {
  it('rasterizes coastlines without political polygons or row wrap', () => {
    const f = field(size, [island])
    expect(f.mask.reduce((a, b) => a + b, 0)).toBe(6400)
    expect(field(size, [{ ...island, band: 'nation' }]).mask.some(Boolean)).toBe(false)
    expect(neighbors(size, 99)).toEqual([98, 199])
    expect(() => field({ ...size, width: Infinity }, [])).toThrow()
  })
  it('keeps climate normalized and shelves shallower than open water', () => {
    const { f, c, r } = sample()
    const weather = climate(f, c, { rivers: r })
    for (const v of [weather.heat, weather.moisture])
      expect(v.every((x) => x >= 0 && x <= 1)).toBe(true)
    expect(f.elevation.every((x, i) => (f.mask[i] ? x >= 0 && x <= 1 : x < 0 && x >= -1))).toBe(
      true,
    )
    expect(c.kind[5009]).toBe(shore.shelf)
    expect(c.kind[5000]).toBe(shore.sea)
    expect(f.elevation[5000]).toBeLessThan(f.elevation[5009]!)
    expect(c.kind.includes(shore.beach)).toBe(true)
    expect(c.kind.includes(shore.cliff)).toBe(true)
  })
  it('conserves runoff and routes every land cell to its basin outlet', () => {
    const { f, r } = sample()
    let discharge = 0
    for (let i = 0; i < f.mask.length; i++) {
      if (!f.mask[i]) {
        discharge += r.flow[i]!
        continue
      }
      const j = r.next[i]!
      if (!neighbors(f, i).includes(j)) throw Error('Disconnected channel')
      if (r.spill[j]! > r.spill[i]!) throw Error('Uphill spill')
      if (f.mask[j] && r.flow[j]! <= r.flow[i]!) throw Error('Cycle or lost flow')
      if (r.basin[i] !== (f.mask[j] ? r.basin[j] : j)) throw Error('Invalid outlet')
    }
    expect(discharge).toBe(6400)
    expect(r.flow.some((x) => x > 65)).toBe(true)
  })
  it('does not invent outlets on a land-only tile', () => {
    expect(drainage(field(size, [], true)).next.every((x) => x === -1)).toBe(true)
  })
  it('separates altitude, rainfall and temperature effects', () => {
    expect(biome(0.85, 0.8, 0.2)).toBe('snow')
    expect(biome(0.1, 0.8, 0.9)).toBe('marsh')
    expect(biome(0.3, 0.8, 0.1)).toBe('desert')
    expect(biome(0.3, 0.8, 0.5)).toBe('savanna')
    expect(biome(0.3, 0.6, 0.7)).toBe('forest')
  })
  it('preserves the human map across language and chapter changes', () => {
    const early = layers(catalogue(190, false), 192)
    expect(early.outer).toBeNull()
    expect(early.local.rgba.every((v, i) => v === scene.local.rgba[i])).toBe(true)
    expect(
      layers(catalogue(38, true), 64).local.rgba.every((v, i) => i % 4 !== 3 || v === 255),
    ).toBe(true)
    expect(lookup(scene, 0.5, 0.5).tile === scene.local).toBe(true)
    expect(lookup(scene, 0.7, 0.5).tile === scene.outer).toBe(true)
  })
  it('isolates water motion and clouds from the static surface', () => {
    const base = render(scene, frame)
    const same = render(scene, { ...frame, token: 2 })
    expect(base.every((v, i) => same[i] === v)).toBe(true)
    for (const effect of [{ time: 5 }, { clouds: true }]) {
      const changed = render(scene, { ...frame, ...effect })
      expect(base.some((v, i) => changed[i] !== v)).toBe(true)
      expect(base.every((v, i) => i % 4 !== 3 || changed[i] === v)).toBe(true)
    }
    expect(base[3]).toBe(0)
  })
  it.each([1, 6.25, 18, 75, 100])('aligns raster samples with projected pins at ×%s', (zoom) => {
    for (const flat of [false, true])
      for (const { at } of atlas.pins) {
        const view = { flat, zoom, x: at[0] + 0.001, y: at[1] - 0.001 }
        const screen = camera(size, view)(at)
        const point = inverse(size, view)(screen.x, screen.y)!
        expect(point[0]).toBeCloseTo(at[0], 9)
        expect(point[1]).toBeCloseTo(at[1], 9)
        const pixels = render(scene, { ...frame, pose: view })
        expect(pixels[(50 * 100 + 50) * 4 + 3]).toBeGreaterThan(0)
      }
  })
})
