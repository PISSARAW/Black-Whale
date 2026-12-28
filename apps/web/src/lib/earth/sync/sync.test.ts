import { it, expect } from 'vitest'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { frame } from './frame'
import { sequence, step } from './order'
import { relation, windowOf, peers } from './windows'
import { region } from '../nature/region'
import { clock } from '../life/clock'
import { localWeather } from '../ground/daylight'
import { located } from '../urban/cache'
const point = { hours: 5, until: 5, basis: 'stated' as const }
function edition(cap: number | null) {
  const a = catalogue(cap, true),
    journey = bundle(a, cap)
  return { atlas: explorable(a, journey), rows: journey.history ?? [], log: journey.log }
}
it('keeps bounded, exact and unbounded claims separate', () => {
  expect(relation(point, point)).toBe('same')
  expect(relation(point, { ...point, basis: 'bracketed' })).toBe('possible')
  expect(relation(point, { hours: 4, until: 5 })).toBe('possible')
  expect(relation(point, { hours: 4, until: null })).toBe('open')
  expect(relation(point, { hours: 6, until: null })).toBeUndefined()
  expect(relation(point, {})).toBeUndefined()
})
it.each([{ hours: NaN }, { hours: -1 }, { hours: 9, until: 3 }, { hours: 1, until: Infinity }])(
  'rejects invalid windows %o',
  (r) => expect(windowOf(r)).toBeUndefined(),
)
it('orders by lower bound without treating unlocated scenes as timed', () => {
  const { rows } = edition(null),
    order = sequence(rows, true)
  expect(order.length).toBeGreaterThan(10)
  expect(order.length).toBeLessThan(rows.length)
  expect(step(order, order[0]!, -1)).toBeUndefined()
  expect(step(order, order.at(-1)!, 1)).toBeUndefined()
  for (let n = 1; n < order.length; n++)
    expect(rows[order[n]!]!.hours!).toBeGreaterThanOrEqual(rows[order[n - 1]!]!.hours!)
})
it.each([39, 344, 358, 359, 379, 397, 420])(
  'limits playback and peer jumps to the reader edition at %i',
  (cap) => {
    const { rows, atlas, log } = edition(cap)
    expect(rows.every((r) => r.chapter <= cap)).toBe(true)
    expect(sequence(rows, true)).toHaveLength(log.length)
    for (const i of sequence(rows, true)) {
      const row = rows[i]!,
        scene = frame(atlas, row)
      expect(peers(rows, i).every((p) => p.row.chapter <= cap && p.i !== i)).toBe(true)
      expect(row.basis).toBe(log.find((l) => l.id === row.id)?.basis)
      if (cap < 359) expect(scene.overlay?.route).toBeUndefined()
    }
  },
)
it('moves the vessel between dated scenes and does not invent a lifeboat position', () => {
  const { atlas, rows } = edition(null)
  const atSea = rows.filter((r) => r.site === 'black-whale-1' && r.hours != null)
  const first = frame(atlas, atSea[0]!),
    last = frame(atlas, atSea.at(-1)!)
  expect(first.overlay?.route).toBeDefined()
  expect(first.target).not.toEqual(last.target)
  expect(frame(atlas, { ...atSea[0]!, site: 'lifeboat' }).target).toBeUndefined()
})
it('restores manual light when the synchronized clock is released', () => {
  const { atlas } = edition(null),
    r = region(atlas),
    c = clock(r),
    city = located(atlas, atlas.pins[0]!)
  const read = () =>
    localWeather(city, { dt: 0, seconds: 0 }, { auto: false, rain: false, night: false })
  c.seek(12)
  expect(read().night).toBe(true)
  c.seek()
  expect(read().night).toBe(false)
})
