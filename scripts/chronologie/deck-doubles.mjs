import { deckCuts, relativeTimes } from './deck-timing.mjs'
// Compare observed appearances, not invented start or end times of an ability.
export function doubleWindows(graph) {
  const exit = '420.3'
  const refs = [
    '398.0',
    '398.1',
    '398.2',
    '398.3',
    '399.0',
    '399.1',
    '400.0',
    '405.0',
    '405.1',
    '405.4',
    '406.0',
    '406.1',
    '409.0',
    '410.0',
    '410.1',
    '411.2',
    '415.9',
    '416.3',
    '417.0',
    '418.1',
    '418.2',
    '418.3',
    '419.0',
    '419.1',
    '419.2',
    '419.3',
    '419.4',
    '420.0',
    '420.1',
    '420.2',
  ]
  return deckCuts(graph).cases.map(({ done, pending, lo, hi }) => {
    const cut = {
      ...graph,
      edges: [
        ...graph.edges,
        ...done.map((k) => [k, exit, 0]),
        ...pending.map((k) => [exit, k, 1]),
      ],
    }
    const times = relativeTimes(cut, exit)
    const span = (t, k) => [t[k].minElapsed, t[k].maxElapsed]
    const elapsed = Object.fromEntries(refs.map((k) => [k, span(times, k)]))

    const gap = (first, last) => span(relativeTimes(cut, last), first)

    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      testToEntry: gap('398.0', '398.2'),
      entryToExpulsion: gap('398.2', '399.1'),
      expulsionToSignal: gap('399.1', '400.0'),
      expulsionToReport: gap('399.1', '410.1'),
      lastTableToReport: gap('409.0', '410.1'),
      casinoToReturn: gap('405.1', '420.1'),
      apparentDeathToWake: gap('418.1', '418.2'),
      wakeToDeparture: gap('418.2', '418.3'),
      firstShotsToTest: gap('419.1', '419.2'),
      testToCasino: gap('419.2', '419.4'),
      testToLock: gap('419.2', '419.3'),
      encounterToDeck: elapsed['420.1'],
    }
  })
}
