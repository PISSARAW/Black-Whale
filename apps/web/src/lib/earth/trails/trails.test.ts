import { it, expect } from 'vitest'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { trails } from './index.server'
import { shared, selection, permalink } from './navigation'
function view(cap: number | null, fr = true) {
  const base = catalogue(cap, fr),
    journey = bundle(base, cap)
  const atlas = explorable(base, journey)
  return { atlas, journey, paths: trails({ atlas, journey, cap }) }
}
it('has fourteen individual and seven collective manga journeys', () => {
  const { paths } = view(null)
  expect(paths.filter((p) => !p.work && p.category === 'person')).toHaveLength(14)
  expect(paths.filter((p) => p.category === 'group')).toHaveLength(7)
  expect(new Set(paths.map((p) => p.key)).size).toBe(paths.length)
})
it.each([1, 4, 39, 43, 119, 185, 318, 339, 344, 358, 359, 397, 420, null])(
  'keeps every stop inside edition %s',
  (cap) => {
    const { atlas, journey, paths } = view(cap)
    const ids = new Set(atlas.pins.map((p) => p.id))
    for (const path of paths) {
      expect(path.stops.length).toBeGreaterThan(1)
      for (const stop of path.stops) {
        expect(ids.has(stop.id)).toBe(true)
        expect(stop.ch).toBeLessThanOrEqual(cap ?? Infinity)
        if (stop.event) expect(journey.history?.some((r) => r.id === stop.event)).toBe(true)
      }
    }
  },
)
it('round trips repeated stops and refuses inaccessible routes', () => {
  const { paths } = view(null)
  const actor = paths.findIndex((r) => r.key === 'meruem'),
    route = paths[actor]!
  const step = route.stops.length - 1
  const params = new URLSearchParams(permalink(route, step, 420))
  expect(selection(paths, params)).toEqual({ actor, step })
  expect(selection(view(39).paths, params)).toBeUndefined()
  expect(params.get('chapter')).toBe('420')
  expect(
    shared(paths, route, route.stops[step]!).every(
      (t) => paths[t.actor]!.stops[t.step]!.id === route.stops[step]!.id,
    ),
  ).toBe(true)
})
