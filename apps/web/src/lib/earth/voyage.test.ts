import { describe, it, expect } from 'vitest'
import { catalogue } from './catalogue.server'
import { explorable } from './exploration.server'
import { bundle } from './journey/bundle.server'
import { corridors } from './journey/corridors'
import { sail, track } from './journey/sail'
import { sites } from './journey/sites'
import { limit, duration } from './journey/waters'
import {
  offshoreRing,
  onward,
  passengers,
  explorers,
} from '../../../../../packages/canon-compiler/src/geography/atlas/voyage'
import {
  distanceKm,
  windowKm,
} from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import {
  locate,
  outerAtlas,
} from '../../../../../packages/canon-compiler/src/geography/atlas/world'
function view(cap: number | null) {
  const a = catalogue(cap, true)
  return explorable(a, bundle(a, cap))
}
const full = view(null),
  routes = corridors(full)
const point = (id: string) => full.pins.find((p) => p.id === id)!.at
describe('Lake Mobius navigation', () => {
  it('distinguishes the passenger chart from the west coast', () => {
    expect(point('sector-passenger-chart')).toEqual(passengers)
    expect(point('sector-landing')).toEqual(explorers)
    expect((explorers[0] - 0.5) * windowKm.width).toBeCloseTo(26800)
    expect((0.5 - passengers[1]) * windowKm.height).toBeCloseTo(5100)
    expect(view(358).pins.map((p) => p.id)).not.toContain('sector-passenger-chart')
  })
  it('separates the maritime boundary and the end of week three', () => {
    for (const p of offshoreRing()) expect(distanceKm([0.5, 0.5], p)).toBeCloseTo(52831, 6)
    const stop = sail(routes[0]!, limit)
    expect(stop.totalKm).toBeCloseTo(54250, -1)
    expect(stop.km).toBeCloseTo(20343, -1)
    expect(stop.knots).toBeCloseTo(21.8, 1)
    expect(stop.at).toEqual(point('he-118'))
    expect(point('sector-sea')).toEqual(stop.at)
  })
  it('keeps ship and interior positions synchronized', () => {
    for (const id of ['he-116', 'he-117']) expect(point(id)).toEqual(point('he-115'))
  })
  it('tracks constant speed along both routes and stops at the west coast', () => {
    for (const route of routes) {
      const finish = sail(route, duration)
      expect(finish.at).toEqual(explorers)
      for (let t = 0; t < duration; t += 12) {
        const now = sail(route, t),
          next = sail(route, t + 1)
        if (now.i === next.i) expect(distanceKm(now.at, next.at)).toBeCloseTo(now.kmh, 6)
      }
    }
  })
  it('skirts the landing island to the south after disembarkation', () => {
    expect(onward.at(-1)).toEqual(point('he-119'))
    for (const p of track(onward).slice(1)) {
      expect(locate(outerAtlas.destination, p)).toBe('outside')
      expect(locate(outerAtlas.lake, p)).toBe('inside')
    }
  })
  it('keeps the five expeditions on land and the city 400 km north', () => {
    for (const [name, p] of Object.entries(sites))
      expect(locate(outerAtlas.lake, p), name).toBe('outside')
    expect(point('he-124')).toEqual(point('sector-brion'))
    expect(point('he-123')).toEqual(point('sector-wood'))
    expect(sites.brion[1]).toBeLessThan(sites.wood[1])
    expect(distanceKm(sites.wood, sites.brion)).toBeCloseTo(400, 7)
  })
})
