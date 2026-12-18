import { panelDuration } from './timing-readings.mjs'
import { deckCuts, relativeTimes } from './deck-timing.mjs'

export function defenseWindows(graph, routes) {
  const exit = '420.3'
  const span = (t) => [t.minElapsed, t.maxElapsed]
  const prior = {
    shieldToArrow: span(relativeTimes(graph, '382.3')['382.2']),
    ambushToSearch: span(relativeTimes(graph, '392.0')['391.0']),
  }
  const refs =
    '399.0 399.1 405.4 407.1 410.0 412.0 414.2 415.5 415.9 417.1 417.2 417.3 417.4 419.3'.split(' ')
  // Local nodes mark the start of the sword attack, its end,
  // the end of the crossing and the end of the retreat (vol. 38, pp. 179–186).
  const markers = ['399.90', '399.91', '399.92', '399.93']
  const segments = [
    ['399.0', markers[0], ...panelDuration('399.0', 0, 21)],
    [markers[0], markers[1], ...panelDuration('399.0', 21, 22)],
    [markers[1], '399.1', ...panelDuration('399.0', 22)],
    ['399.1', markers[2], ...panelDuration('399.1', 0, 2)],
    [markers[2], markers[3], ...panelDuration('399.1', 2, 4)],
    [markers[3], '400.0', ...panelDuration('399.1', 4)],
  ]
  const cases = deckCuts(graph).cases.map(({ done, pending, lo, hi }) => {
    const cut = {
      ...graph,
      clocks: [...graph.clocks, ...markers.map((k) => [k, 12, 0, 86399])],
      edges: [
        ...graph.edges,
        ...segments,
        ...done.map((k) => [k, exit, 0]),
        ...pending.map((k) => [exit, k, 1]),
      ],
    }
    const times = relativeTimes(cut, exit)
    const elapsed = Object.fromEntries(refs.map((k) => [k, span(times[k])]))
    const gap = (a, b) => span(relativeTimes(cut, b)[a])
    // Charge starts at 414.2. Even if contact lasts until discovery D,
    // the remaining protection at T is at most (D-start) - (T-D).
    // In a difference graph the latest D and shortest D→T are compatible:
    // both are shortest-path bounds from D (start is fixed).
    const charge = gap('414.2', '417.2')
    const margin = (t) => {
      const delay = gap('417.2', t)
      return [charge[0] - delay[1], charge[1] - delay[0]]
    }
    const threshold = (route) => [lo, hi].map((t) => t - 14.5 * 3600 - routes[route].fast)
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      charge,
      dining: margin('417.3'),
      report: margin('417.4'),
      deck: margin(exit),
      bladeToRestraint: gap(markers[0], '399.1'),
      retreat: gap(markers[2], markers[3]),
      bladeAge: [times[markers[1]].minElapsed, times[markers[0]].maxElapsed],
      fightToExpulsion: gap('399.0', '399.1'),
      expulsionToProcessing: gap('399.1', '405.4'),
      refusalToOrder: gap('415.9', '415.5'),
      from1005: threshold('1005-1013'),
      from1001: threshold('1001-1013'),
    }
  })
  return { prior, cases }
}
