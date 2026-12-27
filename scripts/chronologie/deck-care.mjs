import { deckCuts, relativeTimes } from './deck-timing.mjs'

// A positive transport margin is time left for all other operations together,
// never a measured recovery time or a medical estimate of walking speed.
export function careWindows(graph, routes) {
  const exit = '420.3'
  const anchors = [
    '399.0',
    '399.1',
    '405.4',
    '406.1',
    '415.8',
    '417.0',
    '419.2',
    '404.2',
    '410.2',
    '411.2',
    '413.2',
    '413.3',
    '414.0',
    '415.7',
    '416.0',
    '416.1',
    '416.3',
    '417.1',
    '417.2',
    '417.3',
    '417.5',
    '418.3',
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
    const elapsed = Object.fromEntries(
      anchors.map((k) => [k, [times[k].minElapsed, times[k].maxElapsed]]),
    )
    const transfer = relativeTimes(cut, '417.3')['417.2']
    const available = [transfer.minElapsed, transfer.maxElapsed]
    const travel = routes['1009-1001']
    const afterTransfer = Object.fromEntries(
      ['walk', 'fast'].map((pace) => [pace, available.map((t) => t - travel[pace])]),
    )
    // The encounter is bracketed by entry and expulsion, not timed at either endpoint.
    const fightAge = [elapsed['399.1'][0], elapsed['399.0'][1]]
    const camillaExposureAge = [elapsed['416.3'][0], elapsed['416.1'][1]]
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      available,
      afterTransfer,
      fightAge,
      camillaExposureAge,
    }
  })
}
