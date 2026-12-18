import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckDetection.json'

it('keeps the threshold scene separate from identification in 1009 in every feasible chronology', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  expect(cases.filter((c) => c.arrowToDoor[1] === 1274)).toHaveLength(1)
  expect(cases.filter((c) => c.arrowToDoor[1] === 1500)).toHaveLength(21)
  for (const c of cases) {
    expect(c.arrowToDoor[0]).toBe(1200)
    expect(c.doorToDiscovery).toEqual([310, 360])
    expect(c.elapsed['414.2']).toEqual([c.lo - 51000, c.hi - 51000])
    expect(c.elapsed['417.2'][0]).toBeGreaterThanOrEqual(480)
    expect(c.elapsed['407.0'][0]).toBeGreaterThanOrEqual(5040)
  }
})
it('computes coupled bounds for the corridor tests instead of subtracting marginal windows', () => {
  for (const c of cases) {
    expect(c.doorToTest[0]).toBeGreaterThanOrEqual(18)
    expect(c.doorToTest[1]).toBeLessThanOrEqual(66)
    expect(c.testToShots).toEqual([10, 30])
    expect(c.testToLock[0]).toBeGreaterThanOrEqual(102)
    expect(c.testToLock[1]).toBeLessThanOrEqual(202)
  }
})
