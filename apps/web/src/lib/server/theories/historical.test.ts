import { describe, it, expect } from 'vitest'
import { historicalAt } from './historical'
import { isolatedScore } from './credibility'

describe('Historical standalone hypotheses', () => {
  const all = historicalAt(420)
  const rows = [...all.results, ...all.pacing.results]
  it('retains the original seven cases as a reproducible subset', () => {
    expect(all.original.count).toBe(7)
    expect(all.original.brier).toBeCloseTo(0.2431, 8)
    expect(all.original.adjustedBrier).toBeCloseTo(0.2505517119, 8)
  })
  it('keeps content and pacing separate and links distinct bilingual claims', () => {
    expect(all.count).toBe(50)
    expect(all.results.filter((row) => row.outcome)).toHaveLength(24)
    expect(all.pacing.count).toBe(10)
    expect(new Set(rows.map((r) => r.source.split('/')[0])).size).toBe(33)
    for (const lang of ['fr', 'en'] as const) {
      expect(new Set(rows.map((r) => r.claim[lang])).size).toBe(rows.length)
      for (const row of rows) {
        expect(row.rationale[lang]).toBeTruthy()
        expect(row.verdict[lang]).toBeTruthy()
      }
    }
    for (const row of rows) {
      expect(row.source).toMatch(/^[a-z0-9]+(?:\/comment\/[a-z0-9]+)?$/)
      expect(row.date).toMatch(/^20\d\d-\d\d(-\d\d)?$/)
      expect(row.score).toBe(isolatedScore(...row.profile))
      expect(row.chapter).toBeLessThan(row.resolved)
    }
  })
  it('withholds entire claims until disclosure and never rewrites early values', () => {
    expect(historicalAt(353)).toMatchObject({ count: 0, brier: null, adjustedBrier: null })
    for (const row of rows) {
      const before = historicalAt(row.resolved - 1)
      const at = historicalAt(row.resolved)
      expect(
        [...before.results, ...before.pacing.results].some((r) => r.claim.en === row.claim.en),
      ).toBe(false)
      expect([...at.results, ...at.pacing.results]).toContainEqual(row)
    }
    expect(historicalAt(390).later.count).toBe(0)
  })
  it('uses only earlier outcomes at that score, once per chapter within each cohort', () => {
    for (const group of [all.results, all.pacing.results]) {
      for (const row of group) {
        const chapters = new Map<number, number>()
        for (const prior of group) {
          if (
            prior.resolved >= row.chapter ||
            prior.score !== row.score ||
            chapters.has(prior.resolved)
          )
            continue
          chapters.set(prior.resolved, prior.outcome)
        }
        expect(row.training).toBe(chapters.size)
        const hits = [...chapters.values()].reduce((a, b) => a + b, 0)
        expect(row.adjusted).toBeCloseTo((row.score * 10 + 100 * hits) / (10 + chapters.size), 10)
      }
    }
    expect(all.trained.count).toBe(38)
    expect(all.brier).toBeCloseTo(0.22359, 8)
    expect(all.adjustedBrier).toBeCloseTo(0.207072933, 8)
  })
  it('replays the reduced sample separately and freezes training for the later period', () => {
    expect(all.balanced.count).toBe(new Set(all.results.map((r) => r.resolved)).size)
    expect(all.balanced.count).toBe(26)
    expect(all.balanced.adjustedBrier).toBeCloseTo(0.226097883, 8)
    expect(all.later.count).toBe(18)
    expect(all.later.adjustedBrier).toBeCloseTo(0.233028001, 8)
  })
})
