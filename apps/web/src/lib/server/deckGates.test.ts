import { expect, it } from 'vitest'
import { gateMargins, type GateTest } from './deckGates'
import gates from './deckGates.json'
import cuts from './deckCuts.json'

it('preserves every cut and keeps sighting deadlines separate', () => {
  expect(gates.cases.map((c) => c.done)).toEqual(cuts.cases.map((c) => c.done))
  expect(gates.tests['palier-a'].end).toBe('419.3')
  for (const k of ['palier-b', 'palier-c'] as const) expect(gates.tests[k].end).toBe('420.3')
  for (const k of ['palier-a', 'palier-b', 'palier-c'] as const)
    expect(gateMargins(k).filter((c) => c.max >= 0)).toHaveLength(14)
})
it('tests the central closure separately from access to tier 2', () => {
  const best = (k: GateTest, options: Parameters<typeof gateMargins>[1]) =>
    Math.max(...gateMargins(k, options).map((c) => c.max))
  expect(best('cloison-b', {})).toBe(6)
  expect(best('cloison-c', {})).toBe(60)
  expect(best('cloison-a', { approach: 'direct' })).toBe(-92)
  expect(best('cloison-b', { approach: 'direct' })).toBe(-57)
  expect(best('cloison-c', { approach: 'direct' })).toBe(-3)
  expect(best('cloison-c', { approach: 'direct', speechWhileWalking: true })).toBe(22)
  expect(
    best('cloison-c', { approach: 'direct', speechWhileWalking: true, checkSeconds: 23 }),
  ).toBe(-1)
  expect(() => gateMargins('palier-c', { checkSeconds: -1 })).toThrow()
})
it('projects fixed exit seconds without pooling incompatible cut bounds', () => {
  for (const t of [51840, 51903, 52082, 52500, 52515, 53200]) {
    const margins = gateMargins('palier-b', { exitSecond: t })
    expect(margins).toHaveLength(cuts.cases.filter((c) => c.lo <= t && t <= c.hi).length)
    for (const m of margins) {
      expect(m.min).toBeLessThanOrEqual(m.max)
      const cut = cuts.cases[m.combination - 1]!
      if (cut.pending.includes('417.1')) expect(m.max).toBeLessThan(-110)
    }
  }
  expect(gateMargins('palier-a', { approach: 'direct', exitSecond: 51902 })).toEqual([])
})
