import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import windows from './deckSymbiosis.json'
import { bodies, clockScenes, extra } from './scenePositions'
import { pallbearers } from './symbiosisPhases'

const at = (id: string) =>
  bodies(clockScenes.find((s) => s.id === id)!).flatMap((step) => step.people)
it('keeps the guards outside the burial chamber and separate from the firing group', () => {
  expect(new Set(pallbearers).size).toBe(12)
  expect(at('406.2')).toEqual(expect.arrayContaining(pallbearers))
  expect(pallbearers).not.toContain('tagenpaku')
  for (const id of pallbearers) {
    expect(at('413.0')).not.toContain(id)
    expect(at('413.1')).not.toContain(id)
  }
  expect(extra['413.0']![1]).toMatchObject({
    kind: 'deduction',
    place: 'tier-1',
    people: pallbearers,
  })
  expect(at('413.1')).toContain('balsamilco-might')
})
it('locates the guide and the surviving twin independently of the double', () => {
  expect(at('383.1')).toContain('keeney')
  expect(at('383.4')).not.toContain('keeney')
  expect(extra['383.6']![0]!.people).toEqual(['prince-fugetsu'])
  expect(windows.prior.launchToDoor).toEqual([21, 82])
  expect(windows.prior.doorToDouble).toEqual([7, 23])
})
it('separates activation, membership and later presence across every compatible cut', () => {
  expect(windows.cases.map(({ done, pending, lo, hi }) => ({ done, pending, lo, hi }))).toEqual(
    cuts.cases,
  )
  expect(windows.cases).toHaveLength(22)
  expect(windows.cases.filter((c) => c.answerToExit[1]! < 0)).toHaveLength(10)
  expect(windows.cases[1]!.burialToArrow).toEqual([226, 300])
  expect(windows.cases[1]!.arrowToDiscovery).toEqual([1510, 1634])
  expect(windows.cases.filter((c) => c.burialToArrow[0] === 0)).toHaveLength(21)
  for (const c of windows.cases) {
    expect(c.kissToExit[0]!).toBeGreaterThanOrEqual(269)
    expect(c.burialToArrow[1]).toBe(300)
    expect(c.arrowToDiscovery[0]!).toBeGreaterThanOrEqual(1510)
    expect(c.arrowToExit[0]!).toBeGreaterThanOrEqual(2040)
    expect(c.exitToAudience[0]!).toBeGreaterThanOrEqual(500)
  }
})
