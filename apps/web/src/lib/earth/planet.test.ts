import { describe, it, expect } from 'vitest'
import {
  distanceKm,
  normalized,
  spherical,
  sphereModel,
  scenarios,
  windowKm,
} from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import {
  outerAtlas,
  toLake,
} from '../../../../../packages/canon-compiler/src/geography/atlas/world'
import { scaleBar } from './navigation'
import { camera } from './sphere'
describe('Hunter Earth model', () => {
  it.each(scenarios)('round trips for C=%i', (c) => {
    const model = sphereModel(c)
    for (const outer of [true, false]) {
      const [x, y] = normalized(spherical([0.23, 0.71], outer, model), outer, model)
      expect(x).toBeCloseTo(0.23, 10)
      expect(y).toBeCloseTo(0.71, 10)
    }
    expect(model.radiusKm * 2 * Math.PI).toBeCloseTo(c)
    expect(model.horizonKm(0)).toEqual(0)
    expect(() => sphereModel(-c)).toThrow()
  })
  it('measures source envelopes along the central axes', () => {
    const points = outerAtlas.lake.points
    const span = (v: number[]) => Math.max(...v) - Math.min(...v)
    expect(span(points.map((p) => p[0])) * windowKm.width).toBeCloseTo(600000)
    expect(span(points.map((p) => p[1])) * windowKm.height).toBeCloseTo(340000)
    expect(distanceKm(toLake([0, 0.5]), toLake([1, 0.5]))).toBeCloseTo(29241)
    expect(distanceKm(toLake([0.5, 0]), toLake([0.5, 1]))).toBeCloseTo(19851)
    expect(distanceKm(toLake([0.2, 0.7]), toLake([0.6, 0.4]))).toBeCloseTo(
      distanceKm([0.2, 0.7], [0.6, 0.4], false),
      7,
    )
  })
  it.each([true, false])('matches camera pixels for outer=%s', (outer) => {
    for (const flat of [true, false]) {
      const pose = { outer, flat, x: 0.5, y: 0.36, zoom: 12 },
        size = { width: 800, height: 640 }
      const project = camera(size, pose),
        bar = scaleBar(pose, size)
      const dx = project([0.500001, 0.36]).x - 400
      expect(bar.width).toBeLessThanOrEqual(95)
      expect(bar.width / bar.value).toBeCloseTo(
        dx / distanceKm([0.5, 0.36], [0.500001, 0.36], outer),
        6,
      )
    }
  })
})
