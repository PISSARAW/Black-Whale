import { describe, it, expect } from 'vitest'
import { catalogue } from './catalogue.server'
import { regionalPixels } from './regional'
import { baselines, dimensions } from './measurements'
import { corridors } from './journey/corridors'
import { distanceKm } from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import { plot } from '../../../../../packages/canon-compiler/src/geography/atlas/projection'
import { members } from '../../../../../packages/canon-compiler/src/geography/atlas/mitene'
import { greed, islands } from '../../../../../packages/canon-compiler/src/geography/atlas/islands'
import {
  locate,
  toHuman,
  outerAtlas,
  land,
} from '../../../../../packages/canon-compiler/src/geography/atlas/world'
const at = (n: number) => plot(regionalPixels[n]!)
const km = (a: number, b: number) => distanceKm(at(a), at(b), false)
const full = catalogue(null, true)
describe('Regional reconstruction', () => {
  it('fits the Greed Island envelope and keeps towns ashore', () => {
    const y = greed.points.map((p) => p[1])
    expect(distanceKm([0.5, Math.min(...y)], [0.5, Math.max(...y)], false)).toBeCloseTo(539)
    const pins = full.pins.filter((p) => p.island || p.id === 'he-066')
    expect(pins.length).toBeGreaterThan(10)
    for (const p of pins) expect(locate(greed, toHuman(p.at)), p.id).toBe('inside')
  })
  it('locates the archipelago and both sides of the border', () => {
    expect(
      locate(
        islands.find((a) => a.id === 'mitene-north')!,
        at(132),
      ),
    ).toBe('inside')
    for (const m of members.slice(0, 2)) expect(locate(m, at(89))).toBe('boundary')
    expect(locate(members[0]!, at(90))).toBe('boundary')
  })
  it.each([
    [0, 91, 92, 93, 94, 130],
    [1, 96, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142],
    [4, 97, 98, 99, 100, 101, 102, 143, 144, 145, 146, 147],
  ])('keeps domestic pins in member %i', (i, ...ids) => {
    for (const id of ids) expect(locate(members[i]!, at(id)), String(id)).toBe('inside')
  })
  it.each([
    [136, 137, 78],
    [136, 133, 179],
    [135, 133, 316],
  ])('retains the study baseline %i to %i', (a, b, d) => expect(km(a, b)).toBeCloseTo(d, 5))
  it('separates local and distant sites', () => {
    for (const id of [99, 100, 101]) expect(km(98, id)).toBeLessThan(0.5)
    expect(km(98, 102)).toBeGreaterThan(100)
    expect(km(133, 96)).toBeLessThan(1)
  })
  it('does not disclose an unrevealed endpoint', () => {
    expect(baselines(catalogue(42, true), 'he-031')).toEqual([])
    expect(dimensions('he-115', 397, true)).toBe('')
    expect(dimensions('he-115', 398, true)).toContain('800')
    expect(dimensions('he-036', null, true)).toContain('Altitude')
    expect(dimensions('he-108', null, true)).toContain('1066')
    expect(dimensions('he-044', null, false)).toContain('794')
  })
  it('compares airship scenarios without forcing a speed', () => {
    const leg = baselines(full, 'he-031')[0]!
    expect(leg.flight!.required * 72).toBeCloseTo(leg.km)
    expect(leg.km).toBeGreaterThan(4200)
    expect(leg.km).toBeLessThan(4400)
    expect(leg.flight!.scenarios.map((s) => Math.round(s.reach))).toEqual([3002, 4579, 4680])
  })
  it('preserves continental baselines between views', () => {
    const early = baselines(catalogue(343, true), 'he-001')
    expect(early).toHaveLength(2)
    baselines(full, 'he-001').forEach((span, i) => expect(span.km).toBeCloseTo(early[i]!.km, 7))
  })
  it('keeps departure channels on water', () => {
    const paths = corridors(full)
    expect(paths).toHaveLength(2)
    for (const path of paths)
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1]!,
          b = path[i]!
        for (let j = 1; j < 100; j++) {
          const p = [a[0] + ((b[0] - a[0]) * j) / 100, a[1] + ((b[1] - a[1]) * j) / 100] as const
          expect(locate(outerAtlas.lake, p)).toBe('inside')
          expect(locate(outerAtlas.destination, p)).not.toBe('inside')
          const { start, end } = outerAtlas.inset
          if (p[0] >= start[0] && p[0] <= end[0] && p[1] >= start[1] && p[1] <= end[1])
            for (const area of land) expect(locate(area, toHuman(p)), area.id).not.toBe('inside')
        }
      }
  })
})
