import { expect, it } from 'vitest'
import { cameraPath } from '../originalView'
import { itinerary } from '../../motion'

it('keeps the avenue in view while descending continuously to the pedestrian camera', () => {
  for (const extent of [146, 170, 190]) {
    let last = cameraPath(20, extent, true)
    for (let i = 1; i <= 800; i++) {
      const current = cameraPath(20 + i / 10, extent, true)
      expect(current.rise).toBeLessThan(last.rise)
      expect(Math.abs(current.pitch - last.pitch)).toBeLessThan(0.01)
      expect(current.lag).toBe(0)
      last = current
    }
    expect(last).toEqual({ rise: 0, lag: 0, pitch: 0 })
    expect(cameraPath(31.3, extent, true).rise).toBeGreaterThan(110)
    expect(cameraPath(58, extent, true).pitch).toBeLessThan(Math.PI / 4)
  }
})

it('gives the city approach the same duration in both directions', () => {
  const globe = { x: 0.5, y: 0.5, flat: false, zoom: 18 }
  const city = { ...globe, zoom: 31.3 }
  const down = itinerary(globe, city)
  const up = itinerary(city, globe)
  expect(down.duration).toBeGreaterThan(600)
  expect(up.duration).toBeCloseTo(down.duration)
  for (let t = 0; t <= down.duration; t += 10)
    expect(down.at(t).zoom).toBeCloseTo(up.at(up.duration - t).zoom, 8)
})
