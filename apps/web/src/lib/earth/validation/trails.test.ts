import { it, expect } from 'vitest'
import { edition, limits } from './edition'
import { selection, permalink } from '../trails/navigation'
import { pickPlace } from '../bridge/selection'
it.each(limits)('resolves every shared trail stop in both languages at %s', (cap) => {
  const fr = edition(cap),
    en = edition(cap, false)
  const paths = en.journey.trails
  for (const route of fr.journey.trails) {
    for (const [i, s] of route.stops.entries()) {
      const params = new URLSearchParams(permalink(route, i, cap))
      const target = selection(paths, params)
      if (!target) throw Error('Missing stop ' + params)
      const other = paths[target.actor]!.stops[target.step]!
      expect([other.id, other.ch, target.step]).toEqual([s.id, s.ch, i])
      expect(s.ch).toBeLessThanOrEqual(cap ?? 420)
      expect(pickPlace(s.id, en.atlas, en.journey).pin?.id).toBe(s.id)
    }
  }
})
