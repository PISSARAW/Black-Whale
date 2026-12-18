import { relativeTimes, deckCuts } from './deck-timing.mjs'
import { propagate } from './constraints.mjs'

// A withdrawal sighting is an upper bound on the last crossing. B and C
// share only the exterior-deck observation, not the clock of the A sighting.
export function gateWindows(graph, routes) {
  const exit = '420.3'
  const { cases } = deckCuts(graph)
  const ids = ['417.1', '417.4', '418.2', '414.1', '413.5', '409.0', '419.3', exit]
  const clocks = graph.clocks.filter(([, day]) => day === 12)
  const included = new Set(clocks.map(([id]) => id))
  const edges = graph.edges.filter(([a, b]) => included.has(a) && included.has(b))
  const approach = 49 + routes['1004-VVIP'].fast + 24
  function project(cut, direct) {
    const order = [
      ...cut.done.map((id) => [id, exit, 0]),
      ...cut.pending.map((id) => [exit, id, 1]),
    ]
    if (direct) order.push(['416.1', '416.3', approach])
    const combined = [...edges, ...order]
    const rows = new Map(clocks.map(([id, day, lo, hi]) => [id, { day, lo, hi, why: '' }]))
    propagate(rows, combined)
    const g = { clocks, edges: combined }
    const atExit = relativeTimes(g, exit)
    const ranges = Object.fromEntries(
      ids.map((id) => {
        const { lo, hi } = rows.get(id)
        const { minElapsed, maxElapsed } = atExit[id]
        return [id, { lo, hi, minElapsed, maxElapsed }]
      }),
    )
    const gaps = {}
    for (const end of ['413.5', '409.0', '419.3', exit]) {
      const delta = relativeTimes(g, end)
      for (const start of ['417.1', '417.4', '418.2', '414.1']) {
        const { minElapsed, maxElapsed } = delta[start]
        gaps[start + '/' + end] = [minElapsed, maxElapsed]
      }
    }
    return { ranges, gaps }
  }
  const tests = {}
  for (const gate of ['a', 'b', 'c']) {
    const deadline = gate === 'a' ? '419.3' : exit
    function add(name, { start, end, delay }, legs) {
      const metres = legs.reduce((m, key) => m + routes[key].metres, 0)
      const fast = legs.reduce((s, k) => s + routes[k].fast, 0)
      const walk = legs.reduce((s, k) => s + routes[k].walk, 0)
      tests[name + '-' + gate] = {
        gate,
        start,
        end,
        delay,
        legs,
        fast,
        walk,
        metres: Math.round(metres * 100) / 100,
      }
    }
    add('palier', { start: '417.1', end: deadline, delay: 25 }, ['1001-' + gate])
    add('cloison', { start: '417.1', end: '409.0', delay: 25 }, ['1001-' + gate, gate + '-cloison'])
    add('fuite', { start: '414.1', end: '413.5', delay: 57 }, ['1007-' + gate])
    if (gate !== 'a') {
      add('retrait', { start: '417.1', end: '419.3', delay: 25 }, ['1001-' + gate])
      add('danjin', { start: '418.2', end: deadline, delay: 0 }, ['1004-' + gate])
      add('chefs', { start: '417.4', end: deadline, delay: 0 }, ['VVIP-' + gate])
    }
  }
  return {
    tests,
    cases: cases.map((c) => ({
      done: c.done,
      pending: c.pending,
      base: project(c, false),
      direct: project(c, true),
    })),
  }
}
