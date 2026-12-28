import { it, expect } from 'vitest'
import { pan, zoomAt } from '../input'
import { camera } from '../sphere'
import { inverse } from './render'
import { layers } from './landscape'
import { catalogue } from '../catalogue.server'
import { sample } from './region'
import { quality, renderScale } from './quality'
import { address, requests } from './tiles'
import { feather } from './transition'
const size = { width: 1024, height: 768 },
  p = { x: 0.5, y: 0.18, zoom: 8, flat: false }
it.each([true, false])('keeps focus and drag speed at high latitudes flat=%s', (flat) => {
  const pose = { ...p, flat },
    at = [792, 521] as const
  const point = inverse(size, pose)(...at)!
  const after = camera(size, zoomAt(pose, size, { at, factor: 1.75 }))(point)
  expect(after.x).toBeCloseTo(at[0], 5)
  expect(after.y).toBeCloseTo(at[1], 5)
  expect(camera(size, pan(pose, size, [10, 0]))([pose.x, pose.y]).x).toBeCloseTo(522, 2)
})
it('ignores collapsed and invalid input', () => {
  expect(pan(p, { width: 0, height: 1 }, [1, 2])).toEqual(p)
  expect(zoomAt(p, size, { factor: NaN, at: [0, 0] })).toEqual(p)
  expect(address(p, { width: 0, height: 0 })).toBeUndefined()
})
it('has continuous water, elevation and runoff on both sides of the human inset', () => {
  const world = layers(catalogue(null, true), 128)
  const { start, end } = world.box!
  for (const x of [start[0], end[0]]) {
    const a = sample(world, x - 1e-9, 0.5),
      b = sample(world, x + 1e-9, 0.5)
    for (const key of ['water', 'height', 'runoff', 'r', 'g', 'b'] as const)
      expect(a[key]).toBeCloseTo(b[key], 5)
  }
  expect(feather(0.018, 0.5)).toBeCloseTo(0.5)
  expect(feather(0.036, 0.5)).toBe(1)
})
it('holds detail until the camera clears the threshold', () => {
  const view = { ...p, zoom: 15.3 }
  expect(address(view, size)?.n).toBe(8)
  expect(address({ ...view, zoom: 14.8 }, size, 8)?.n).toBe(8)
  expect(address({ ...view, zoom: 14.8 }, size)?.n).toBe(4)
})
it('drops hidden work and resumes on the last address', () => {
  const sent: string[] = []
  const q = requests((a) => sent.push(String(a.x)))
  const a = { x: 1, y: 2, n: 4 }
  q.view(a)
  q.view({ ...a, x: 2 })
  q.view()
  expect(q.receive(a)).toBe(false)
  expect(sent).toEqual(['1'])
  q.view({ ...a, x: 3 })
  expect(sent).toEqual(['1', '3'])
})
it.each([
  [true, 8],
  [false, 2],
  [false, 8],
] as const)('caps pixel cost narrow=%s cores=%i', (small, cores) => {
  const { pixels } = quality(small, cores)
  expect(renderScale(size, pixels, 3) ** 2 * size.width * size.height).toBeLessThanOrEqual(
    pixels + 1,
  )
})
