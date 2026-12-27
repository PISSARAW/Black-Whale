import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import escapes from './deckEscapes.json'

it('separates arrival at tier 2 by proclamation from a later approach to the bulkhead', () => {
  expect(escapes).toHaveLength(22)
  expect(escapes.map((c) => c.done)).toEqual(cuts.cases.map((c) => c.done))
  for (const c of escapes) {
    expect(c.windows['413.5']).toEqual([196, 232])
    for (const bridge of ['a', 'b', 'c'] as const) {
      const via = c.legs[`via-${bridge}` as const]
      expect(c.legs[bridge].walk.alarmMargin[0]).toBeGreaterThan(0)
      expect(via.fast.alarmMargin[1]).toBeLessThan(0)
      expect(via.fast.gateMargin[0]).toBeGreaterThan(0)
      expect(via.walk.gateMargin[0]).toBeLessThan(0)
      expect(via.walk.gateMargin[1]).toBeGreaterThan(0)
    }
  }
})
it('dates the reports independently of the unobserved departures', () => {
  expect(escapes.filter((c) => c.bathroomReportToExit[0]! >= 0)).toHaveLength(14)
  expect(escapes.filter((c) => c.bathroomReportToExit[1]! < 0)).toHaveLength(8)
  expect(escapes.filter((c) => c.confinementToExit[0]! >= 0)).toHaveLength(2)
  expect(Math.min(...escapes.map((c) => c.searchReportToExit[0]!))).toBe(181)
})
