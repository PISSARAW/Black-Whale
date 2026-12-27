import { expect, it } from 'vitest'
import { itinerary } from './motion'
import { flyby } from './ground/flyby'
import { period } from './input'

it('banks around the same point and levels out when the controls settle', () => {
  const view = { rise: 180, pitch: 1.2, yaw: 0.43, lag: 14 }
  const angle = (v: typeof view, offset: number) => {
    const reach = v.rise / Math.tan(v.pitch)
    return [Math.sin, Math.cos].map((fn) => reach * fn(v.yaw) - v.lag * fn(v.yaw + offset))
  }
  const bank = flyby(view, 40, 4)
  expect(bank.yaw).toBeGreaterThan(view.yaw)
  expect(bank.pitch).toBeLessThan(view.pitch)
  expect(bank.roll).toBeLessThan(0)
  expect(flyby(view, 40, -4).roll).toBeCloseTo(-bank.roll)
  expect(Math.abs(flyby(view, 40, 0).roll)).toBe(0)
  angle(view, 0).forEach((value, i) => expect(angle(bank, bank.offset)[i]).toBeCloseTo(value, 8))
  const street = { ...view, rise: 0, pitch: 0, lag: 0 }
  expect(flyby(street, 100, 2)).toEqual({ ...street, roll: 0, offset: 0 })
})

it('curves across the globe, releases the street lock in motion and lands exactly', () => {
  const a = { x: 0.2, y: 0.4, zoom: 31.3, flat: false }
  const b = { ...a, x: 0.8 }
  const route = itinerary(a, b)
  const middle = route.at(route.duration / 2)
  expect(middle.y).toBeGreaterThan(a.y)
  expect(middle.zoom).toBeLessThan(2)
  const points = Array.from({ length: 101 }, (_, i) => route.at((route.duration * i) / 100))
  expect(points.some((p) => p.x > a.x && p.zoom > 3 && p.zoom < 18)).toBe(true)
  expect(points[0]).toEqual(a)
  expect(route.at(route.duration)).toEqual(b)
  const flat = itinerary({ ...a, flat: true }, { ...b, flat: true })
  expect(flat.at(flat.duration / 2).y).toBe(a.y)
})

it('takes the short way around the longitude seam', () => {
  const a = { x: 0.5 + period / 2 - 0.05, y: 0.5, zoom: 6, flat: false }
  const route = itinerary(a, { ...a, x: 0.5 - period / 2 + 0.05 })
  expect(Math.abs(route.at(route.duration / 2).x - 0.5)).toBeCloseTo(period / 2)
})
