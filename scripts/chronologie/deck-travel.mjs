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
  function leg(key, { start, delay = 0, deadline = exit }, route) {
    for (const pace of ['fast', 'walk']) {
      const seconds = delay + route.reduce((t, k) => t + routes[k][pace], 0)
      tests[key + '-' + pace] = { start, route, seconds, deadline, delay }
    }
  }
  for (const gate of ['b', 'c']) {
    // 75 words after spraying at up to three words per second.
    leg('escorte-' + gate, { start: '417.1', delay: 25 }, ['1001-' + gate])
    leg('cloison-' + gate, { start: '417.1', delay: 25 }, ['1001-' + gate, gate + '-cloison'])
    leg('retrait-' + gate, { start: '417.1', delay: 25, deadline: '419.3' }, ['1001-' + gate])
    leg('danjin-' + gate, { start: '418.2' }, ['1004-' + gate, gate + '-justice'])
    leg('chefs-' + gate, { start: '417.4' }, ['VVIP-' + gate, gate + '-justice'])
  }
  leg('seiko', { start: '415.8' }, ['1011-VVIP'])
  leg('tyson', { start: '415.6', delay: 0, deadline: 'gathered' }, ['1006-1001'])
  leg('tubeppa', { start: '415.5', delay: 92, deadline: 'gathered' }, ['1005-1001'])
  leg('yushohi', { start: '417.2' }, ['1009-1001'])
  leg('rihan5', { start: '413.5', delay: 900 }, ['1005-1013'])
  leg('rihan1', { start: '413.5', delay: 900 }, ['1001-1013'])
  for (const dest of ['mafia', 'VVIP', 'a', 'b', 'c'])
    leg('luzurus-' + dest, { start: '414.1', delay: 57, deadline: '413.5' }, ['1007-' + dest])
  leg('soins', { start: '416.1' }, ['1002-VVIP'])
  leg('garde', { start: '415.7' }, ['1007-1009'])
  leg('tribunal', { start: '412.2' }, ['cellule-cour'])
  leg('protection', { start: '411.2' }, ['N2-protection'])
  for (const dest of ['1003', '1011', '1013', '1007', 'poste', '1010', 'reines'])
    leg('cours-' + dest, { start: '411.4', delay: 3600 }, ['1014-' + dest])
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
