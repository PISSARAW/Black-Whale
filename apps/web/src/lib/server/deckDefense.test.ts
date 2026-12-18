import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import defense from './deckDefense.json'
import { extra } from './scenePositions'
it('limits the firing line and separates the two sides of the laundry chase', () => {
  expect(extra['391.0']![1]!.people).toEqual(['hinrigh-biganduffno', 'quorolle', 'tevelares'])
  const retreat = extra['399.1']![1]!
  expect(retreat.people).toEqual(['hinrigh-biganduffno'])
  expect(retreat.simultaneous![0]!).toMatchObject({
    people: ['nobunaga-hazama'],
    place: 'tier-3-residential-room-3101',
  })
  expect(extra['399.1']![0]!.place).toBe('tier-3-residential-room-3101')
})
it('keeps the protection conditional in all 22 cuts', () => {
  const { cases, prior } = defense
  expect(cases.map(({ done, pending, lo, hi }) => ({ done, pending, lo, hi }))).toEqual(cuts.cases)
  expect(cases).toHaveLength(22)
  expect(prior.shieldToArrow).toEqual([6, 34])
  expect(prior.ambushToSearch).toEqual([-59, 2546])
  for (const c of cases) {
    expect(c.dining[0]).toBeLessThan(0)
    expect(c.dining[1]).toBeGreaterThan(0)
    expect(c.report[1]).toBeLessThanOrEqual(-100)
    expect(c.deck[1]).toBeLessThanOrEqual(-120)
    expect(c.bladeAge[0]).toBeGreaterThan(c.elapsed['399.1'][0]!)
    expect(c.bladeAge[1]).toBeLessThan(c.elapsed['399.0'][1]!)
    expect(c.retreat).toEqual([10, 27])
  }
  for (const route of ['from1001', 'from1005'] as const) {
    expect(cases.flatMap((c, i) => (c[route][1]! >= 0 ? [i + 1] : []))).toEqual([1, 2, 3, 4, 9])
    expect(cases.flatMap((c, i) => (c[route][0]! >= 0 ? [i + 1] : []))).toEqual([1, 2])
  }
})
