import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import variants from './deckDoubles.json'
it('constrains the trap, decoys and apparent execution within each compatible chronology', () => {
  expect(variants).toHaveLength(22)
  expect(variants.map(({ done, pending }) => [done, pending])).toEqual(
    cuts.cases.map(({ done, pending }) => [done, pending]),
  )
  expect(variants.filter((c) => c.pending.includes('410.1'))).toHaveLength(8)
  for (const c of variants) {
    for (const [lo, hi] of [
      c.testToEntry,
      c.entryToExpulsion,
      c.expulsionToSignal,
      c.expulsionToReport,
      c.casinoToReturn,
      c.apparentDeathToWake,
      c.wakeToDeparture,
      c.firstShotsToTest,
      c.testToCasino,
      c.encounterToDeck,
    ]) {
      expect(lo).toBeGreaterThan(0)
      expect(hi).toBeGreaterThanOrEqual(lo!)
    }
    expect(c.elapsed['410.1'][0]! >= 0).toBe(c.done.includes('410.1'))
  }
})
