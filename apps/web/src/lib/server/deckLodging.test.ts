import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckLodging.json'

it('bounds the time available to reach the VVIP corridor without asserting arrival', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  for (const c of cases) {
    const [lo, hi] = c.elapsed['415.8'] as [number, number]
    for (const [speed, seconds] of [
      ['fast', 93],
      ['walk', 186],
    ] as const)
      expect(c.seiko[speed]).toBe(
        hi < 0 ? 'pending' : hi < seconds ? 'short' : lo >= seconds ? 'enough' : 'open',
      )
    expect(c.assaultToInspection[0]).toBeGreaterThanOrEqual(188)
    expect(c.assaultToInspection[1]).toBeLessThanOrEqual(630)
  }
  expect(cases.filter((c) => c.seiko.walk === 'pending')).toHaveLength(10)
  expect(cases.filter((c) => c.seiko.walk === 'open')).toHaveLength(10)
  expect(cases.filter((c) => c.seiko.walk === 'enough')).toHaveLength(2)
  expect(cases.filter((c) => c.pending.includes('415.10'))).toHaveLength(20)
})
