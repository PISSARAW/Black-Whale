import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import variants from './deckSpecialization.json'
import { extra } from './scenePositions'

it('separates the game, remote tracking and the one-hour theft window in every cut', () => {
  expect(variants).toHaveLength(22)
  expect(variants.map(({ done, pending }) => [done, pending])).toEqual(
    cuts.cases.map(({ done, pending }) => [done, pending]),
  )
  expect(variants.filter((v) => v.pending.includes('410.0'))).toHaveLength(10)
  for (const v of variants) {
    expect(v.searchToCasino[0]).toBeGreaterThan(3600)
    expect(v.kissToAnswer[0]).toBeGreaterThanOrEqual(259)
    expect(v.kissToAnswer[1]).toBeLessThanOrEqual(511)
    expect(v.answerToExit[v.pending.includes('410.0') ? 1 : 0] < 0).toBe(
      v.pending.includes('410.0'),
    )
    expect(v.curseToBreach[0]).toBeGreaterThan(0)
    expect(v.illusionToDeparture[0]).toBeGreaterThan(0)
  }
})
it('keeps the recruitment order, movement inside the office and royal escort separate', () => {
  expect(extra['405.4']!.flatMap((step) => step.people)).not.toContain('borksen')
  expect(extra['410.0']![1]).toMatchObject({
    moving: ['borksen'],
    place: 'tier-2-heilly-secret-hideout',
  })
  expect(extra['416.3']![0]).toMatchObject({ before: true, place: 'tier-1' })
})
