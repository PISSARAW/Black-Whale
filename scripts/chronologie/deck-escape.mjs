import { deckCuts, relativeTimes } from './deck-timing.mjs'

// A negative margin rules out only this itinerary by this deadline.
// No minimum stop in the suite, no queue or identity check.
export function escapeWindows(graph, routes) {
  const exit = '420.3'
  return deckCuts(graph).cases.map(({ done, pending, lo, hi }) => {
    const cut = {
      ...graph,
      edges: [
        ...graph.edges,
        ...done.map((k) => [k, exit, 0]),
        ...pending.map((k) => [exit, k, 1]),
      ],
    }
    function gap(end, start, offset = 0) {
      const t = relativeTimes(cut, end)[start]
      return [t.minElapsed - offset, t.maxElapsed - offset]
    }
    // Same 57 s of conversation as the 1007 replay. Bound each difference
    // inside this cut, never by combining independent clock extrema.
    const windows = Object.fromEntries(
      ['413.5', '415.7', '419.3', '409.0', exit].map((id) => [id, gap(id, '414.1', 57)]),
    )
    const legs = {}
    for (const bridge of ['a', 'b', 'c']) {
      for (const via of [false, true]) {
        const path = via ? ['1007-mafia', 'mafia-' + bridge] : ['1007-' + bridge]
        const key = via ? 'via-' + bridge : bridge
        legs[key] = Object.fromEntries(
          ['fast', 'walk'].map((pace) => {
            const landing = path.reduce((s, k) => s + routes[k][pace], 0)
            const gate = landing + routes[bridge + '-cloison'][pace]
            return [
              pace,
              {
                landing,
                gate,
                alarmMargin: windows['413.5'].map((t) => t - landing),
                gateMargin: windows['409.0'].map((t) => t - gate),
              },
            ]
          }),
        )
      }
    }
    return {
      done,
      pending,
      lo,
      hi,
      windows,
      legs,
      searchReportToExit: gap(exit, '415.7'),
      bathroomReportToExit: gap(exit, '410.1'),
      confinementToExit: gap(exit, '415.10'),
      casinoToExit: gap(exit, '420.0'),
    }
  })
}
