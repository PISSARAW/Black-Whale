import { describe, it, expect } from 'vitest'
import { historicalAt } from './historical'
import { isolatedScore } from './credibility'

describe('Historical standalone hypotheses', () => {
  const all = historicalAt(420)
  it('uses the P11 rubric and one observation per reveal', () => {
    expect(isolatedScore('precedent', 'step', 'alternative')).toBe(44)
    expect(all.results.map((r) => [r.score, r.outcome])).toEqual([
      [42, 0],
      [44, 0],
      [52, 1],
      [44, 1],
      [52, 1],
      [42, 1],
      [47, 0],
    ])
    expect(new Set(all.results.map((r) => r.resolved)).size).toBe(all.count)
    expect(new Set(all.results.map((r) => r.source)).size).toBe(all.count)
  })
  it('withholds entire records until disclosure and never rewrites early values', () => {
    expect(historicalAt(386)).toMatchObject({ count: 0, brier: null, adjustedBrier: null })
    for (const row of all.results) {
      expect(row.chapter).toBeLessThan(row.resolved)
      expect(JSON.stringify(historicalAt(row.resolved - 1))).not.toContain(row.source)
      expect(historicalAt(row.resolved).results).toContainEqual(row)
    }
  })
  it('calibrates on strictly earlier resolutions with the same score', () => {
    expect(all.results.map((r) => r.training)).toEqual([0, 0, 0, 1, 1, 1, 0])
    expect(all.results[3].adjusted).toBe(40)
    expect(all.results[4].adjusted).toBeCloseTo(620 / 11)
    expect(all.results[5].adjusted).toBeCloseTo(420 / 11)
    expect(all.trained.count).toBe(3)
    expect(all.brier).toBeCloseTo(
      (42 ** 2 + 44 ** 2 + 2 * 48 ** 2 + 56 ** 2 + 58 ** 2 + 47 ** 2) / 70000,
    )
    expect(all.adjustedBrier).toBeGreaterThan(all.brier!)
    expect(historicalAt(404).trained.count).toBe(1)
  })
})
