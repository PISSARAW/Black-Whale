import { deckCuts, relativeTimes } from './deck-timing.mjs'
// Only the object changes form at return. Neither the carrier nor the transmitter is a proxy for the other.
export function transmutationWindows(graph) {
  const exit = '420.3'
  const refs = [
    '398.1',
    '398.2',
    '398.3',
    '399.0',
    '399.1',
    '400.0',
    '405.0',
    '405.1',
    '405.3',
    '405.4',
    '406.0',
    '406.1',
    '406.2',
    '406.3',
    '409.0',
    '410.1',
    '415.5',
    '415.9',
    '417.1',
    '419.4',
    '420.0',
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

    // Auxiliary clocks are valid origins but are not returned as scene rows.
    const since = (origin, scene) =>
      gap(scene, origin)
        .map((t) => -t)
        .reverse()
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      firstToSecond: gap('398.2', 'entry'),
      secondToWall: since('entry', '398.3'),
      wallToGroup: gap('398.3', '399.0'),
      wallToExpulsion: gap('398.3', '399.1'),
      wallToBriefing: gap('398.3', '405.4'),
      receiverToReversion: gap('400.0', 'return'),
      reversionToCall: since('return', '406.2'),
      reversionToReport: since('return', '410.1'),
      reversionToExit: since('return', exit),
      casinoToCall: gap('405.1', '406.2'),
      casinoToEncounter: gap('405.1', '420.1'),
      synthesisToSpray: gap('415.5', '417.1'),
      sprayToExit: elapsed['417.1'],
    }
  })
}
