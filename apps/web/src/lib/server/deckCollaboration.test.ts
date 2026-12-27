import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import variants from './deckCollaboration.json'
import { extra } from './scenePositions'

it('separates the shared encounter from the later report without changing the 22 cuts', () => {
  expect(variants.map(({ done, pending, lo, hi }) => ({ done, pending, lo, hi }))).toEqual(
    cuts.cases,
  )
  expect(variants).toHaveLength(22)
  expect(variants.filter((v) => v.replyToExit[0]! > 0)).toHaveLength(6)
  expect(variants.filter((v) => v.replyToExit[1]! < 0)).toHaveLength(8)
  expect(variants[1]!.replyToExit).toEqual([103, 812])
  expect(variants[1]!.elapsed['417.4']).toEqual([-15, -1])
  expect(extra['417.4']![0]).toMatchObject({
    before: true,
    kind: 'hint',
    people: ['prince-benjamin', 'balsamilco-might', 'coventoba', 'chiyamasi'],
  })
})
it('bounds contact conditionally without treating forced Zetsu as a tether', () => {
  for (const v of variants) {
    expect(v.chargeSceneToSignal).toEqual([300, 300])
    const maxContact = v.chargeSceneToSignal[1]! + v.signalToDiscovery[1]!
    expect(v.elapsed['414.2'][0]! - 2 * maxContact).toBeGreaterThanOrEqual(120)
    const duration = v.minimumChargeForZetsuThroughExit
    expect(duration * 101).toBeGreaterThan(v.elapsed['413.5'][1]!)
    expect((duration - 1) * 101).toBeLessThanOrEqual(v.elapsed['413.5'][1]!)
    expect(v.orderToGathering[0]!).toBeGreaterThan(0)
    expect(v.absenceToGame[0]!).toBeGreaterThan(0)
  }
})
