import { deckCuts, relativeTimes } from './deck-timing.mjs'
// A witnessed action bounds the host's whereabouts at that instant only.
// Neither the end of a possession nor release from the game has its own clock.
export function controlWindows(graph) {
  const exit = '420.3'
  const refs = [
    '404.2',
    '405.4',
    '406.1',
    '407.0',
    '407.1',
    '409.1',
    '409.0',
    '410.0',
    '410.1',
    '411.0',
    '411.1',
    '411.2',
    '413.0',
    '413.1',
    '413.2',
    '414.2',
    '415.3',
    '417.1',
    '417.2',
    '417.3',
    '417.4',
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

    const deathToDiscovery = gap('404.2', '417.2')
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      deathToCall: gap('404.2', '411.0'),
      callToArrow: gap('411.0', '413.1'),
      arrowToDiscovery: gap('413.1', '417.2'),
      deathToDiscovery,
      discoveryVsEstimate: deathToDiscovery.map((t) => t - 36000),
      discoveryToHolding: gap('417.2', '417.3'),
      arrowToHolding: gap('413.1', '417.3'),
      holdingToSpray: gap('417.3', '417.1'),
      coinToHolding: gap('415.3', '417.3'),
      kissToAnswer: gap('409.1', '410.0'),
      announcementToAnswer: gap('409.0', '410.0'),
      answerToReport: gap('410.0', '410.1'),
    }
  })
}
