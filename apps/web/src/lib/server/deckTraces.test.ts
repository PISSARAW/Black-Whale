import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckTraces.json'

it('dates the transmitter insert independently of its owner and the receiver', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => c.done)).toEqual(cuts.cases.map((c) => c.done))
  for (const c of cases) {
    expect(c.stairsToReversion[0]).toBeGreaterThanOrEqual(4140)
    expect(c.alertToReversion).toEqual([247, 899])
    expect(c.retreatToReversion[0]).toBeGreaterThan(0)
    expect(c.elapsed['415.1'][0]).toBeGreaterThanOrEqual(1597)
  }
  expect(Math.min(...cases.map((c) => c.reversionToExit[0]!))).toBe(8641)
  expect(Math.max(...cases.map((c) => c.reversionToExit[1]!))).toBe(10653)
})
it('keeps the answer, marking hypothesis and 3101 report distinct', () => {
  expect(cases.filter((c) => c.elapsed['410.0'][0]! >= 0)).toHaveLength(12)
  expect(cases.filter((c) => c.answerToReport[0]! > 0)).toHaveLength(5)
  expect(cases.filter((c) => c.answerToReport[1]! < 0)).toHaveLength(6)
  expect(cases.filter((c) => c.answerToReport[0]! <= 0 && c.answerToReport[1]! >= 0)).toHaveLength(
    11,
  )
  expect(cases.filter((c) => c.done.includes('410.0') && c.done.includes('410.1'))).toHaveLength(8)
})
