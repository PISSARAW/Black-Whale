import { expect, it } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { camera as project } from '../sphere'
import { regionalZoom } from '../urban/approach'
import { located } from '../urban/cache'
import { align, coordinates, returnPoint } from './geography'
import { itinerary } from '../motion'
import type { Original } from './originals'

const source = catalogue(null, true)
const atlas = explorable(source, bundle(source, null))
it('registers a metre on both atlas projections at every published approach', () => {
  const size = { width: 1080, height: 760 }
  const camera = new PerspectiveCamera(67, size.width / size.height, 0.045, 18000)
  const model = { at: [7, -18, 0] } as Original
  expect(atlas.pins).toHaveLength(197)
  expect(atlas.pins.map((pin) => pin.id)).toContain('sector-passenger-chart')
  for (const pin of atlas.pins) {
    const anchor = located(atlas, pin).anchor!
    for (const flat of [true, false]) {
      anchor.region.flat = flat
      camera.position.set(12, 75, 30)
      camera.rotation.set(0.5, 0.4, 0)
      align(camera, anchor, { model, level: 24 })
      camera.updateMatrixWorld()
      const zoom = regionalZoom(pin) ? 39.2 : 24
      const pose = { x: pin.at[0], y: pin.at[1], zoom, flat }
      const pixel = project(size, pose)(coordinates(anchor, 1, 1))
      const local = new Vector3(8, 0, -17).project(camera)
      expect(((1 + local.x) * size.width) / 2, pin.id).toBeCloseTo(pixel.x, 3)
      expect(((1 - local.y) * size.height) / 2, pin.id).toBeCloseTo(pixel.y, 3)
    }
  }
})
it('restores a walk only in the same accessible source and region', () => {
  const anchor = located(atlas, atlas.pins[0]!).anchor!
  const point = returnPoint(anchor, 'road')
  const v = { x: 1, z: 2, yaw: 0.7, walked: 43 }
  point.save(v, 0.35)
  v.x = 103
  const allowed = { accepts: () => true }
  expect(returnPoint(anchor, 'room').restore(v, allowed)).toBe(0)
  expect(returnPoint({ ...anchor, region: { ...anchor.region } }, 'road').restore(v, allowed)).toBe(
    0,
  )
  expect(point.restore(v, { accepts: () => false })).toBe(0)
  expect(v.x).toBe(103)
  expect(point.restore(v, allowed)).toBe(0.35)
  expect(v.x).toBe(1)
})
it('keeps nearby flights regional and frames long crossings', () => {
  const a = { x: 0.25, y: 0.42, zoom: 100, flat: false }
  function middle(x: number) {
    const route = itinerary(a, { ...a, x })
    return route.at(route.duration / 2)
  }
  expect(middle(0.251).zoom).toBeCloseTo(20)
  expect(middle(0.75).zoom).toBeLessThan(2)
  expect(middle(0.75).x).toBeCloseTo(0.5)
})
