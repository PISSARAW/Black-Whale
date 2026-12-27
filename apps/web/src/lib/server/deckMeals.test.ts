import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import custody from './deckCustody.json'
import cases from './deckMeals.json'

it('compares routine hours with events without scheduling a return to the table', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  for (const c of cases) {
    expect(c.untilRoutineEnd).toEqual([15 * 3600 - c.hi, 15 * 3600 - c.lo])
    expect(c.sinceCoinHour).toEqual([c.lo - 13 * 3600, c.hi - 13 * 3600])
    expect(c.untilRoutineEnd[0]).toBeGreaterThanOrEqual(800)
    expect(c.massageToAssault).toEqual([24, 42])
    expect(c.elapsed['416.0'][0]).toBeGreaterThanOrEqual(516)
  }
})
it('keeps the dining room transfer distinct from the spray and the later report', () => {
  expect(cases.map((c) => c.diningExitLead)).toEqual(custody.map((c) => c.diningExitLead))
  expect(Math.min(...cases.map((c) => c.diningExitLead))).toBe(14)
  expect(Math.min(...cases.map((c) => c.detentionToAerosol[0]!))).toBe(94)
  expect(cases.filter((c) => c.pending.includes('417.1'))).toHaveLength(8)
  expect(cases.filter((c) => c.pending.includes('417.4'))).toHaveLength(17)
})
