import { deckCuts, relativeTimes } from './deck-timing.mjs'
// Keep manifestations, hosts and the observers' possible journeys separate.
export function guardianWindows(graph, routes) {
  const exit = '420.3'
  const refs = [
    '404.2',
    '411.2',
    '411.4',
    '411.5',
    '412.0',
    '413.0',
    '413.1',
    '413.5',
    '414.1',
    '414.2',
    '415.3',
    '415.4',
    '415.5',
    '415.6',
    '415.7',
    '415.9',
    '415.10',
    '416.1',
    '417.1',
    '417.2',
    '417.3',
    '417.4',
    '417.5',
    '418.3',
    '419.2',
    '420.1',
    'gathered',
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

    // Earliest possible arrival outside 1013 if ordered at 14:30.
    // In the escort scenario, wait for the spray in 1001 as well.
    const deadline = 14 * 3600 + 30 * 60
    const arrivals = {}
    for (const pace of ['fast', 'walk']) {
      const suite = routes['1005-1013'][pace],
        escort = routes['1001-1013'][pace]
      arrivals[pace] = {
        suite: [lo - deadline - suite, hi - deadline - suite],
        escort: [
          Math.min(lo - deadline, elapsed['417.1'][0]) - escort,
          Math.min(hi - deadline, elapsed['417.1'][1]) - escort,
        ],
      }
    }
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      arrivals,
      twinToAlert: gap('411.2', '414.1'),
      warningToSearch: gap('414.1', '415.7'),
      tubeppaToGathering: gap('415.5', 'gathered'),
      tysonToGathering: gap('415.6', 'gathered'),
      roomToSpray: gap('415.5', '417.1'),
      coinToDetention: gap('415.3', '417.3'),
      bodyToArrow: gap('404.2', '413.1'),
      arrowToThreshold: gap('413.1', '414.2'),
      barrierToExit: elapsed['415.9'],
      kingToExit: elapsed['413.0'],
    }
  })
}
