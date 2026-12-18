import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import counter from './deckCounter.json'
import { bodies, clockScenes, extra } from './scenePositions'
import { readDataFile } from './data-files'
it('locates the killer at activation and separates the guard post from the arrest', async () => {
  const abilities = await readDataFile<{ id: string; firstVisibleChapterId: string }[]>(
    'abilities/abilities.json',
  )
  expect(abilities.find((a) => a.id === 'cats-name')?.firstVisibleChapterId).toBe('ch-373')
  expect(extra['373.1']![0]).toMatchObject({
    people: ['prince-camilla', 'musse'],
    kind: 'deduction',
  })
  expect(extra['373.2']![1]!.people).toContain('wolfe')
  expect(bodies(clockScenes.find((s) => s.id === '373.2')!).flatMap((s) => s.people)).not.toContain(
    'wolfe',
  )
  expect(counter.prior.shotToCat).toEqual([2, 11])
  expect(counter.prior.postToAttack).toEqual([30, 59])
})
it('brackets the return fire by the order and sacrifice, not by the announcement', () => {
  expect(extra['416.0']![0]!.people).toContain('taler')
  expect(extra['416.0']![1]!.people).toContain('fukataki')
  expect(extra['416.1']![1]!.people).toEqual(['prince-benjamin', 'furykov', 'butch'])
  const { cases } = counter
  expect(cases.map(({ done, pending, lo, hi }) => ({ done, pending, lo, hi }))).toEqual(cuts.cases)
  expect(cases).toHaveLength(22)
  for (const c of cases) {
    expect(c.attendantsAge).toEqual([c.elapsed['416.1'][0], c.elapsed['416.0'][1]])
    expect(c.discoveryToSacrifice[0]).toBeLessThan(0)
    expect(c.discoveryToSacrifice[1]).toBeGreaterThan(0)
    expect(c.discoveryToDeparture[0]).toBeGreaterThanOrEqual(41)
    expect(c.departureToDining[0]).toBeLessThan(0)
    expect(c.departureToDining[1]).toBeGreaterThan(0)
    expect(c.departureToShot[0]).toBeGreaterThanOrEqual(41)
    expect(c.departureToShot[1]).toBeLessThanOrEqual(184)
  }
})
