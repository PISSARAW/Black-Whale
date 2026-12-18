import { propagate } from './constraints.mjs'
import { deckCuts } from './deck-timing.mjs'

// Retain the joint assignment, even when two assignments project onto the same
// exit seconds. An extra edge is a hypothesis, never an observed journey.
export function travelWindows(graph, routes) {
  const { cases } = deckCuts(graph)
  const clocks = graph.clocks.filter(([, day]) => day === 12)
  const ids = new Set(clocks.map(([id]) => id))
  const edges = graph.edges.filter(([a, b]) => ids.has(a) && ids.has(b))
  const exit = '420.3'
  function window(extra) {
    const rows = new Map(clocks.map(([id, day, lo, hi]) => [id, { day, lo, hi, why: '' }]))
    try {
      propagate(rows, [...edges, ...extra])
    } catch (error) {
      if (/^(Intervalle impossible|Cycle temporel incompatible)/.test(error.message)) return null
      throw error
    }
    const { lo, hi } = rows.get(exit)
    return [lo, hi]
  }
  const tests = {}
  function leg(key, start, route, delay = 0, deadline = exit) {
    for (const pace of ['fast', 'walk']) {
      const seconds = delay + route.reduce((t, k) => t + routes[k][pace], 0)
      tests[key + '-' + pace] = { start, route, seconds, deadline, delay }
    }
  }
  for (const gate of ['b', 'c']) {
    // 75 words after spraying at up to three words per second.
    leg('escorte-' + gate, '417.1', ['1001-' + gate], 25)
    leg('cloison-' + gate, '417.1', ['1001-' + gate, gate + '-cloison'], 25)
    leg('retrait-' + gate, '417.1', ['1001-' + gate], 25, '419.3')
    leg('danjin-' + gate, '418.2', ['1004-' + gate, gate + '-justice'])
    leg('chefs-' + gate, '417.4', ['VVIP-' + gate, gate + '-justice'])
  }
  leg('seiko', '415.8', ['1011-VVIP'])
  leg('tyson', '415.6', ['1006-1001'], 0, 'gathered')
  leg('tubeppa', '415.5', ['1005-1001'], 92, 'gathered')
  leg('yushohi', '417.2', ['1009-1001'])
  leg('rihan5', '413.5', ['1005-1013'], 900)
  leg('rihan1', '413.5', ['1001-1013'], 900)
  for (const dest of ['mafia', 'VVIP', 'a', 'b', 'c'])
    leg('luzurus-' + dest, '414.1', ['1007-' + dest], 57, '413.5')
  leg('soins', '416.1', ['1002-VVIP'])
  leg('garde', '415.7', ['1007-1009'])
  leg('tribunal', '412.2', ['cellule-cour'])
  leg('protection', '411.2', ['N2-protection'])
  for (const dest of ['1003', '1011', '1013', '1007', 'poste', '1010', 'reines'])
    leg('cours-' + dest, '411.4', ['1014-' + dest], 3600)
  const approach = ['416.1', '416.3', 49 + routes['1004-VVIP'].fast + 24]
  const results = cases.map(({ done, pending, lo, hi }) => {
    const order = [...done.map((id) => [id, exit, 0]), ...pending.map((id) => [exit, id, 1])]
    const direct = window([...order, approach])
    const legs = {}
    for (const [key, { start, deadline, seconds }] of Object.entries(tests)) {
      // Can the interval accommodate this trip? Can it also be too short?
      const fits = window([...order, [start, deadline, seconds]])
      const short = window([...order, [deadline, start, 1 - seconds]])
      legs[key] = { fits, short }
    }
    const via = {}
    for (const gate of ['b', 'c']) {
      const leg = tests['retrait-' + gate + '-fast']
      via[gate] = window([...order, approach, [leg.start, leg.deadline, leg.seconds]])
    }
    return { done, pending, lo, hi, direct, via, legs }
  })
  return { tests, cases: results }
}
