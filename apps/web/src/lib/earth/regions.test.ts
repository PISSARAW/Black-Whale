import { expect, it } from 'vitest'
import { catalogue } from './catalogue.server'
import { inside } from './journey/coasts'
import { approach } from './urban/approach'
import { camera } from './sphere'
import { plan } from './urban/cache'
import { local, node } from './ground/metres'
import { landmarks, orient } from './ground/landmarks'
import { arrive } from './ground/arrival'
import { streetscape } from './ground/doors'
import { clear } from './ground/move'
import { planting } from './ground/planting'

it.each([185, null])('places regional sites on land under cap %s', (cap) => {
  const a = catalogue(cap, true)
  const island = a.patches.find((p) => p.id === 'he-066')!
  expect(a.pins.filter((p) => p.island)).toHaveLength(15)
  for (const pin of a.pins.filter((p) => p.estimated)) {
    const land = pin.island ? [island] : a.patches.filter((p) => p.band === 'land')
    expect(
      land.some((p) => inside(pin.at, p.ring)),
      pin.label,
    ).toBe(true)
  }
})
it('keeps spoiler gates on the new positions', () => {
  expect(catalogue(101, true).pins.some((p) => p.id === 'he-060')).toBe(false)
  expect(catalogue(420, true).pins.some((p) => p.id === 'he-063')).toBe(false)
  expect(catalogue(184, true).pins.some((p) => p.island)).toBe(false)
})
it('keeps the same street destination throughout each approach', () => {
  const a = catalogue(null, true),
    near = approach(a)
  const size = { width: 390, height: 844 }
  const towns = a.pins.filter((p) => p.estimated && a.directory!.some((e) => e.id === p.id))
  expect(towns).toHaveLength(10)
  for (const pin of towns)
    for (const flat of [false, true])
      for (const zoom of [pin.zoom, 40, 65, 100]) {
        const pose = { flat, zoom, x: pin.at[0], y: pin.at[1] }
        expect(near(camera(size, pose), { pose, size })?.pin.id).toBe(pin.id)
      }
})
it.each(['he-060', 'he-063'])('lands on a clear street in %s', (id) => {
  const city = plan(id),
    homes = local(city),
    v = arrive(homes, node(60))
  orient(city, v, true)
  const space = streetscape(homes, false)
  space.walls.push(...landmarks(city).filter((s) => s.base === 0))
  expect(clear(space, v)).toBe(true)
  expect(planting(city).every((p) => Math.hypot(p.x - v.x, p.z - v.z) > 1)).toBe(true)
})
