import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import windows from './deckParasites.json'
import { bodies, clockScenes, extra } from './scenePositions'

it('separates the host, witnesses and victim before the day 12 cuts', () => {
  expect(windows.prior).toEqual({
    attackToChain: [43, 75],
    dollToPanic: [141, 234],
    panicToBite: [2, 5],
    biteToDiscovery: [11, 11],
    discoveryToClass: [2408, 2575],
    afterPredatorRestriction: [84600, 86398],
  })
  const witnesses = bodies(clockScenes.find((s) => s.id === '370.2')!).flatMap((s) => s.people)
  expect(witnesses).toEqual(expect.arrayContaining(['yuri', 'loberry']))
  expect(witnesses).not.toContain('silent-majority-user')
  expect(extra['381.2']![0]).toMatchObject({
    before: true,
    people: ['koroabde', 'rihan'],
    place: 'tier-1-royal-residential-sector-room-1008',
  })
})
it('keeps the confinement of Oito distinct from the position of Woble in every cut', () => {
  expect(windows.cases.map(({ done, pending, lo, hi }) => ({ done, pending, lo, hi }))).toEqual(
    cuts.cases,
  )
  expect(windows.cases).toHaveLength(22)
  expect(windows.cases.slice(0, 2).map((c) => c.nurseryToExit)).toEqual([
    [0, 700],
    [0, 14],
  ])
  expect(windows.cases.slice(2).every((c) => c.nurseryToExit[1]! < 0)).toBe(true)
  for (const c of windows.cases) {
    expect(c.tysonToSpray[0]!).toBeGreaterThanOrEqual(183)
    expect(c.burialToDiscovery).toEqual([1810, 1860])
    expect(c.checkToCasino[0]!).toBeGreaterThanOrEqual(313)
  }
})
