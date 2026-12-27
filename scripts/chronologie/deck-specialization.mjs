import { deckCuts, relativeTimes } from './deck-timing.mjs'
// Scene clocks bound opportunities. A remote status update is not a sighting.
export function specializationWindows(graph) {
  const exit = '420.3'
  const refs = [
    '405.1',
    '405.4',
    '406.2',
    '406.3',
    '407.0',
    '407.1',
    '408.0',
    '409.0',
    '409.1',
    '410.0',
    '410.1',
    '413.3',
    '413.5',
    '414.2',
    '415.5',
    '416.0',
    '416.1',
    '416.3',
    '417.0',
    '417.1',
    '417.4',
    '418.0',
    '418.1',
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
      searchToExit: elapsed['406.2'],
      searchToGame: gap('406.2', '407.1'),
      searchToCasino: gap('406.2', '420.1'),
      briefingToGame: gap('405.4', '407.1'),
      disclosureToKiss: gap('408.0', '409.1'),
      kissToAnswer: gap('409.1', '410.0'),
      answerToReport: gap('410.0', '410.1'),
      answerToLock: gap('410.0', '419.3'),
      answerToExit: elapsed['410.0'],
      markToCurse: gap('413.3', '416.1'),
      curseToBreach: gap('416.1', '416.3'),
      breachToReport: gap('416.3', '417.4'),
      illusionToDeparture: gap('418.1', '418.3'),
      departureToTest: gap('418.3', '419.2'),
      testToEncounter: gap('419.2', '420.1'),
      encounterToExit: elapsed['420.1'],
    }
  })
}
