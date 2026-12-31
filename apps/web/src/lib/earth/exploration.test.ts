import { expect, it } from 'vitest'
import { catalogue } from './catalogue.server'
import { bundle } from './journey/bundle.server'
import { names } from './bridge/index.server'
import { explorable } from './exploration.server'
import { approach } from './urban/approach'
import { camera } from './sphere'
import { locate } from '../../../../../packages/canon-compiler/src/geography/atlas/world'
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
  expect(atlas.pins.filter((p) => p.id.startsWith('he-'))).toHaveLength(185)
  for (const p of atlas.pins) {
    expect(
      p.at.every((n) => n >= 0 && n <= 1),
      p.label,
    ).toBe(true)
    for (const flat of [true, false]) {
      const pose = { x: p.at[0], y: p.at[1], zoom: 100, flat }
      expect(near(camera(size, pose), { pose, size, chosen: p })?.pin.id, p.id).toBe(p.id)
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
      !land.some(
        (l) =>
          locate(
            { id: l.id, source: 'layout', view: 'lake', level: 'hypothesis', points: [...l.ring] },
            p.at,
          ) !== 'outside',
      ),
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

it('starts on traversable ground for all 197 destinations', () => {
  const atlas = build(null)
  expect(atlas.pins).toHaveLength(197)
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
    expect(ship.at).toEqual(sail(route, hours).at)
    const entrances = atlas.pins.filter((p) => ['he-115', 'he-116', 'he-117'].includes(p.id))
    expect(entrances).toHaveLength(cap === 359 ? 2 : 3)
    if (hours > 0) expect(ship.at).not.toEqual(route[0])
    for (const { at } of entrances) {
      expect(inside(at, shoreline(source))).toBe(true)
      expect(
        source.patches.some((p) => ['land', 'isle'].includes(p.band) && inside(at, p.ring)),
      ).toBe(false)
      expect(at).toEqual(ship.at)
    }
  }
})
it('reveals Balsa, the regional stops and the Doli hotel at their chapters', () => {
  const chapters = [188, 199, 201, 218, 217, 218, 218, 218, 218, 218, 218, 235, 243, 234, 237, 255]
  for (const [index, chapter] of [...chapters, 220].entries()) {
    const id = index === chapters.length ? 'he-096' : 'he-' + (132 + index)
    expect(
      build(chapter - 1).pins.some((p) => p.id === id),
      id,
    ).toBe(false)
    expect(
      build(chapter).pins.some((p) => p.id === id),
      id,
    ).toBe(true)
  }
})
it('keeps the new mainland stops inside their countries', () => {
  const { patches, pins } = build(null)
  for (const p of pins) {
    if (!/^he-1(3[3-9]|4[0-7])$/.test(p.id) && p.id !== 'he-096') continue
    const id = p.id < 'he-143' ? 'he-085' : 'he-088'
    const country = patches.find((r) => r.id === id && r.band === 'member')!
    expect(inside(p.at, country.ring), p.label).toBe(true)
  }
})
it('reveals the markets, Castor railway and Battera route in reading order', () => {
  for (const [id, ch] of [
    ['he-051', 85],
    ['he-148', 87],
    ['he-149', 110],
    ['he-150', 110],
    ['he-151', 126],
    ['he-152', 126],
  ] as const) {
    expect(
      build(ch - 1).pins.some((p) => p.id === id),
      id,
    ).toBe(false)
    expect(
      build(ch).pins.some((p) => p.id === id),
      id,
    ).toBe(true)
  }
})
it('keeps adaptations out of chapter-limited maps, including the last chapter', () => {
  const full = build(null),
    limited = build(420)
  for (let i = 153; i <= 185; i++) {
    const id = 'he-' + i
    expect(
      full.pins.some((p) => p.id === id),
      id,
    ).toBe(true)
    expect(
      limited.pins.some((p) => p.id === id),
      id,
    ).toBe(i < 170)
  }
})
