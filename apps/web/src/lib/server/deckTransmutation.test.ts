import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import variants from './deckTransmutation.json'
it('preserves both crossings and the order of the wall test and entry into the common room', () => {
  expect(variants).toHaveLength(22)
  expect(variants.map(({ done, pending }) => [done, pending])).toEqual(
    cuts.cases.map(({ done, pending }) => [done, pending]),
  )
  for (const row of variants) {
    expect(row.firstToSecond).toEqual([30, 48])
    expect(row.secondToWall).toEqual([82, 153])
    expect(row.wallToGroup[0]).toBeGreaterThanOrEqual(0)
    expect(row.wallToExpulsion[0]).toBeGreaterThanOrEqual(389)
    expect(row.wallToBriefing[0]).toBeGreaterThanOrEqual(591)
    expect(row.receiverToReversion[0]).toBeGreaterThan(0)
    expect(row.reversionToExit[0]).toBeGreaterThanOrEqual(8641)
    expect(row.reversionToReport[0]).toBeGreaterThan(0)
    expect(row.synthesisToSpray[0]).toBeGreaterThanOrEqual(
      row.pending.includes('417.1') ? 495 : 321,
    )
  }
})
