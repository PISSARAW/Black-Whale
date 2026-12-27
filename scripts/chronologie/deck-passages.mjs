import { deckCuts, relativeTimes } from './deck-timing.mjs'

// Do not add a path to the ship graph. These times constrain the observations
// on either side of a cut, not the duration or availability of a Nen ability.
export function passageWindows(graph) {
  const exit = '420.3'
  const { cases } = deckCuts(graph)
  return cases.map(({ done, pending, lo, hi }) => {
    const edges = [
      ...graph.edges,
      ...done.map((k) => [k, exit, 0]),
      ...pending.map((k) => [exit, k, 1]),
    ]
    const cut = { ...graph, edges }
    const atExit = relativeTimes(cut, exit)
    const atDoor = relativeTimes(cut, '409.0')
    const atAlarm = relativeTimes(cut, '413.5')
    const atReport = relativeTimes(cut, '410.1')
    function gap(clock, id, offset = 0) {
      return [clock[id].minElapsed - offset, clock[id].maxElapsed - offset]
    }
    return {
      done,
      pending,
      lo,
      hi,
      stairToAlarm: gap(atAlarm, '406.0'),
      stairToDoor: gap(atDoor, '406.0'),
      stairToExit: gap(atExit, '406.0'),
      privateCrossingLowerBound: atExit['413.5'].minElapsed,
      gameToSearch: gap(atReport, '410.0'),
      doorToSearch: gap(atReport, '409.0'),
      reportToExit: gap(atExit, '417.4'),
      followUpToExit: gap(atExit, '417.4', 900),
    }
  })
}
