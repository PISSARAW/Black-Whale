import { compileDirectory } from '../src/geography/compile.js'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { plot, pixels, polygon, vertices, shore } from '../src/geography/atlas/projection.js'
import {
  buildAtlas,
  toHuman,
  toLake,
  locate,
  within,
  simple,
  disjoint,
} from '../src/geography/atlas/world.js'
import { imageArea, sensitivity } from '../src/geography/atlas/scale.js'
import { members, mitene } from '../src/geography/atlas/mitene.js'
import { powers } from '../src/geography/atlas/powers.js'
import type { Point } from '../src/geography/coordinates.js'

const root = fileURLToPath(new URL('../../../data/geography/', import.meta.url))
const atlas = buildAtlas(root)
const shape = (s: string) => polygon({ id: s, source: 'layout' }, vertices(s))
const square = shape('0,0 10,0 10,10 0,10')

describe('Hunter Earth editorial atlas', () => {
  it('retains unresolved places and never fabricates ship coordinates', () => {
    expect(atlas.audience).toBe('editorial')
    expect(atlas.level).toBe('hypothesis')
    expect(atlas.unresolved).toEqual(
      expect.arrayContaining(['he-014', 'he-060', 'he-063', 'he-114', 'he-115']),
    )
    expect(Object.keys(atlas.labels)).toHaveLength(22)
    const registered = compileDirectory(root).catalogue.map((place) => place.id)
    expect([...atlas.unresolved, ...Object.keys(atlas.labels)].sort()).toEqual(registered.sort())
    expect(buildAtlas(root)).toEqual(atlas)
  })
  it('preserves the source frame and fits the model aspect ratio', () => {
    const { start, end } = atlas.inset
    expect(atlas.sizes.human).toEqual([256, 179])
    expect(((end[0] - start[0]) * 1000) / ((end[1] - start[1]) * 600)).toBeCloseTo(
      29241 / 19851,
      10,
    )
    for (const a of atlas.land)
      for (const p of a.points) {
        const q = toHuman(toLake(p))
        expect(q[0]).toBeCloseTo(p[0], 10)
        expect(q[1]).toBeCloseTo(p[1], 10)
        expect(locate(atlas.outer.lake, toLake(p))).toBe('inside')
      }
  })
  it('rejects invalid coordinates and unregistered shoreline cuts', () => {
    expect(() => plot([257, 32])).toThrow()
    expect(() => vertices('5, 6,4')).toThrow()
    expect(() => toHuman([0, 0])).toThrow()
    expect(() => shore(square, [7, 7], [10, 10])).toThrow()
  })
  it('keeps political areas on land', () => {
    expect(powers.map((a) => a.place)).toEqual([
      'he-003',
      'he-004',
      'he-005',
      'he-006',
      'he-007',
      'he-008',
    ])
    for (const a of powers) {
      const parent = atlas.land.find((item) => item.id === a.host)!
      within(a, parent)
      expect(imageArea(a)).toBeLessThanOrEqual(imageArea(parent))
    }
  })
  it('partitions Mitene without gaps and shares each border in reverse', () => {
    expect(members).toHaveLength(5)
    expect(members.reduce((n, a) => n + imageArea(a), 0)).toBeCloseTo(imageArea(mitene), 8)
    const keys = (points: Point[]) =>
      points.slice(1).map((q, i) => points[i]!.join(',') + '>' + q.join(','))
    const all = members.flatMap((m) => keys(m.points))
    const coast = keys(mitene.points)
    for (const edge of all) {
      const reverse = edge.split('>').reverse().join('>')
      expect(all.includes(reverse)).toBe(!coast.includes(edge))
    }
    expect(all).toEqual(expect.arrayContaining(coast))
  })
  it('keeps the five schematic anchors on their respective landmasses', () => {
    expect(atlas.landmarks).toHaveLength(5)
    for (const p of atlas.landmarks) {
      expect(
        locate(
          atlas.land.find((a) => a.id === p.host)!,
          p.point,
        ),
      ).toBe('inside')
      expect(p.level).toBe('hypothesis')
    }
  })
  it('keeps the public destination east of the human inset and inside the lake', () => {
    const { destination, exterior, lake } = atlas.outer
    expect(exterior.clipped).toBe(true)
    expect(exterior.holes[0]).toEqual([...lake.points].reverse())
    for (const p of destination.points) {
      expect(p[0]).toBeGreaterThan(atlas.inset.end[0])
      expect(locate(lake, p)).toBe('inside')
    }
  })
  it('does not turn a marker into a calibrated world scale', () => {
    expect(atlas.scaleStudy.kmPerUnit).toBeNull()
    expect(sensitivity(400, 1).frameWidthKm).toBeCloseTo(sensitivity(100, 2).frameWidthKm)
    expect(() => sensitivity(-1, 1)).toThrow()
    expect(() => sensitivity(1, Infinity)).toThrow()
  })
})
describe('coastline regression checks', () => {
  it('round trips the southern edge', () => expect(pixels(plot([256, 179]))).toEqual([256, 179]))
  it('separates boundary from interior', () => {
    expect(locate(square, plot([0, 5]))).toBe('boundary')
    expect(locate(square, plot([1, 5]))).toBe('inside')
    expect(locate(square, plot([11, 5]))).toBe('outside')
  })
  it('rejects a self-crossing ring with non-zero area', () =>
    expect(() => simple(shape('0,0 10,10 0,10 8,0'))).toThrow(/Self-intersection/))
  it('detects doubled-back segments', () =>
    expect(() => simple(shape('0,0 10,0 7,0 10,10 0,10'))).toThrow(/Fold/))
  it('rejects overlap including full containment and duplicate shapes', () => {
    expect(() => disjoint([square, shape('4,4 9,4 9,9 4,9')])).toThrow()
    expect(() => disjoint([square, square])).toThrow()
    expect(() => disjoint([square, shape('8,2 14,2 14,8 8,8')])).toThrow()
  })
  it('accepts a shared border', () => disjoint([square, shape('10,0 20,0 20,10 10,10')]))
  it('detects a chord across an inlet', () => {
    const bay = shape('0,0 10,0 10,10 7,10 7,4 6,4 6,10 0,10')
    expect(() => within(shape('1,5 9,5 9,7 1,7'), bay)).toThrow()
  })
})
