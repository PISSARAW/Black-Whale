import { describe, it, expect } from 'vitest'
import { russianPoints, scoreHistory, evidenceCounts } from './scoreHistory'
const point = (chapter: number, score: number | null, version = 1) => ({
  chapter,
  score,
  version,
  delta: null,
})
describe('Score history', () => {
  it('retains zero, clips future changes and leaves unscored gaps', () => {
    const points = scoreHistory(
      [point(412, 100), point(405, 0), point(400, null), point(380, 60)],
      410,
    )
    expect(points.map((p) => p.y)).toEqual([45, null, 105])
    expect(points[0].joinY).toBeNull()
    expect(points.at(-1)?.end).toBe(312)
  })
  it('only connects scores for the same version', () => {
    const points = scoreHistory([point(370, 50), point(375, 60), point(377, 40, 2)], 377)
    expect(points.map((p) => p.joinY)).toEqual([45, null, null])
    expect(scoreHistory([point(370, 0)], 370)[0].x).toBe(8)
  })
  it('counts distinct scenes per direction across claims', () => {
    const item = { effect: 'support', eventId: 'scene' }
    expect(
      evidenceCounts([
        { evidence: [item] },
        { evidence: [item, { ...item, effect: 'objection' }] },
      ]),
    ).toEqual({ support: 1, objection: 1, context: 0 })
  })
})

it('inflects Russian point changes including negative values and teens', () => {
  expect([-21, 2, 5, 11, 12, 24].map(russianPoints)).toEqual([
    'балл',
    'балла',
    'баллов',
    'баллов',
    'баллов',
    'балла',
  ])
})
