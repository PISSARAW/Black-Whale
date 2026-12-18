import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import shots from './deckEmissions.json'
it('compares shots, witnesses and reports within the same 22 scenarios', () => {
  expect(shots).toHaveLength(22)
  expect(shots.map(({ done, pending }) => [done, pending])).toEqual(
    cuts.cases.map(({ done, pending }) => [done, pending]),
  )
  for (const row of shots) {
    const lateReportOnly = row.pending.length === 1 && row.pending[0] === '417.4'
    expect(row.arrowToPost).toEqual([600, lateReportOnly ? 674 : 900])
    expect(row.arrowToDoor).toEqual([1200, lateReportOnly ? 1274 : 1500])
    expect(row.arrowToDiscovery).toEqual([1510, lateReportOnly ? 1634 : 1860])
    expect(row.rangeToShots).toEqual([10, 30])
    expect(row.shotsToLock).toEqual([104, row.pending.includes('417.1') ? 165 : 217])
    expect(row.shotsToReport[1]).toBeGreaterThan(0)
    expect(row.shotsToSpray[1]).toBeGreaterThan(0)
  }
  expect(shots.filter((c) => c.shotsToReport[0]! >= 0)).toHaveLength(19)
  expect(shots.filter((c) => c.shotsToSpray[0]! >= 0)).toHaveLength(8)
})
