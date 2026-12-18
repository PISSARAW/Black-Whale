import { expect, it } from 'vitest'
import cuts from './deckCuts.json'
import cases from './deckVideo.json'

it('orders the inspection and physical sightings after the playback scene in every cut', () => {
  expect(cases).toHaveLength(22)
  expect(cases.map((c) => [c.done, c.pending])).toEqual(cuts.cases.map((c) => [c.done, c.pending]))
  for (const c of cases) {
    expect(c.inspection).toEqual([140, 308])
    expect(c.perigord).toEqual([703, 1205])
    expect(c.bille).toEqual([1295, 2213])
    expect(c.elapsed['395.0'][0]).toBeGreaterThanOrEqual(15372)
    expect(c.reportAfterExit[0]).toBeGreaterThanOrEqual(200)
    expect(c.elapsed['419.2'][0]).toBeGreaterThanOrEqual(155)
    expect(c.cornerToClosure).toEqual([102, c.pending.includes('417.1') ? 163 : 202])
  }
  expect(cases.filter((c) => c.pending.includes('417.1'))).toHaveLength(8)
})
