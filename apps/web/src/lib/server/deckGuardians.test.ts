import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckGuardians.json'
it('separates sightings from portable effects under every feasible exit order', () => {
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  expect(cases).toHaveLength(22)
  for (const c of cases) {
    expect(c.elapsed['gathered'][0]).toBeGreaterThanOrEqual(229)
    expect(c.elapsed['417.5'][1]).toBeLessThan(0)
    expect(c.tubeppaToGathering[0]).toBeGreaterThanOrEqual(168)
    expect(c.tysonToGathering[0]).toBeGreaterThanOrEqual(30)
    expect(c.warningToSearch[0]).toBeGreaterThanOrEqual(264)
    expect(c.warningToSearch[1]).toBeLessThanOrEqual(648)
    expect(c.bodyToArrow[0]).toBeGreaterThanOrEqual(34200)
    expect(c.bodyToArrow[1]).toBeLessThanOrEqual(37800)
  }
})
it('bounds access to the threshold only, from either conditional post', () => {
  for (const pace of ['fast', 'walk'] as const)
    for (const origin of ['suite', 'escort'] as const) {
      const margins = cases.map((c) => c.arrivals[pace][origin])
      expect(margins.filter((v) => v[1]! < 0)).toHaveLength(17)
      expect(margins.flatMap((v, i) => (v[0]! >= 0 ? [i + 1] : []))).toEqual([1, 2])
      expect(margins.flatMap((v, i) => (v[0]! < 0 && v[1]! >= 0 ? [i + 1] : []))).toEqual([3, 4, 9])
    }
})
