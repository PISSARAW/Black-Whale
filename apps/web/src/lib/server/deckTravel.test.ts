import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import travel from './deckTravel.json'
import { travelAt } from './deckTravel'

it('retains the original assignments and isolates the bridge assumptions', () => {
  expect(travel.cases.map(({ done, pending, lo, hi }) => ({ done, pending, lo, hi }))).toEqual(
    cuts.cases,
  )
  expect(travel.cases.filter((c) => c.direct)).toHaveLength(22)
  for (const gate of ['b', 'c'] as const) {
    const possible = travel.cases.filter((c) => c.via[gate])
    expect(possible).toHaveLength(14)
    expect(possible.every((c) => c.done.includes('417.1'))).toBe(true)
  }
})
it('keeps elapsed time separate from proof of arrival', () => {
  expect(travelAt('rihan5-fast', 52213).every((c) => !c.sufficient)).toBe(true)
  expect(travelAt('rihan5-fast', 52214).every((c) => c.sufficient && !c.insufficient)).toBe(true)
  expect(travelAt('seiko-fast', 52051).some((c) => c.insufficient)).toBe(true)
  expect(travelAt('seiko-fast', 52052).every((c) => !c.insufficient)).toBe(true)
  expect(travelAt('seiko-fast', 51839)).toEqual([])
  expect(travelAt('seiko-fast', 53201)).toEqual([])
  expect(travelAt('seiko-fast', 52051.5)).toEqual([])
  expect(travel.cases.every((c) => !c.legs['danjin-b-walk'].short)).toBe(true)
})
it('distinguishes a possible walk from one that fits throughout the window', () => {
  const counts = (key: keyof typeof travel.tests) => [
    travel.cases.filter((c) => c.legs[key].fits).length,
    travel.cases.filter((c) => !c.legs[key].short).length,
  ]
  expect(counts('escorte-b-fast')).toEqual([14, 6])
  expect(counts('cloison-b-fast')).toEqual([14, 2])
  expect(counts('cloison-c-fast')).toEqual([14, 6])
  expect(counts('seiko-walk')).toEqual([12, 2])
  expect(counts('rihan1-walk')).toEqual([5, 2])
  expect(counts('chefs-c-fast')).toEqual([5, 0])
  expect(counts('chefs-b-fast')).toEqual([3, 0])
})
