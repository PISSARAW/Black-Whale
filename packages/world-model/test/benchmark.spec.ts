import { expect, it } from 'vitest'
import { compareHiddenPosition, emptyBenchmark } from '../src/benchmark.js'
import { buildWorldTimeline } from '../src/temporal.js'
import type { PositionObservation } from '../src/positions.js'
const events = [359, 360, 361].map((chapter) => ({
  chapter,
  id: String(chapter),
  sequence: 1,
  title: String(chapter),
  occurredAt: { basis: 'stated' as const, hours: 21 },
}))
function seen(chapter: number, locationId = 'A'): PositionObservation {
  return {
    kind: 'sighting',
    eventId: String(chapter),
    revealedAtChapter: chapter,
    locationId,
    sourceId: 'scene-' + chapter,
  }
}
function check(observations: PositionObservation[]) {
  const report = emptyBenchmark()
  function trial(revealedThroughChapter: number) {
    return {
      timeline: buildWorldTimeline(events, { targetEventId: '360', revealedThroughChapter }),
      observations,
    }
  }
  compareHiddenPosition(report, trial(360), trial(361))
  return report
}
it('hides duplicate sightings and all shared sources across an interval', () => {
  const rows = [
    seen(360),
    { ...seen(360), sourceId: 'other' },
    { ...seen(359), sourceIds: [' other '] },
  ]
  expect(check(rows)).toMatchObject({
    samples: 1,
    prospective: { unknown: 1 },
    retrospective: { unknown: 1 },
  })
})
it('uses later confirmation only for the retrospective reading', () => {
  const rows = events.map((e) => seen(e.chapter))
  expect(check(rows)).toMatchObject({
    samples: 1,
    prospective: { correct: 1, probable: 0 },
    retrospective: { correct: 1, probable: 1, probableCorrect: 1 },
  })
})
it('counts wrong guesses, including a return trip hidden between two sightings', () => {
  const rows = [seen(359), seen(360, 'B'), seen(361)]
  expect(check(rows)).toMatchObject({
    prospective: { wrong: 1 },
    retrospective: { wrong: 1, probable: 1, probableCorrect: 0 },
  })
})
it('does not score ambiguous, interrupted or weak targets', () => {
  const row = seen(360)
  expect(check([row, seen(360, 'B')]).samples).toBe(0)
  expect(check([row, { ...row, kind: 'break' }]).samples).toBe(0)
  expect(check([{ ...row, kind: 'hint' }]).samples).toBe(0)
})
it('does not score last-known positions as guesses', () => {
  const old = { ...events[0]!, occurredAt: { basis: 'stated' as const, hours: 12 } }
  const trial = {
    timeline: buildWorldTimeline([old, ...events.slice(1)], {
      targetEventId: '360',
      revealedThroughChapter: 361,
    }),
    observations: [seen(359), seen(360)],
  }
  const result = emptyBenchmark()
  compareHiddenPosition(result, trial, trial)
  expect(result.prospective).toMatchObject({ correct: 0, wrong: 0, unknown: 1 })
})
