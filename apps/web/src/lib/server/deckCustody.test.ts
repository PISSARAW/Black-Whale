import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckCustody.json'

it('bounds departure from the dining room independently of release from custody', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => c.done)).toEqual(cuts.cases.map((c) => c.done))
  expect(Math.min(...cases.map((c) => c.diningExitLead))).toBe(14)
  for (const c of cases) {
    expect(c.transfer.walk.coventoba[0]).toBeGreaterThanOrEqual(3)
    expect(c.transfer.walk.balsamilco[0]).toBeGreaterThanOrEqual(32)
    expect(c.elapsed['410.2'][1]).toBeLessThanOrEqual(-500)
  }
})
it('distinguishes direct transfer from waiting in room 1001 and the hypothetical VVIP departure', () => {
  for (const pace of ['walk', 'fast'] as const) {
    const legs = cases.map((c) => c.transfer[pace])
    expect(Math.min(...legs.map((t) => t.direct[0]!))).toBe(pace === 'walk' ? 71 : 199)
    expect(legs.filter((t) => t.grouped[1]! >= 0)).toHaveLength(14)
    expect(legs.filter((t) => t.grouped[0]! >= 0)).toHaveLength(2)
    expect(legs.filter((t) => t.bosses[1]! >= 0)).toHaveLength(pace === 'walk' ? 2 : 3)
  }
})
