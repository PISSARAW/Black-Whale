import { deckCuts, relativeTimes } from './deck-timing.mjs'

// A report of sleep bounds the age of the observation, not the length of
// the sleep. The ten hours of expected control are a sensitivity check only.
export function sleepWindows(graph) {
  const exit = '420.3'
  const refs = [
    '404.2',
    '409.0',
    '410.2',
    '411.0',
    '411.2',
    '411.4',
    '412.0',
    '413.1',
    '413.5',
    '414.0',
    '414.1',
    '414.2',
    '415.7',
    '415.8',
    '415.10',
    '416.3',
    '417.1',
    '417.2',
    '417.3',
    '417.4',
    '418.2',
    '418.3',
    '419.3',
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

    const discovery = relativeTimes(cut, '417.2')
    const afterDeath = (k) => span(relativeTimes(cut, k), '404.2')
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      attackToWarning: span(relativeTimes(cut, '414.1'), '414.0'),
      warningToReport: span(relativeTimes(cut, '415.7'), '414.1'),
      warningToLaw: span(relativeTimes(cut, '413.5'), '414.1'),
      deathToArrow: afterDeath('413.1'),
      deathToDiscovery: span(discovery, '404.2'),
      arrowToDiscovery: span(discovery, '413.1'),
      discoveryToDining: span(relativeTimes(cut, '417.3'), '417.2'),
      tenHourMargin: elapsed['404.2'].map((t) => t - 10 * 3600),
      restAreaToDeparture: span(relativeTimes(cut, '418.3'), '418.2'),
    }
  })
}
