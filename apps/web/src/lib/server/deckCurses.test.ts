import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckCurses.json'

it('separates the mark, the assault, the sacrifice and the shot in 1004', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  for (const c of cases) {
    expect(c.disclosureToSacrifice[0]).toBeGreaterThanOrEqual(1366)
    expect(c.entryToSacrifice[0]).toBeGreaterThanOrEqual(28)
    expect(c.entryToSacrifice[1]).toBeLessThanOrEqual(72)
    expect(c.sacrificeToShot[0]).toBeGreaterThanOrEqual(90)
    expect(c.sacrificeToShot[1]).toBeLessThanOrEqual(258)
    expect(c.elapsed['416.1'][0]).toBeGreaterThanOrEqual(488)
    expect(c.halfDay[0]).toBeGreaterThanOrEqual(41414)
    expect(c.elapsed['417.5'][1]).toBeLessThan(0)
  }
})
it('never treats the start of class as a completed curse or proof of relief', () => {
  for (const c of cases) {
    expect(c.requestToClass[0]).toBeGreaterThanOrEqual(124)
    expect(c.requestToRaid[0]).toBeGreaterThanOrEqual(19048)
    expect(c.objectScenario).toEqual([5 * 86400 + 32400 - c.hi, 5 * 86400 + 32400 - c.lo])
    expect(c.separateRooms).toEqual(c.objectScenario.map((t) => t + 2 * 86400))
  }
})
