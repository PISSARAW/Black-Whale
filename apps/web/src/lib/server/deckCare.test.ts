import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckCare.json'

it('retains the 22 joint clocks and bounds the transfer without assigning a recovery time', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => c.done)).toEqual(cuts.cases.map((c) => c.done))
  for (const c of cases) {
    expect(c.available[0]).toBe(60)
    expect(c.afterTransfer.walk).toEqual(c.available.map((t) => t - 28))
    expect(c.afterTransfer.fast).toEqual(c.available.map((t) => t - 14))
    expect(c.elapsed['417.3'][0]).toBeGreaterThanOrEqual(32)
    expect(c.elapsed['417.5'][1]).toBeLessThanOrEqual(-200)
    expect(c.elapsed['410.2'][1]).toBeLessThanOrEqual(-500)
  }
  expect(Math.max(...cases.map((c) => c.available[1]!))).toBe(733)
})
it('distinguishes exposures, reported care and the fight in the hideout', () => {
  expect(cases.filter((c) => c.elapsed['417.1'][0]! >= 0)).toHaveLength(14)
  expect(cases.filter((c) => c.elapsed['415.8'][0]! >= 0)).toHaveLength(12)
  expect(Math.min(...cases.map((c) => c.camillaExposureAge[0]!))).toBe(398)
  expect(Math.min(...cases.map((c) => c.fightAge[0]!))).toBe(14085)
  expect(Math.max(...cases.map((c) => c.fightAge[1]!))).toBe(18482)
})
