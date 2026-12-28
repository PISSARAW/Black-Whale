import { it, expect } from 'vitest'
import { edition } from '../../validation/edition'
import { visits } from '../visits'
import { project } from '../chronology'
import { selection, permalink } from '../navigation'
function path(key: string, cap = 185) {
  return edition(cap).journey.trails.find((r) => r.key === key)!
}
const ids = (key: string, cap = 185) => path(key, cap).stops.map((s) => Number(s.id.slice(3)))
it.each(['gon', 'killua'])('keeps %s on the right side of the auction boundary', (key) => {
  const sites = ids(key)
  expect(sites.slice(sites.indexOf(45) + 1, sites.indexOf(67))).toEqual([
    14, 16, 47, 51, 148, 59, 56, 48, 151, 152,
  ])
  expect(ids(key, 63)).not.toContain(14)
  expect(ids(key, 64)).toContain(14)
  expect(ids(key, 125)).not.toContain(152)
  expect(ids(key, 126)).toContain(152)
})
it('retains the exam detour before the full island map opens', () => {
  expect(ids('killua', 147)).not.toContain(32)
  expect(ids('killua', 148).slice(-3)).toEqual([19, 32, 33])
  for (const key of ['gon', 'biscuit']) expect(ids(key)).not.toContain(32)
  expect(ids('killua').slice(-10)).toEqual([32, 33, 67, 76, 74, 76, 80, 80, 81, 79])
})
it.each(['gon', 'killua', 'biscuit', 'arc-greed'])(
  'distinguishes both coastal visits for %s',
  (key) => {
    const route = path(key)
    const first = route.stops.find((s) => s.id === 'he-076')!
    expect(visits(route, first).map((group) => group[0]?.sourceChapter)).toEqual([155, 163])
    expect(route.stops.filter((s) => s.id === 'he-074')).toHaveLength(1)
  },
)
it('does not position the entire Troupe at the arena', () => {
  expect(ids('troupe')).toContain(44)
  expect(project(path('troupe'), 'physical').stops.some((s) => s.id === 'he-044')).toBe(false)
})
it('links the two trips to Limeiro independently', () => {
  const route = path('killua')
  const stops = route.stops.filter((s) => s.id === 'he-080')
  expect(stops).toHaveLength(2)
  for (const s of stops) {
    const step = route.stops.indexOf(s)
    expect(selection([route], new URLSearchParams(permalink(route, step, 185)))).toEqual({
      actor: 0,
      step,
    })
  }
})
it('keeps chapter references within the reader edition in both languages', () => {
  for (const cap of [5, 12, 39, 43, 64, 67, 71, 87, 119, 126, 134, 146, 148, 159, 184, 185]) {
    const fr = edition(cap).journey.trails
    const en = edition(cap, false).journey.trails
    for (const route of fr) {
      const other = en.find((t) => t.key === route.key)!
      for (const [i, s] of route.stops.entries()) {
        if (!s.sourceChapter) continue
        expect(s.sourceChapter).toBeLessThanOrEqual(s.ch)
        expect(s.ch).toBeLessThanOrEqual(cap)
        expect(other.stops[i]?.sourceChapter).toBe(s.sourceChapter)
      }
    }
  }
})
