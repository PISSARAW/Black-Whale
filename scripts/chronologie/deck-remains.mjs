import { deckCuts, relativeTimes } from './deck-timing.mjs'

// Times of observations, not estimates of death. A sighting of a procession
// brackets part of a transfer, without timing the precise handover at the gate.
export function remainsWindows(graph) {
  const exit = '420.3'
  const anchors = [
    '399.0',
    '404.2',
    '405.4',
    '406.1',
    '406.2',
    '407.0',
    '413.0',
    '413.1',
    '414.0',
    '415.7',
    '416.0',
    '416.1',
    '417.0',
    '418.2',
    '418.3',
    '419.1',
    '419.2',
    '420.0',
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
    const span = (times, k) => [times[k].minElapsed, times[k].maxElapsed]
    const elapsed = Object.fromEntries(anchors.map((k) => [k, span(times, k)]))
    const burial = relativeTimes(cut, '413.0')
    const procession = relativeTimes(cut, '406.2')
    const planned = 30 * 3600 // Day 13, 06:00, conditional order for the closed coffin.
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      deathToBurial: span(burial, '404.2'),
      alertToProcession: span(procession, '406.1'),
      processionToBurial: span(burial, '406.2'),
      untilCoffin: [planned - hi, planned - lo],
    }
  })
}
