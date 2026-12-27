import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckRegisters.json'

it('separates checks, credentials and later reports in every compatible chronology', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  for (const c of cases) {
    expect(c.permissionToId).toEqual([592, 1244])
    expect(c.idToGate[0]).toBeGreaterThanOrEqual(12728)
    expect(c.casinoToGate[0]).toBeGreaterThanOrEqual(15319)
    expect(c.rosterToGate[0]).toBeGreaterThanOrEqual(275)
    expect(c.musterToGate[0]).toBeGreaterThanOrEqual(128)
    expect(c.elapsed['418.2'][0]).toBeGreaterThanOrEqual(328)
    expect(c.elapsed['410.2'][1]).toBeLessThan(0)
  }
  expect(cases.filter((c) => c.reportToGate[1]! < 0)).toHaveLength(17)
  expect(cases.filter((c) => c.reportToGate[0]! < 0 && c.reportToGate[1]! >= 0)).toHaveLength(5)
  expect(cases.filter((c) => c.elapsed['417.4'][0]! >= 0)).toHaveLength(5)
})
