import { deckCuts, relativeTimes } from './deck-timing.mjs'
import { panelDuration } from './timing-readings.mjs'

// A drop is explicitly involved in the first detection. Keeping it active until
// the later confrontation is a separate no-renewal assumption in review170.
export function automaticWindows(graph) {
  const span = (t) => [t.minElapsed, t.maxElapsed]
  const history = (target, seconds) => {
    const g = {
      ...graph,
      edges: [
        ...graph.edges.filter(([a, b]) => a !== 'blood' || b !== '405.2'),
        ['blood', target, 0, seconds],
      ],
    }
    const since = relativeTimes(g, 'blood')
    const age = (k) => [-since[k].maxElapsed, -since[k].minElapsed]
    return {
      hanal: age('392.0'),
      double: age('392.1'),
      flashback: age('405.2'),
      cinema: age('393.1'),
    }
  }
  const prior = {
    first30: history('392.0', 1800),
    first40: history('392.0', 2400),
    continued: history('405.2', 2400),
  }
  const exit = '420.3'
  const refs =
    '398.2 399.0 399.1 400.0 405.4 406.1 407.1 408.0 409.1 409.0 410.0 410.1 413.5 417.4 419.3'.split(
      ' ',
    )
  const cases = deckCuts(graph).cases.map(({ done, pending, lo, hi }) => {
    const cut = {
      ...graph,
      clocks: [...graph.clocks, ['399.95', 12, 0, 86399]],
      edges: [
        ...graph.edges,
        ...done.map((id) => [id, exit, 0]),
        ...pending.map((id) => [exit, id, 1]),
        ['399.1', '399.95', ...panelDuration('399.1', 0, 2)],
        ['399.95', 'case-399.1', ...panelDuration('399.1', 2, 5)],
      ],
    }
    const times = relativeTimes(cut, exit)
    const elapsed = Object.fromEntries(refs.map((k) => [k, span(times[k])]))
    const gap = (a, b) => span(relativeTimes(cut, b)[a])
    const afterReturn = (k) =>
      gap(k, 'return')
        .reverse()
        .map((t) => -t)
    // Bound the suspected mark by the kiss and the later deduction, never by the yes.
    const bracket = (target) => [gap('409.0', target)[0], gap('409.1', target)[1]]
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      markAge: bracket(exit),
      markToReport: bracket('410.1'),
      markToAnswer: bracket('410.0'),
      expulsionToReport: gap('399.95', '410.1'),
      expulsionToGame: gap('399.95', '407.1'),
      reversionToReport: afterReturn('410.1'),
      reversionToGame: afterReturn('407.1'),
      reportToLock: gap('410.1', '419.3'),
      reportToRelay: gap('410.1', '417.4'),
    }
  })
  return { prior, cases }
}
