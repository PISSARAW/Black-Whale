import { edition } from './history/edition'
import { zoomAt } from './input'
import { inverse } from './nature/render'
import { describe, expect, it } from 'vitest'
import { angle, scaleBar } from './navigation'
import { relief } from './nature/detail'
import { span } from './projection-scale'
import { approach } from './urban/approach'
import { catalogue } from './catalogue.server'
import { camera } from './sphere'

const pose = { x: 0.5, y: 0.5, flat: false, zoom: 1 }
const size = { width: 1280, height: 720 }
describe('Atlas instruments', () => {
  it('uses the shorter arc across the longitude seam', () => {
    expect(angle([0, 0.5], [(2 * Math.PI) / span - 0.01, 0.5])).toBeCloseTo(
      (0.01 * span * 180) / Math.PI,
    )
    expect(angle([0.2, 0.3], [0.2, 0.3])).toBe(0)
  })
  it('reduces the angular scale on approach', () => {
    expect(scaleBar({ ...pose, zoom: 100 }, size).value).toBeLessThan(scaleBar(pose, size).value)
  })
  it('reveals stable detail only at sufficient sampling density', () => {
    expect(relief(0.3, 0.4, 256)).toBe(0)
    expect(relief(0.3, 0.4, 16000)).not.toBe(0)
    expect(relief(0.3, 0.4, 16000)).toBe(relief(0.3, 0.4, 16000))
  })
  it('never draws hidden cities even at maximum zoom', () => {
    const early = catalogue(39, true)
    const view = { ...pose, zoom: 100 }
    expect(approach(early)(camera(size, view), { pose: view, size })).toBeUndefined()
  })
})

it('never increases the reading limit for historical maps', () => {
  expect(edition(71, '420')).toBe(71)
  expect(edition(71, '39')).toBe(39)
  expect(edition(null, '185')).toBe(185)
  expect(edition(71, '-2')).toBe(71)
})
it.each([true, false])('keeps the cursor over the same place during zoom, flat=%s', (flat) => {
  const view = { ...pose, flat, zoom: 5 }
  const at = [745, 408] as const
  const before = inverse(size, view)(...at)!
  const after = zoomAt(view, size, { at, factor: 1.45 })
  expect(camera(size, after)(before).x).toBeCloseTo(at[0], 4)
  expect(camera(size, after)(before).y).toBeCloseTo(at[1], 4)
})

import { descentView } from './urban/approach'
import { planting } from './ground/planting'
import { local } from './ground/metres'
import { plan } from './urban/cache'

it('descends monotonically to eye level without a camera discontinuity', () => {
  let previous = descentView(20)
  for (let i = 1; i <= 8000; i++) {
    const current = descentView(20 + i / 100)
    if (
      current.rise >= previous.rise ||
      Math.abs(current.pitch - previous.pitch) > 0.003 ||
      Math.abs(current.lag - previous.lag) > 0.25
    )
      throw Error('Discontinuous camera at ' + i)
    previous = current
  }
  expect(previous).toEqual({ rise: 0, pitch: 0, lag: 0 })
})
it('keeps street trees out of the doorway sightlines', () => {
  const city = plan('he-047')
  const trees = planting(city)
  expect(trees.length).toBeGreaterThan(0)
  for (const { approach: p } of local(city))
    expect(trees.some((t) => Math.abs(p.x - t.x) < 5 && Math.abs(p.z - t.z) < 5)).toBe(false)
})
