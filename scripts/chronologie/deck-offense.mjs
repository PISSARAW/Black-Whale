import { panelDuration } from './timing-readings.mjs'
import { deckCuts, relativeTimes } from './deck-timing.mjs'

// Local panel boundaries only. Never publish them as observed ship times.
export function offenseWindows(graph) {
  const clocks = [...graph.clocks],
    edges = [...graph.edges]
  function segment(scene, [from, to], [first, end]) {
    const [, day] = clocks.find(([id]) => id === scene)
    if (!clocks.some(([k]) => k === to)) clocks.push([to, day, 0, 86399])
    edges.push([from, to, ...panelDuration(scene, first, end)])
  }
  segment('390.4', ['390.4', '390.80'], [0, 8])
  segment('390.4', ['390.80', '390.81'], [8, 12])
  segment('390.4', ['390.81', '390.82'], [12])
  segment('390.5', ['390.5', '390.83'], [0, 11])
  segment('390.5', ['390.83', '390.84'], [11, 12])
  // The soldiers' guns fire after the trio regroups and before the next search.
  edges.push(['390.82', '390.83', 0], ['390.84', '391.0', 0], ['390.84', '391.1', 0])
  segment('392.0', ['392.0', '392.80'], [0, 7])
  segment('392.1', ['392.1', '392.81'], [0, 6])
  segment('392.1', ['392.81', '392.82'], [6, 8])
  edges.push(['392.80', '392.1', 0], ['392.82', '405.2', 0])
  segment('394.1', ['394.1', '394.80'], [0, 4])
  segment('394.1', ['394.80', 'case-394.1'], [4, 5])
  // Vol. 38 pp. 173–184. The broken tip already has a clock in review170.
  segment('399.0', ['399.0', '399.80'], [0, 11])
  segment('399.0', ['399.80', 'case-399.0'], [11, 14])
  segment('399.0', ['case-399.0', '399.81'], [14, 16])
  segment('399.0', ['399.81', '399.82'], [16, 21])
  segment('399.0', ['399.82', '399.1'], [21])
  const g = { ...graph, clocks, edges }
  const span = (t) => [t.minElapsed, t.maxElapsed]
  const gap = (a, b) => span(relativeTimes(g, b)[a])
  const prior = {
    bloodToPunch: gap('390.80', '390.81'),
    punchToShots: gap('390.81', '390.84'),
    shotsToSearch: gap('390.84', '391.1'),
    hanalToDouble: gap('392.80', '392.81'),
    counterToFlashback: gap('392.82', '405.2'),
    doorToStab: gap('394.1', '394.80'),
  }
  const exit = '420.3'
  const refs =
    '399.0 399.1 405.4 410.0 413.1 413.4 414.2 416.3 417.1 417.2 417.3 417.4 419.0 419.1 419.2 419.3 419.4 420.0 420.1 420.2'.split(
      ' ',
    )
  const cases = deckCuts(graph).cases.map(({ done, pending, lo, hi }) => {
    const cut = {
      ...g,
      edges: [...edges, ...done.map((k) => [k, exit, 0]), ...pending.map((k) => [exit, k, 1])],
    }
    const times = relativeTimes(cut, exit)
    const elapsed = Object.fromEntries(refs.map((k) => [k, span(times[k])]))
    const between = (a, b) => span(relativeTimes(cut, b)[a])
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      first: span(times['399.80']),
      second: span(times['399.81']),
      blade: span(times['399.82']),
      knives: between('399.80', '399.81'),
      knifeToSword: between('399.81', '399.82'),
      arrowToShots: between('413.1', '419.1'),
      shotsToPatrol: between('419.1', '420.0'),
      cornerToReport: between('419.2', '417.4'),
      cornerToSpray: between('419.2', '417.1'),
      shotsToEncounter: between('419.1', '420.1'),
    }
  })
  return { prior, cases }
}
