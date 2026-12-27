import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckSleep.json'

it('separates the attack on sleepers from the warning to Luzurus and the search', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  for (const c of cases) {
    expect(c.attackToWarning).toEqual([11, 47])
    expect(c.warningToLaw).toEqual([253, 289])
    expect(c.warningToReport[0]).toBeGreaterThanOrEqual(264)
    expect(c.warningToReport[1]).toBeLessThanOrEqual(648)
    expect(c.elapsed['415.7'][0]).toBeGreaterThanOrEqual(181)
    expect(c.elapsed['411.2'][0]).toBeGreaterThanOrEqual(23040)
  }
})
it('does not equate ten hours of expected control with a timed awakening', () => {
  for (const c of cases) {
    expect(c.deathToDiscovery[0]).toBeLessThan(36000)
    expect(c.deathToDiscovery[1]).toBeGreaterThan(36000)
    expect(c.tenHourMargin[0]).toBeGreaterThanOrEqual(240)
    expect(c.discoveryToDining[0]).toBeGreaterThanOrEqual(60)
    expect(c.discoveryToDining[1]).toBeLessThanOrEqual(733)
    expect(c.elapsed['417.3'][0]).toBeGreaterThanOrEqual(32)
  }
})
