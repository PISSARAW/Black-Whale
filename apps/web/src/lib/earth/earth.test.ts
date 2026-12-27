import { describe, expect, it } from 'vitest'
import { catalogue } from './catalogue.server'
import { camera } from './sphere'
import { between } from './motion'
import { normalize, pan, period } from './input'
import { layout, selectLabel, overlaps } from './labels'
import { zones } from './zones'
const full = catalogue(null, true)
const pose = { x: 0.5, y: 0.5, zoom: 1, flat: false }
const size = { width: 1024, height: 660 }
describe('Hunter Earth', () => {
  it('exposes an allowlist, not the editorial database', () => {
    expect(full.pins).toHaveLength(22)
    expect(JSON.stringify(full)).not.toMatch(/https:|he-115|reading|source|hypothesis/)
    expect(new Set(full.pins.map((p) => p.id)).size).toBe(22)
  })
  it('withholds geometry before a reveal', () => {
    for (const limit of [0, 38, -1, NaN, Infinity, 359.4]) {
      expect(catalogue(limit, true).patches).toEqual([])
      expect(catalogue(limit, true).pins).toEqual([])
    }
    for (const [chapter, id] of [
      [185, 'he-066'],
      [190, 'he-084'],
      [344, 'he-109'],
      [346, 'he-008'],
      [359, 'he-120'],
    ] as const) {
      expect(JSON.stringify(catalogue(chapter - 1, false))).not.toContain(id)
      expect(catalogue(chapter, false).pins.map((p) => p.id)).toContain(id)
    }
  })
  it('switches language without changing boundaries', () => {
    const en = catalogue(null, false)
    expect(en.patches).toEqual(full.patches)
    expect(en.pins[0]?.label).not.toEqual(full.pins[0]?.label)
  })
  it('places every focus on screen in both modes at maximum zoom', () => {
    for (const flat of [true, false])
      for (const { at } of full.pins) {
        const p = camera(size, { flat, x: at[0], y: at[1], zoom: 100 })(at)
        expect(p.x).toBeCloseTo(512, 7)
        expect(p.y).toBeCloseTo(330, 7)
        expect(p.z).toBeCloseTo(1)
      }
  })
  it('does not mirror the far side', () => {
    expect(camera(size, pose)([0.5 + period / 2, 0.5]).z).toBeLessThan(0)
  })
  it('wraps longitude and takes the short route across the seam', () => {
    const start = { ...pose, x: 0.5 + period / 2 - 0.01 }
    const end = { ...pose, x: 0.5 - period / 2 + 0.01 }
    expect(Math.abs(between(start, end, 0.5).x - 0.5)).toBeCloseTo(period / 2)
    expect(normalize({ ...pose, x: 0.5 + period * 34 }).x).toBeCloseTo(0.5)
  })
  it('keeps panning and zoom bounded', () => {
    expect(normalize({ ...pose, zoom: 500 }).zoom).toBe(100)
    expect(normalize({ ...pose, zoom: 0 }).zoom).toBe(1)
    expect(pan({ ...pose, flat: true }, size, [10000, -10000])).toMatchObject({ x: 0, y: 1 })
    expect(between(pose, { ...pose, zoom: 100 }, 0.5).zoom).toBeCloseTo(10)
  })
  it('loads finer land divisions only on approach', () => {
    const load = zones(full)
    const world = load(pose, size, camera(size, pose))
    expect(world.some((a) => a.band === 'member')).toBe(false)
    const m = full.pins.find((p) => p.id === 'he-084')!
    const close = { ...pose, x: m.at[0], y: m.at[1], zoom: m.zoom }
    expect(load(close, size, camera(size, close)).some((a) => a.id === m.id)).toBe(true)
  })
  for (const width of [390, 768, 1280]) {
    it('keeps labels visible and selectable at ' + width, () => {
      const frame = { width, height: 520 }
      for (const p of full.pins) {
        const view = { ...pose, x: p.at[0], y: p.at[1], zoom: p.zoom }
        const labels = layout(full, {
          pose: view,
          size: frame,
          project: camera(frame, view),
          selected: p.id,
          measure: (s) => s.length * 8,
        })
        expect(selectLabel(labels, [width / 2, 260])?.id).toBe(p.id)
        for (const [i, l] of labels.entries())
          expect(labels.slice(i + 1).some((other) => overlaps(l, other))).toBe(false)
      }
    })
  }
})
