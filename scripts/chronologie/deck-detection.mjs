import { deckCuts, relativeTimes } from './deck-timing.mjs'
// Compare scene anchors jointly. A sensor reading need not last until the next scene.
export function detectionWindows(graph) {
  const exit = '420.3'
  const refs = [
    '400.0',
    '405.4',
    '407.0',
    '407.1',
    '413.1',
    '414.2',
    '415.9',
    '417.2',
    '417.3',
    '418.3',
    '419.0',
    '419.1',
    '419.2',
    '419.3',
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
      arrowToDoor: gap('413.1', '414.2'),
      doorToDiscovery: gap('414.2', '417.2'),
      discoveryToOrder: gap('417.2', '417.3'),
      doorToTest: gap('418.3', '419.0'),
      testToShots: gap('419.0', '419.1'),
      testToLock: gap('419.2', '419.3'),
      encounterToVision: gap('420.1', '420.2'),
    }
  })
}
