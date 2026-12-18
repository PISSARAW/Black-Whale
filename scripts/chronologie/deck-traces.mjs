import { deckCuts, relativeTimes } from './deck-timing.mjs'

// A trace constrains the observation of the object, not the whereabouts
// of its previous holder. Use joint differences even for the insert in 406.
export function traceWindows(graph) {
  const exit = '420.3'
  const anchors = [
    '398.2',
    '399.0',
    '399.1',
    '400.0',
    '405.3',
    '406.0',
    '406.1',
    '407.0',
    '407.1',
    '409.1',
    '409.0',
    '410.0',
    '410.1',
    '415.0',
    '415.1',
    '415.10',
    '417.3',
    '417.4',
    '418.2',
    '418.3',
    '420.0',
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
    const elapsed = Object.fromEntries(anchors.map((k) => [k, span(times, k)]))
    const reverted = relativeTimes(cut, 'return')
    const game = relativeTimes(cut, '410.0')
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      reversionToExit: [-reverted[exit].maxElapsed, -reverted[exit].minElapsed],
      retreatToReversion: span(reverted, '399.1'),
      stairsToReversion: span(reverted, '406.0'),
      alertToReversion: span(reverted, '406.1'),
      dealToAnswer: span(game, '409.1'),
      answerToReport: span(relativeTimes(cut, '410.1'), '410.0'),
      preparationToHandover: span(relativeTimes(cut, '415.1'), '415.0'),
    }
  })
}
