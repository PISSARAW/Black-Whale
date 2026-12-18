import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckRemains.json'

it('orders the patrol report, procession and burial within each compatible clock', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => c.done)).toEqual(cuts.cases.map((c) => c.done))
  expect(cases.filter((c) => c.deathToBurial[1] === 37574)).toHaveLength(1)
  for (const c of cases) {
    // When confinement has begun but the private-bridge report is pending,
    // the joint clock shortens the upper bound by 226 seconds.
    const short = c.done.includes('415.10') && c.pending.includes('417.4')
    expect(c.deathToBurial).toEqual([33900, short ? 37574 : 37800])
    expect(c.alertToProcession[0]).toBeGreaterThanOrEqual(248)
    expect(c.processionToBurial[0]).toBeGreaterThanOrEqual(2701)
    expect(c.elapsed['413.0']).toEqual([c.lo - 49500, c.hi - 49500])
  }
})
it('keeps the planned closed-coffin transfer on day 13 and the casino discovery on day 12', () => {
  expect(Math.min(...cases.map((c) => c.untilCoffin[0]!))).toBe(54800)
  expect(Math.max(...cases.map((c) => c.untilCoffin[1]!))).toBe(56160)
  expect(Math.min(...cases.map((c) => c.elapsed['420.0'][0]!))).toBe(20)
  expect(Math.max(...cases.map((c) => c.elapsed['420.0'][1]!))).toBe(485)
})
