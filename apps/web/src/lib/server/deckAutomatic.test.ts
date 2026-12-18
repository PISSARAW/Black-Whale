import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import automatic from './deckAutomatic.json'
import { extra } from './scenePositions'
it('tracks the moved body separately from the autonomous scout and the operator', () => {
  const steps = extra['392.0']!
  expect(steps[1]!.parallelAfter).toBe('phase:391.0-2')
  expect(steps[2]!.people).toEqual(['padaille'])
  expect(steps.flatMap((s) => s.people)).not.toContain('misha-hao')
  expect(extra['409.1']![0]!.people).toEqual(['borksen', 'orarge', 'morena-prudo'])
  expect(automatic.prior.first30.hanal[1]).toBe(1800)
  expect(automatic.prior.first40.flashback[1]).toBe(2611)
  expect(automatic.prior.continued.flashback[1]).toBe(2400)
})
it('separates the possible mark, answer, threshold crossing and report in each variant', () => {
  const { cases } = automatic
  expect(cases.map(({ done, pending, lo, hi }) => ({ done, pending, lo, hi }))).toEqual(cuts.cases)
  expect(cases).toHaveLength(22)
  for (const c of cases) {
    expect(c.markAge[0]).toBeGreaterThanOrEqual(13)
    expect(c.markToAnswer[0]).toBeGreaterThanOrEqual(129)
    expect(c.expulsionToReport[0]).toBeGreaterThanOrEqual(13831)
    expect(c.reversionToGame[0]).toBeGreaterThanOrEqual(5740)
    if (c.pending.includes('410.1')) expect(c.reportToLock[1]).toBeLessThan(0)
  }
  expect(cases.filter((c) => c.done.includes('410.1'))).toHaveLength(14)
  expect(cases.filter((c) => c.markToReport[0]! >= 0)).toHaveLength(11)
})
