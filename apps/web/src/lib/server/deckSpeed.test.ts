import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import speeds from './deckSpeed.json'
it('tests one common pace cap over correlated legs, without assuming a gate withdrawal time', () => {
  expect(speeds).toHaveLength(22)
  expect(speeds.map(({ done, pending }) => [done, pending])).toEqual(
    cuts.cases.map(({ done, pending }) => [done, pending]),
  )
  for (const row of speeds) {
    for (const path of [row.gates.b, row.gates.c]) {
      expect(path.exit === null).toBe(row.pending.includes('417.1'))
      if (path.exit !== null) {
        expect(path.withdrawal).toBeGreaterThanOrEqual(path.exit)
        expect(path.extra30).toBeGreaterThanOrEqual(path.exit)
      }
    }
  }
  expect(speeds.filter((x) => x.gates.b.exit !== null && x.gates.b.exit <= 200)).toHaveLength(12)
  expect(speeds.filter((x) => x.gates.c.exit !== null && x.gates.c.exit <= 200)).toHaveLength(14)
  for (const i of [5, 15]) {
    expect(speeds[i]?.gates.b).toMatchObject({ exit: 252, afterWalk: 302, extra30: 311 })
    expect(speeds[i]?.gates.c).toMatchObject({ exit: 187, afterWalk: 175, extra30: 230 })
  }
})
it('keeps orders and speech separate from time spent moving', () => {
  expect(speeds.flatMap((x, i) => (x.from1005 === null ? [] : [i + 1]))).toEqual([1, 2, 3, 4, 9])
  expect(speeds.filter((x) => x.seiko !== null && x.seiko <= 100)).toHaveLength(12)
  for (const [i, row] of speeds.entries()) {
    if (row.from1005 === null) expect(row.rihan[1]).toBeLessThanOrEqual(-64)
    expect(row.danjinSlack[0]).toBe(i < 2 ? 271 : 71)
    expect(row.flight).toEqual([196, 232])
    expect(row.detour).toEqual({ a: [264, 223], b: [296, 251], c: [254, 214] })
  }
})
