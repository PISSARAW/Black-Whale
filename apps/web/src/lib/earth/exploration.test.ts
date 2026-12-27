import { expect, it } from 'vitest'
import { catalogue } from './catalogue.server'
import { bundle } from './journey/bundle.server'
import { names } from './bridge/index.server'
import { explorable } from './exploration.server'
import { approach } from './urban/approach'
import { camera } from './sphere'
import { inside, shoreline } from './journey/coasts'
import { corridors } from './journey/corridors'
import { sail } from './journey/sail'
import { seedId, terrain } from './terrain'
import { plan } from './urban/cache'
import { local } from './ground/metres'

function build(cap: number | null) {
  const source = catalogue(cap, true),
    b = bundle(source, cap)
  const atlas = explorable(source, b)
  expect(new Set(atlas.pins.map((p) => p.id))).toEqual(new Set(names(source, b).keys()))
  return atlas
}
it('maps only the visible registry at every chapter', () => {
  for (let cap = 0; cap <= 420; cap++) build(cap)
})
it('lands at every published destination on both projections', () => {
  const atlas = build(null)
  const near = approach(atlas)
  const size = { width: 390, height: 844 }
  expect(atlas.pins.filter((p) => p.id.startsWith('he-'))).toHaveLength(131)
  for (const p of atlas.pins) {
    expect(
      p.at.every((n) => n >= 0 && n <= 1),
      p.label,
    ).toBe(true)
    for (const flat of [true, false]) {
      const pose = { x: p.at[0], y: p.at[1], zoom: 100, flat }
      expect(near(camera(size, pose), { pose, size })?.pin.id, p.id).toBe(
        p.id === 'he-066' ? 'he-070' : p.id,
      )
    }
    expect(local(plan(seedId(p.id))).length, p.label).toBeGreaterThan(0)
  }
})
it('anchors added human settlements on land', () => {
  const atlas = build(null)
  const land = atlas.patches.filter((p) => ['land', 'isle'].includes(p.band))
  const missing = atlas.pins.filter(
    (p) =>
      p.estimated &&
      p.id.startsWith('he-') &&
      ![114, 115, 116, 117, 118, 119, 121, 122, 123, 124, 125, 126, 127].includes(
        Number(p.id.slice(3)),
      ) &&
      !land.some((l) => inside(p.at, l.ring)),
  )
  expect(missing.map((p) => p.id)).toEqual([])
})
it('uses an unnamed landscape at an empty coordinate', () => {
  const atlas = build(null),
    size = { width: 900, height: 600 }
  const pose = { x: 0.12, y: 0.09, zoom: 100, flat: false }
  const result = approach(atlas)(camera(size, pose), { pose, size })
  expect(terrain(result!.pin.id)).toBe('woods')
})

import { itinerary } from './motion'
import { openAir, outdoors, start } from './ground/exterior'
import { arrive } from './ground/arrival'
import { node } from './ground/metres'
import { landmarks, orient } from './ground/landmarks'
import { streetscape } from './ground/doors'
import { clear } from './ground/move'

it('starts on traversable ground for all 142 destinations', () => {
  const atlas = build(null)
  expect(atlas.pins).toHaveLength(142)
  for (const p of atlas.pins) {
    const city = plan(seedId(p.id)),
      kind = terrain(p.id),
      wild = openAir(kind)
    const homes = wild ? [] : local(city)
    const visitor = wild ? start(kind) : arrive(homes, node(60))
    if (!wild) orient(city, visitor, true)
    const space = streetscape(homes, city.s.maritime)
    const extras = wild ? outdoors(city, kind) : landmarks(city)
    space.walls.push(...extras.filter((s) => s.base === 0))
    expect(clear(space, visitor), p.id).toBe(true)
  }
})
it('rises above the street before moving to another region', () => {
  const a = { flat: false, x: 0.4, y: 0.3, zoom: 100 },
    b = { ...a, x: 0.75, y: 0.8 }
  const route = itinerary(a, b)
  for (let t = 0; t < route.duration; t += 5) {
    const p = route.at(t)
    if (p.zoom > 20) expect(p.x === a.x || p.x === b.x).toBe(true)
  }
  expect(route.at(route.duration + 1)).toEqual(b)
})

it('keeps the Black Whale and its entrances at sea on the visible crossing', () => {
  for (const cap of [359, 360, 370, 390, null]) {
    const source = catalogue(cap, true)
    const journey = bundle(source, cap)
    const atlas = explorable(source, journey)
    const route = corridors(source)[0]!
    const hours = journey.log.at(-1)!.from
    const ship = atlas.pins.find((p) => p.id === 'he-115')!
    if (hours >= 1) expect(ship.at).toEqual(sail(route, hours).at)
    else expect(ship.at).toEqual(sail(route, 1).at)
    const entrances = atlas.pins.filter((p) => ['he-115', 'he-116', 'he-117'].includes(p.id))
    expect(entrances).toHaveLength(cap === 359 ? 2 : 3)
    const points = [route[0]!, ...entrances.map((p) => p.at)]
    expect(new Set(points.map((p) => p.join(','))).size).toBe(points.length)
    for (const { at } of entrances) {
      expect(inside(at, shoreline(source))).toBe(true)
      expect(
        source.patches.some((p) => ['land', 'isle'].includes(p.band) && inside(at, p.ring)),
      ).toBe(false)
      expect(Math.hypot(at[0] - ship.at[0], at[1] - ship.at[1])).toBeLessThan(0.001)
    }
  }
})
