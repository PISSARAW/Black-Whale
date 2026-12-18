import { deckCuts, relativeTimes } from './deck-timing.mjs'

// A credential has no timestamp of its own. Compare only the scenes in
// which a crossing, a check or a report is shown, within the same cut.
export function registerWindows(graph) {
  const exit = '420.3'
  const refs = [
    '400.0',
    '405.0',
    '405.1',
    '405.3',
    '406.0',
    '406.2',
    '406.3',
    '407.0',
    '410.0',
    '410.1',
    '410.2',
    '411.4',
    '415.3',
    '415.7',
    '415.8',
    '416.3',
    '417.0',
    '417.4',
    '418.2',
    '418.3',
    '419.3',
    '419.4',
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
    const gate = relativeTimes(cut, '419.3')
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      permissionToId: span(relativeTimes(cut, '406.0'), '400.0'),
      casinoToGate: span(gate, '405.1'),
      idToGate: span(gate, '406.0'),
      rosterToGate: span(gate, '418.2'),
      reportToGate: span(gate, '417.4'),
      musterToGate: span(gate, '415.7'),
    }
  })
}
