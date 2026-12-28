import { it, expect } from 'vitest'
import { edition } from '../validation/edition'
import { project, lastObserved } from './chronology'
import { visits, periodLabel } from './visits'
import { selection, permalink } from './navigation'

function route(key: string, cap: number) {
  return edition(cap).journey.trails.find((t) => t.key === key)!
}
it.each(['chrollo', 'troupe'])('keeps %s aboard through the childhood flashback', (key) => {
  const before = route(key, 395)
  expect(project(before, 'memories').stops).toHaveLength(0)
  expect(project(route(key, 396), 'memories').stops.map((s) => s.id)).toEqual(['he-060'])
  const path = route(key, 397)
  expect(project(path, 'story').stops[0]?.kind).toBe('memory')
  expect(project(path, 'physical').stops.at(-1)?.id).toBe('he-115')
  expect(lastObserved(path, path.stops.length - 1)?.id).toBe('he-115')
})
it('keeps the original chapter 44 link on the return with Gon', () => {
  expect(route('killua', 43).stops.some((s) => s.visit)).toBe(false)
  const path = route('killua', 44)
  const first = project(path, 'story').stops[0]!
  expect(first.period?.age).toEqual([6, 8])
  expect(periodLabel(first, true)).toContain('environ 2 ans')
  const link = selection([path], new URLSearchParams('trail=killua&stop=he-044.44.0'))
  expect(path.stops[link!.step]?.visit?.stay).toBe('with-gon')
  expect(visits(path, first)).toHaveLength(2)
})
it.each([
  [47, 1],
  [51, 1],
  [52, 2],
  [63, 2],
  [350, 2],
  [351, 3],
  [420, 3],
] as const)('counts only visible Hisoka stays at chapter %i', (cap, count) => {
  const path = route('hisoka', cap)
  const stays = visits(
    path,
    path.stops.find((s) => s.visit)!,
  )
  expect(stays).toHaveLength(count)
  if (cap >= 63) expect(stays[1]?.map((s) => s.ch)).toEqual([47, 52, 63])
  for (const s of stays.flat()) {
    const step = path.stops.indexOf(s)
    expect(selection([path], new URLSearchParams(permalink(path, step, cap)))?.step).toBe(step)
  }
})
