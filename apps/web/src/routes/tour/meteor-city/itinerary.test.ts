import { expect, it } from 'vitest'
import { itinerary } from './itinerary'
import { exits } from './walking'
it('connects all 12 locations using only existing walkable exits', () => {
  const ids = Object.keys(exits)
  expect(ids).toHaveLength(12)
  for (const a of ids)
    for (const b of ids) {
      const steps = itinerary(a, b)
      expect(steps[0]).toBe(a)
      expect(steps.at(-1)).toBe(b)
      expect(new Set(steps).size).toBe(steps.length)
      steps.slice(1).forEach((to, i) => expect(exits[steps[i]].some((e) => e.to === to)).toBe(true))
    }
})
