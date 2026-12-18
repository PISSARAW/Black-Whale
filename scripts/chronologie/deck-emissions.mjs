import { deckCuts, relativeTimes } from './deck-timing.mjs'
// Compare scene clocks. The gap between scenes is never an arrow flight time.
export function emissionWindows(graph) {
  const exit = '420.3'
  const refs = [
    '399.0',
    '399.1',
    '410.1',
    '413.1',
    '413.2',
    '413.4',
    '414.2',
    '416.3',
    '417.0',
    '417.1',
    '417.2',
    '417.3',
    '417.4',
    '418.1',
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
      arrowToOrders: gap('413.1', '413.2'),
      arrowToPost: gap('413.1', '413.4'),
      arrowToDoor: gap('413.1', '414.2'),
      arrowToDiscovery: gap('413.1', '417.2'),
      executionToRange: gap('418.1', '419.0'),
      rangeToShots: gap('419.0', '419.1'),
      shotsToTest: gap('419.1', '419.2'),
      shotsToLock: gap('419.1', '419.3'),
      shotsToSpray: gap('419.1', '417.1'),
      shotsToReport: gap('419.1', '417.4'),
      testToCasino: gap('419.2', '419.4'),
      encounterToVision: gap('420.1', '420.2'),
      visionToDeck: elapsed['420.2'],
    }
  })
}
