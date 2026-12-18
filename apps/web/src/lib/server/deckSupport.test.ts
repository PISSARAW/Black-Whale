import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import windows from './deckSupport.json'
import { extra } from './scenePositions'
it('separates individual trials from aura checks in the hall', () => {
  const lesson = extra['388.0']!
  expect(lesson.filter((s) => s.people.includes('bill')).map((s) => s.people[2])).toEqual([
    'ladiolus',
    'maor',
    'yuri',
    'satobi',
  ])
  expect(lesson.filter((s) => s.people.includes('furykov')).map((s) => s.people[0])).toEqual([
    'ladiolus',
    'maor',
  ])
  expect(lesson.at(-1)?.place).toMatch(/1007$/)
})
it('distinguishes the contact at impact and the separation after the handoff', () => {
  expect(extra['399.0']!.map((s) => s.people)).toEqual([
    ['terebellum', 'souffle'],
    ['orarge', 'perigord'],
    ['terebellum', 'yokotani'],
  ])
  expect(extra['402.0']!.map((s) => s.people)).toEqual([
    ['basho', 'prince-fugetsu', 'kaiser'],
    ['basho', 'scairt'],
  ])
})
it('bounds support at each cut without assuming it was sustained', () => {
  expect(windows.cases.map(({ done, pending, lo, hi }) => ({ done, pending, lo, hi }))).toEqual(
    cuts.cases,
  )
  expect(windows.cases).toHaveLength(22)
  for (const c of windows.cases) {
    expect(c.contactAge[0]).toBeGreaterThanOrEqual(14085)
    expect(c.contactAge[1]).toBeLessThanOrEqual(18482)
    c.chargeSeconds.forEach((v, i) => {
      const elapsed = c.chargeToDiscovery[i]!
      expect(2 * v).toBeGreaterThan(elapsed)
      expect(2 * (v - 1)).toBeLessThanOrEqual(elapsed)
    })
  }
  expect(
    ['enough', 'partial', 'excluded'].map(
      (k) => windows.cases.filter((c) => c.massageWindow === k).length,
    ),
  ).toEqual([2, 3, 17])
})
