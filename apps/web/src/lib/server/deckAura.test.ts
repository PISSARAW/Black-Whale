import { expect, it } from 'vitest'
import cases from './deckAura.json'
import cuts from './deckCuts.json'
import traces from './deckTraces.json'

it('bounds forced Zetsu under two conditional contact schedules without fixing a body', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  for (const c of cases) {
    expect(c.fullCharge).toBe(300)
    expect(c.zetsuLeftIfFull).toEqual([22 * 3600 + 40 * 60 - c.hi, 22 * 3600 + 40 * 60 - c.lo])
    expect(c.entryAfterRelease[0]).toBeGreaterThanOrEqual(10)
    expect(c.entryAfterRelease[1]).toBeLessThanOrEqual(60)
    for (const [d, factor, anchor] of [
      [c.chargeAtProclamation, 101, '413.5'],
      [c.chargeFrom1410, 102, '414.2'],
    ] as const) {
      const latest = c.elapsed[anchor][1]!
      expect(d * factor).toBeGreaterThan(latest)
      expect((d - 1) * factor).toBeLessThanOrEqual(latest)
      expect(2 * d).toBeLessThan(c.elapsed[anchor][0]!)
    }
  }
  expect(Math.max(...cases.map((c) => c.chargeAtProclamation))).toBe(19)
  expect(Math.max(...cases.map((c) => c.chargeFrom1410))).toBe(22)
})
it('separates energy depletion from presence and the range test from the reserve', () => {
  expect(cases.map((c) => c.oysterToExit)).toEqual(traces.map((c) => c.reversionToExit))
  for (const c of cases) {
    expect(c.reversionAfterRetreat[0]).toBeGreaterThan(0)
    expect(c.reversionAfterAlert[0]).toBeGreaterThanOrEqual(247)
    expect(c.shootingToRangeTest[1]).toBeLessThanOrEqual(701)
    expect(c.reserveMargin[0]).toBeGreaterThan(0)
  }
})
it('treats Rihan’s order and earliest arrival as conditional on the mission', () => {
  for (const key of ['order', 'from1005', 'from1001'] as const) {
    expect(cases.filter((c) => c.rihan[key][1]! < 0)).toHaveLength(17)
    expect(cases.filter((c) => c.rihan[key][0]! >= 0)).toHaveLength(2)
  }
})
