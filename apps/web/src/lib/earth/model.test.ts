import { course } from './styles/expedition'
import { bundle } from './journey/bundle.server'
import { explorable } from './exploration.server'
import { describe, it, expect } from 'vitest'
import { geographic, rad, centreLatitude, centres } from './geography'
import { daylight, localHour, sunlight, clockText, secondsPerHour } from './life/solar'
import { temperatureC, coolingC } from './nature/thermal'
import { biome } from './nature/biomes'
import { region } from './nature/region'
import { catalogue } from './catalogue.server'
import { positionBasis } from './provenance'
import { port } from './journey/port'
import { climate } from './ground/daylight'
import {
  planet,
  scenarios,
  sphereModel,
  humanKm,
} from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import { toLake } from '../../../../../packages/canon-compiler/src/geography/atlas/world'
describe('Hunter Earth model audit', () => {
  it('exposes the offshore limit and relay only after departure', () => {
    for (const cap of [344, 358, 359]) {
      const atlas = catalogue(cap, false)
      const chart = course(explorable(atlas, bundle(atlas, cap)))
      if (cap < 359) expect(chart).toBeUndefined()
      else {
        expect(chart?.boundary).toHaveLength(129)
        expect(chart?.continuation[0]).toEqual(chart?.points.at(-1))
      }
    }
  })
  it.each(centres)('keeps climate coordinates consistent at %i degrees', (centre) => {
    expect(geographic([0.5, 0.5], true, centre)[1] / rad).toBeCloseTo(centre)
    const p = geographic([0.2, 0.9], false, centre)
    const q = geographic(toLake([0.2, 0.9]), true, centre)
    expect(p[0]).toBeCloseTo(q[0], 10)
    expect(p[1]).toBeCloseTo(q[1], 10)
    const span = geographic([0.5, 0], false, centre)[1] - geographic([0.5, 1], false, centre)[1]
    expect(span * planet.radiusKm).toBeCloseTo(humanKm.height)
  })
  it('accepts only configured latitude choices', () => {
    expect(centreLatitude(null)).toBe(30)
    expect(centreLatitude('0')).toBe(0)
    expect(centreLatitude('Infinity')).toBe(30)
    expect(centreLatitude('-30')).toBe(-30)
  })
  it('preserves local solar time at Kakin departure', () => {
    const atlas = catalogue(359, true),
      start = port(atlas)!,
      state = region(atlas)
    state.voyage = 0
    const lon = geographic(start, true)[0]
    expect(localHour(0, lon, state.noon)).toBeCloseTo(12)
    expect(localHour(0, lon + Math.PI / 2, state.noon)).toBeCloseTo(18)
    expect(sunlight(0, start, state)).toBeGreaterThan(0.8)
    expect(climate(12 * secondsPerHour, start, state).night).toBe(true)
    expect(climate(0, start, { night: true, rain: false, auto: false }).night).toBe(true)
  })
  it('handles polar day and opposite seasons without false sunrises', () => {
    expect(daylight(0, 8).hours).toBeCloseTo(12)
    expect(daylight(85 * rad, 172)).toMatchObject({ hours: 24, rise: null, set: null })
    expect(daylight(-85 * rad, 172)).toMatchObject({ hours: 0, rise: null, set: null })
    expect(daylight(30 * rad, 8).hours).toBeLessThan(daylight(-30 * rad, 8).hours)
    expect(clockText(23.999)).toBe('00:00')
  })
  it('reproduces the order of magnitude of the January sunrise test', () => {
    const times = scenarios.map((c) => {
      const delta = humanKm.height / 2 / sphereModel(c).radiusKm
      return 3600 * (daylight(30 * rad + delta, 8).rise! - daylight(30 * rad - delta, 8).rise!)
    })
    for (const [i, target] of [789, 473, 315].entries())
      expect(Math.abs(times[i]! - target)).toBeLessThan(25)
  })
  it('models relative cooling and dry versus moist slopes', () => {
    expect(coolingC(3722)).toBeCloseTo(24.193)
    expect(temperatureC(0.3, 3722)).toBeLessThan(temperatureC(0.3, 0))
    expect(biome(0.55, 0.21, 0.6)).toBe('snow')
    expect(biome(0.55, 0.21, 0.1)).toBe('rock')
  })
  it('keeps short curvature offsets numerically stable', () => {
    expect(planet.dropKm(5) * 1e5).toBeCloseTo(3.927, 3)
    expect(() => planet.dropKm(Infinity)).toThrow()
    expect(planet.horizonKm(1.784)).toBeCloseTo(1066, 0)
  })
  it('does not present a simulated pin as a surveyed coordinate', () => {
    const pin = catalogue(null, true).pins[0]!
    expect(positionBasis({ ...pin, id: 'he-126' })).toBe('unknown')
    expect(positionBasis({ ...pin, id: 'he-118' })).toBe('simulation')
    expect(positionBasis({ ...pin, id: 'he-120' })).toBe('reconstruction')
  })
})
