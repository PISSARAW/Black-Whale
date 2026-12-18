import { deckCuts, relativeTimes } from './deck-timing.mjs'

// Elapsed time since the start of 415.8 is an upper bound on the time
// available for walking. The route ends at the corridor, not a room.
export function lodgingWindows(graph, routes) {
  const exit = '420.3'
  const refs = [
    '405.1',
    '409.0',
    '409.1',
    '410.2',
    '411.2',
    '411.4',
    '412.2',
    '415.2',
    '415.3',
    '415.5',
    '415.6',
    '415.7',
    '415.8',
    '415.9',
    '415.10',
    '416.0',
    '416.1',
    '416.3',
    '417.0',
    '417.1',
    '418.2',
    '418.3',
    '419.3',
    '420.0',
  ]
  const route = routes['1011-VVIP']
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

    const [min, max] = elapsed['415.8']
    const reach = (seconds) =>
      max < 0 ? 'pending' : max < seconds ? 'short' : min >= seconds ? 'enough' : 'open'
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      seiko: { fast: reach(route.fast), walk: reach(route.walk) },
      announcementToDeparture: span(relativeTimes(cut, '415.8'), '409.0'),
      escortToInspection: span(relativeTimes(cut, '418.2'), '415.8'),
      assaultToInspection: span(relativeTimes(cut, '418.2'), '416.0'),
    }
  })
}
