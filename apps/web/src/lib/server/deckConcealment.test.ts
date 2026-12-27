import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckConcealment.json'

it('separates arrival, use of Gyo and the subsequent report in all feasible cuts', () => {
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  expect(cases).toHaveLength(22)
  for (const c of cases) {
    expect(c.meeting[0]).toBe(c.elapsed['417.4'][0]! + 118)
    expect(c.gyo[1]).toBe(c.elapsed['417.1'][1]! - 25)
    expect(c.meeting[0]).toBeLessThanOrEqual(c.meeting[1]!)
    expect(c.announcementToShot[0]).toBeGreaterThanOrEqual(142)
    expect(c.shotToExitRoom[0]).toBeGreaterThanOrEqual(213)
  }
  expect(cases.filter((c) => c.meeting[0]! >= 0)).toHaveLength(6)
  expect(cases.filter((c) => c.gyo[0]! >= 0)).toHaveLength(5)
  expect(cases.filter((c) => c.gyo[1]! < 0)).toHaveLength(8)
  expect(cases[1]?.meeting[0]).toBe(103)
  expect(cases[1]?.gyo[0]).toBe(-15)
})
it('keeps route rejections conditional on pace and gate', () => {
  for (const gate of ['b', 'c'] as const) {
    expect(cases.filter((c) => !c.routesToMeeting[`${gate}-fast`])).toHaveLength(4)
    expect(cases.filter((c) => !c.routesToMeeting[`${gate}-walk`])).toHaveLength(6)
  }
})
