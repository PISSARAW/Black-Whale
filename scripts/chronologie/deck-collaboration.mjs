import { deckCuts, relativeTimes } from './deck-timing.mjs'

// A split of the existing 153 s minimum from review43, not an extra travel cost.
// The start of Balsamilco's reply witnesses the joint meeting, not the arrival.
export function collaborationWindows(graph) {
  const exit = '420.3'
  const reply = 'escortReply'
  const refs = [
    '405.4',
    '406.2',
    '407.0',
    '407.1',
    '409.1',
    '410.0',
    '411.2',
    '413.0',
    '413.1',
    '413.4',
    '414.2',
    '413.5',
    '415.5',
    'gathered',
    '417.1',
    '417.2',
    '417.3',
    '417.4',
  ]
  return deckCuts(graph).cases.map(({ done, pending, lo, hi }) => {
    const cut = {
      clocks: [...graph.clocks, [reply, 12, 0, 86399]],
      edges: [
        ...graph.edges,
        ...done.map((k) => [k, exit, 0]),
        ...pending.map((k) => [exit, k, 1]),
        ['417.1', reply, (75 + 30) / 3],
        [reply, '417.4', 354 / 3],
      ],
    }
    const span = (t) => [t.minElapsed, t.maxElapsed]
    const atExit = relativeTimes(cut, exit)
    const gap = (a, b) => span(relativeTimes(cut, b)[a])
    const elapsed = Object.fromEntries(refs.map((k) => [k, span(atExit[k])]))
    // If contact ends at proclamation, protection lasts d, then Zetsu lasts 100d.
    // The strictly greater whole-second threshold excludes the expiry instant.
    const release = elapsed['413.5']
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      replyToExit: span(atExit[reply]),
      discoveryToReply: gap('417.2', reply),
      chargeSceneToSignal: gap('414.2', '413.5'),
      signalToDiscovery: gap('413.5', '417.2'),
      minimumChargeForZetsuThroughExit: Math.floor(release[1] / 101) + 1,
      arrowToContactScene: gap('413.1', '414.2'),
      orderToGathering: gap('415.5', 'gathered'),
      briefingToAbsence: gap('405.4', '407.0'),
      absenceToGame: gap('407.0', '407.1'),
      kissToAnswer: gap('409.1', '410.0'),
    }
  })
}
