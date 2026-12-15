import { describe, it, expect } from 'vitest'
import { curriculum } from './course.server'
import {
  affinity,
  initial,
  position,
  point,
  vote,
  activeSteps,
  presets,
  budget,
  references,
} from './model'
import { extract } from './tutor/guide.server'
describe('Nen Academy', () => {
  it.each([true, false])(
    'keeps the whole chapter 408 case server-side below the cap (%s)',
    (fr) => {
      const before = curriculum(fr, 407)
      expect(before.lessons).toHaveLength(10)
      expect(JSON.stringify(before)).not.toContain('Borksen')
      expect(curriculum(fr, 408).records.at(-1)?.title).toContain('Borksen')
      expect(curriculum(fr, 0).records).toEqual([])
      for (const record of before.records)
        expect(curriculum(fr, record.chapter - 1).records).not.toContainEqual(record)
    },
  )
  it('preserves one native type at midpoint and independent proficiency', () => {
    const p = initial()
    expect(position(p)[0]).toBeCloseTo((point(1)[0] + point(0)[0]) / 2)
    expect(affinity(p, 0, false)).toBe('Midpoint')
    p.lean = 20
    expect(affinity(p, 2, false)).toBe('Leaning')
    p.native = 2
    expect(affinity(p, 3, false)).toMatch(/awakening/)
    expect(p.levels).toEqual([0, 0, 0, 0, 0, 0])
    expect(references.map((r) => r.length)).toEqual([4, 4, 4, 4, 4, 4])
  })
  it('retains tied hypotheses', () => expect(vote([3, 5, 0])).toEqual([0, 3, 5]))
  it('separates native affinity, sequential effects and alternatives', () => {
    const [kastro, gon] = presets(true)
    expect(kastro.native).toBe(0)
    expect(activeSteps(kastro.steps, 1).map((s) => s.type)).toEqual([2, 4])
    expect([1, 2, 3].map((n) => activeSteps(gon.steps, n).map((s) => s.type))).toEqual([
      [0],
      [5],
      [1],
    ])
    expect(activeSteps([...kastro.steps, ...gon.steps], 2)).toHaveLength(3)
  })
  it('charges only active steps and keeps Ryu complementary', () => {
    expect(
      budget({ pool: 3000, targets: 2, range: 10, seconds: 4, output: 50, attack: 65 }, 2),
    ).toEqual({ cost: 1200, duration: 10, guard: 35 })
  })
  it('accepts completed GenOS jobs only', () => {
    expect(extract('data: {"status":"failed"}')).toBeNull()
    expect(
      extract(
        'data: ' +
          JSON.stringify({
            status: 'completed',
            result_json: JSON.stringify({ outputs: [{ text: 'abc' }] }),
          }),
      ),
    ).toBe('abc')
  })
})
