import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckControl.json'
it('brackets the change of agency without dating a second transfer', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  for (const c of cases) {
    expect(c.discoveryVsEstimate[0]).toBeLessThan(0)
    expect(c.discoveryVsEstimate[1]).toBeGreaterThan(0)
    expect(c.arrowToDiscovery[0]).toBeGreaterThanOrEqual(1510)
    expect(c.arrowToDiscovery[1]).toBeLessThanOrEqual(1860)
    expect(c.discoveryToHolding[0]).toBeGreaterThanOrEqual(60)
    expect(c.discoveryToHolding[1]).toBeLessThanOrEqual(733)
    expect(c.elapsed['417.3'][0]).toBeGreaterThanOrEqual(32)
  }
})
it('separates the game response from the independent report on 3101', () => {
  expect(cases.filter((c) => c.elapsed['410.0'][1]! < 0)).toHaveLength(10)
  expect(cases.filter((c) => c.answerToReport[1]! < 0)).toHaveLength(6)
  expect(cases.filter((c) => c.answerToReport[0]! >= 0)).toHaveLength(5)
  for (const c of cases) {
    expect(c.elapsed['409.0'][0]).toBeGreaterThanOrEqual(13)
    expect(c.kissToAnswer[0]).toBeGreaterThanOrEqual(259)
    expect(c.kissToAnswer[1]).toBeLessThanOrEqual(511)
  }
})
