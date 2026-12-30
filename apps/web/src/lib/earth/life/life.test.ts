import { it, expect, vi } from 'vitest'
import { get } from 'svelte/store'
import { clock, seconds, release } from './clock'
import { settings } from './settings'
import { cities } from './lights'
import { activity } from './plan'
import { region } from '../nature/region'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { located } from '../urban/cache'
import { localWeather, climate } from '../ground/daylight'
function atlas(cap: number | null = null) {
  const a = catalogue(cap, true)
  return explorable(a, bundle(a, cap))
}
it('keeps preferences local to each edition', () => {
  const a = region(atlas()),
    b = region(atlas(39))
  settings(a).update((s) => ({ ...s, night: true, activity: false }))
  expect(a.night).toBe(true)
  expect(get(settings(a)).activity).toBe(false)
  expect(b.night).toBe(false)
})
it('avoids double ticks across scale transitions and hidden time', () => {
  const r = region(atlas()),
    c = clock(r)
  c.tick(0, false)
  c.tick(100, false)
  expect(seconds(r, 0.2)).toBeCloseTo(0.1)
  c.tick(130, true)
  c.tick(81000, false)
  expect(c.time).toBeCloseTo(0.1)
  c.seek(12)
  expect(c.time).toBe(90)
  c.tick(82000, false)
  c.seek()
  expect(c.time).toBeCloseTo(0.1)
  release(r)
  expect(seconds(r, 0.2)).toBeCloseTo(0.3)
})
it('synchronizes mist and sunlight from globe to street', () => {
  const a = atlas(),
    r = region(a),
    pin = a.pins.find((p) => p.id === 'he-047')!
  const city = located(a, pin)
  r.auto = true
  for (const h of [0, 6, 12, 24]) {
    clock(r).seek(h)
    const w = localWeather(city, { dt: 1, seconds: 0 }, { auto: true, night: false, rain: false })
    expect(w).toEqual(climate(h * 7.5, pin.at, r))
    // Only the equator on the reference meridian has a six-hour sunset year-round.
    const reference = climate(h * 7.5, [0.5, 0.5], { ...r, centre: 0, noon: 0 })
    expect(reference.darkness).toBeCloseTo([0, 24].includes(h) ? 0 : h === 6 ? 0.5 : 1)
  }
})
it('lights visible cities only', () => {
  expect(cities(atlas()).some((p) => p.id === 'he-047')).toBe(true)
  expect(cities(atlas(39)).some((p) => p.id === 'he-047')).toBe(false)
})
it('adds pedestrian detail only up close and honors the activity switch', () => {
  const a = atlas(),
    r = region(a),
    paint = activity(
      located(
        a,
        a.pins.find((p) => p.id === 'he-047')!,
      ),
    )
  const arc = vi.fn(),
    pen = {
      arc,
      save: vi.fn(),
      restore: vi.fn(),
      fill: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
    } as unknown as CanvasRenderingContext2D
  paint(pen, 1)
  const vehicles = arc.mock.calls.length
  expect(vehicles).toBeGreaterThan(0)
  arc.mockClear()
  paint(pen, 2)
  expect(arc.mock.calls.length).toBeGreaterThan(vehicles)
  settings(r).update((s) => ({ ...s, activity: false }))
  arc.mockClear()
  paint(pen, 2)
  expect(arc).not.toHaveBeenCalled()
})
