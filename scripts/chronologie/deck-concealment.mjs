import { deckCuts, relativeTimes } from './deck-timing.mjs'
// The Gyo check follows the rendezvous and precedes Chiyamasi's report.
// Bound it without inventing a time for the line ordering the check.
export function concealmentWindows(graph, routes) {
  const exit = '420.3'
  const refs = [
    '405.1',
    '413.1',
    '414.2',
    '415.4',
    '416.1',
    '416.3',
    '417.0',
    '417.1',
    '417.2',
    '417.3',
    '417.4',
    '418.0',
    '418.1',
    '418.2',
    '418.3',
    '419.0',
    '419.2',
    '419.4',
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

    // 75 words after spraying, then 354 from the meeting to the report
    // at three words per second (review43, replay61). No split at Gyo.
    const meetingToReport = 118
    const sprayToReport = gap('417.1', '417.4')
    const gyo = [elapsed['417.4'][0], elapsed['417.1'][1] - 25]
    const routesToMeeting = {}
    for (const gate of ['b', 'c'])
      for (const pace of ['fast', 'walk']) {
        const delay = 25 + routes['1001-' + gate][pace] + routes[gate + '-cloison'][pace]
        // Only to the bulkhead. Crossing and any further travel are unpriced.
        if (delay + meetingToReport > sprayToReport[1]) {
          routesToMeeting[gate + '-' + pace] = null
          continue
        }
        const via = { ...cut, edges: [...cut.edges, ['417.1', '417.4', delay + meetingToReport]] }
        const t = relativeTimes(via, exit)
        routesToMeeting[gate + '-' + pace] = [t['417.4'].minElapsed, t['417.1'].maxElapsed - delay]
      }
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      meeting: [gyo[0] + meetingToReport, gyo[1]],
      gyo,
      routesToMeeting,
      sprayToReport,
      announcementToShot: gap('415.4', '416.3'),
      shotToExitRoom: gap('416.3', '418.3'),
      exitRoomToCasino: gap('418.3', '419.4'),
      secondTestToDeck: elapsed['419.2'],
      curseToSpray: gap('416.1', '417.1'),
    }
  })
}
