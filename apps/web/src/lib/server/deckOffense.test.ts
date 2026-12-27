import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import offense from './deckOffense.json'
import { bodies, clockScenes, extra } from './scenePositions'
it('locates the counterfire, not the operator, and distinguishes each contact', () => {
  for (const id of ['370.2', '376.4']) {
    const present = bodies(clockScenes.find((s) => s.id === id)!).flatMap((s) => s.people)
    expect(present).toContain('sakata')
    expect(present).not.toContain('silent-majority-user')
  }
  expect(extra['390.4']!.map((s) => s.people)).toEqual([
    ['bille', 'zakuro-custard'],
    ['zakuro-custard', 'bille'],
    ['lynch-fullbokko', 'perigord'],
  ])
  expect(extra['392.0']![0]!.people).toEqual(['lynch-fullbokko', 'hanal'])
  expect(extra['392.1']![0]!.people).not.toContain('hisoka')
  expect(extra['394.1']![2]!.people).toEqual(['bille', 'tassi'])
})
it('retains the 22 joint clocks and bounds individual attacks within the fight', () => {
  const { cases, prior } = offense
  expect(cases.map(({ done, pending, lo, hi }) => ({ done, pending, lo, hi }))).toEqual(cuts.cases)
  expect(cases).toHaveLength(22)
  expect(prior.hanalToDouble).toEqual([32, 221])
  expect(prior.doorToStab).toEqual([5, 12])
  for (const c of cases) {
    expect(c.knives).toEqual([11, 21])
    expect(c.knifeToSword).toEqual([82, 123])
    for (const i of [0, 1]) {
      const times = [c.elapsed['399.0'], c.first, c.second, c.blade, c.elapsed['399.1']].map(
        (t) => t[i]!,
      )
      expect(times).toEqual([...times].sort((a, b) => b - a))
    }
  }
  expect(cases.flatMap((c, i) => (c.cornerToReport[0]! < 0 ? [i + 1] : []))).toEqual([1, 3, 13])
  expect(cases.filter((c) => c.cornerToSpray[0]! >= 0)).toHaveLength(8)
})
