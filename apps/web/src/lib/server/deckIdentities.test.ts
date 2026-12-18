import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckIdentities.json'

it('separates the casino encounters without assuming the transformation lasted', () => {
  expect(cases.map((c) => c.done)).toEqual(cuts.cases.map((c) => c.done))
  expect(cases).toHaveLength(22)
  expect(Math.min(...cases.map((c) => c.casinoGap[0]!))).toBe(15357)
  expect(Math.max(...cases.map((c) => c.casinoGap[1]!))).toBe(19309)
  expect(cases.filter((c) => c.elapsed['415.10'][0]! >= 0)).toHaveLength(2)
})
it('keeps the identity check and the dining room before the possible reunion', () => {
  for (const c of cases) {
    expect(c.elapsed['417.2'][0]).toBeGreaterThanOrEqual(480)
    expect(c.elapsed['417.3'][0]).toBeGreaterThanOrEqual(32)
    expect(c.afterSpeech).toEqual(c.elapsed['417.1'].map((n) => n - 25))
  }
  expect(cases.filter((c) => c.afterSpeech[0]! >= 0)).toHaveLength(6)
  expect(cases.filter((c) => c.afterSpeech[1]! < 0)).toHaveLength(8)
  expect(cases.filter((c) => c.afterSpeech[0]! < 0 && c.afterSpeech[1]! >= 0)).toHaveLength(8)
})
