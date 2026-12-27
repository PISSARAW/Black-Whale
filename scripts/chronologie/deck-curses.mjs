import { deckCuts, relativeTimes } from './deck-timing.mjs'
// Only the sacrifice in 416.1 is an observed curse activation.
// The class and the disclosure of a mark are reference points, not triggers.
export function curseWindows(graph) {
  const exit = '420.3'
  const refs = [
    '404.2',
    '411.2',
    '411.3',
    '411.4',
    '411.5',
    '412.0',
    '412.2',
    '413.0',
    '413.1',
    '413.2',
    '413.3',
    '413.5',
    '414.1',
    '415.2',
    '415.10',
    '416.0',
    '416.1',
    '416.3',
    '417.0',
    '417.1',
    '417.4',
    '417.5',
    '420.1',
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

    // These comparisons measure how much of a nominal duration would remain
    // from a hypothetical start. They do not predict a death or a handover.
    const remaining = (anchor, seconds) => [
      seconds - elapsed[anchor][1],
      seconds - elapsed[anchor][0],
    ]
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      requestToClass: gap('411.3', '411.4'),
      requestToRaid: gap('411.3', '416.0'),
      classToRaid: gap('411.4', '416.0'),
      classToSacrifice: gap('411.4', '416.1'),
      disclosureToSacrifice: gap('413.3', '416.1'),
      entryToSacrifice: gap('416.0', '416.1'),
      sacrificeToShot: gap('416.1', '416.3'),
      sacrificeToReport: gap('416.1', '417.4'),
      sacrificeToSpray: gap('416.1', '417.1'),
      deathToArrow: gap('404.2', '413.1'),
      objectScenario: remaining('411.4', 5 * 86400),
      separateRooms: remaining('411.4', 7 * 86400),
      halfDay: remaining('416.1', 43200),
    }
  })
}
