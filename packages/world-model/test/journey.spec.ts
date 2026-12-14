import { expect, it } from 'vitest'
import { buildWorldTimeline, inspectJourney, travelWindows } from '../src/index.js'

const edges = [
  { from: 'a', to: 'b', sourceId: 'one', minSeconds: 20, maxSeconds: 30 },
  { from: 'b', to: 'c', sourceId: 'two', minSeconds: 20, maxSeconds: 30 },
]
const pair = { from: 'a', to: 'c' }
it('distinguishes a timed journey, a possible one and an undocumented route', () => {
  expect(inspectJourney(edges, pair, { leastSeconds: 60, mostSeconds: 90 })).toMatchObject({
    status: 'FEASIBLE',
    required: ['b'],
  })
  expect(inspectJourney(edges, pair, { leastSeconds: 30, mostSeconds: 80 })).toMatchObject({
    status: 'UNKNOWN',
    path: ['a', 'b', 'c'],
  })
  expect(inspectJourney(edges, pair, { leastSeconds: 0, mostSeconds: 39 })).toMatchObject({
    status: 'UNKNOWN',
    path: [],
  })
  expect(inspectJourney([], pair)).toMatchObject({ status: 'UNKNOWN', required: [] })
})

it('only uses clock bounds available to this reader', () => {
  const events = [360, 361, 362].map((chapter, i) => ({
    id: String(chapter),
    title: String(chapter),
    chapter,
    sequence: 1,
    occurredAt: i === 1 ? undefined : { basis: 'stated' as const, hours: i },
  }))
  const windowAt = (revealedThroughChapter: number) =>
    travelWindows(buildWorldTimeline(events, { targetEventId: '361', revealedThroughChapter }))
  expect(windowAt(361).get('360')).toEqual({ leastSeconds: 0, mostSeconds: null })
  expect(windowAt(362).get('360')).toEqual({ leastSeconds: 0, mostSeconds: 7200 })
  expect(windowAt(362).has('362')).toBe(false)
})
