import { expect, it } from 'vitest'
import { project, lastObserved } from './chronology'
import type { Trail } from './types'
import { permalink, selection } from './navigation'

const route: Trail = {
  key: 'test',
  category: 'person',
  name: 'Test',
  stops: [
    { id: 'ship', label: 'Ship', ch: 366, kind: 'stop' },
    { id: 'city', label: 'City', ch: 397, kind: 'memory', period: { beforeJourney: true } },
    { id: 'capital', label: 'Capital', ch: 398, kind: 'context' },
    { id: 'gate', label: 'Gate', ch: 399, kind: 'planned' },
  ],
}
it('separates camera subjects from physical observations', () => {
  expect(project(route, 'physical').stops).toEqual([route.stops[0]])
  expect(lastObserved(route, 3)).toBe(route.stops[0])
  expect(lastObserved(project(route, 'memories'), 0)).toBeUndefined()
})
it('keeps canonical links and narrative order after a chronological replay', () => {
  const past = project(route, 'story').stops[0]!
  expect(past.id).toBe('city')
  expect(project(route, 'reading').stops[0]?.id).toBe('ship')
  const url = permalink(route, route.stops.indexOf(past), 397)
  expect(selection([route], new URLSearchParams(url))).toEqual({ actor: 0, step: 1 })
})
