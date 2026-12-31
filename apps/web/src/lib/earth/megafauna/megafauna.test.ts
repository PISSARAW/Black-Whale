import { describe, it, expect } from 'vitest'
import { catalogue, beasts } from './catalogue'
import { phenomena } from './phenomena'
import { plates } from './sources'
import { reading, resemblance } from './evidence'
import { glyphs } from './glyphs'
import { anchor } from './anchors'
import { ranges, glyphWidth } from './scale'
import { camera } from '../sphere'

describe('Mobius illustration layer', () => {
  it.each([
    [337, 0, 0],
    [338, 19, 14],
    [358, 19, 14],
    [359, 25, 14],
    [null, 25, 14],
  ] as const)('respects chapter %s', (cap, count, features) => {
    expect(catalogue(cap)).toHaveLength(count)
    expect(phenomena(cap)).toHaveLength(features)
  })
  it('keeps unique artwork and descriptive labels for all 39 traces', () => {
    const all = [...beasts, ...phenomena(null)]
    expect(new Set(all.map((m) => m.id)).size).toBe(39)
    const paths = all.map((m) => ('path' in m ? m.path : glyphs[m.id]))
    expect(new Set(paths).size).toBe(39)
    for (const path of paths) expect(path).toMatch(/^M[MLCQTVHZa0-9 .-]+$/)
    for (const m of all) {
      expect(m.fr && m.en).toBeTruthy()
      expect(plates[m.plate].chapter).toBe(m.plate === 'route' ? 359 : 338)
    }
  })
  it('never promotes a fragment or leaks a later resemblance', () => {
    expect(reading(beasts[5]!)).toBe('fragment')
    expect(resemblance('B08', catalogue(338))).toBeUndefined()
    expect(resemblance('B08', catalogue(359))?.id).toBe('B01')
    expect(resemblance('B01', catalogue(359))?.id).toBe('B08')
  })
  it('has bounded illustrative widths and does not infer a fragment size', () => {
    expect(glyphWidth('B06', 'study', { world: 2000, factor: 4 })).toBe(32)
    expect(glyphWidth('B08', 'study', { world: 2000, factor: 1.5 })).toBeGreaterThan(
      glyphWidth('B08', 'plate', { world: 2000, factor: 1 }),
    )
    for (const id of Object.keys(ranges)) {
      expect(glyphWidth(id, 'index', { world: 2e6, factor: 4 })).toBe(32)
      expect(glyphWidth(id, 'study', { world: 2e6, factor: 4 })).toBe(190)
    }
  })
  it.each([true, false])('centres every anchor with the Earth camera (flat=%s)', (flat) => {
    for (const [x, y] of [
      ...beasts.map((m) => anchor(m.id)),
      ...phenomena(null).map((m) => m.at),
    ]) {
      expect(Math.min(x, y)).toBeGreaterThan(0)
      expect(Math.max(x, y)).toBeLessThan(1)
      const p = camera({ width: 390, height: 820 }, { x, y, flat, outer: true, zoom: 3 })([x, y])
      expect(p.x).toBeCloseTo(195)
      expect(p.y).toBeCloseTo(410)
      expect(p.z).toBeGreaterThan(0)
    }
  })
})
