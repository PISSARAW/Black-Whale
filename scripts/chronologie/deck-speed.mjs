import { deckCuts, relativeTimes } from './deck-timing.mjs'
import { propagate } from './constraints.mjs'

// Minimum common speed cap compatible with a single chronology. Travel may
// be slower on any leg. Do not mix the best gaps of different schedules.
export function speedWindows(graph, routes) {
  const exit = '420.3'
  const clocks = graph.clocks.filter(([, day]) => day === 12)
  const ids = new Set(clocks.map(([id]) => id))
  const edges = graph.edges.filter(([a, b]) => ids.has(a) && ids.has(b))
  const refs = [
    '414.1',
    '413.5',
    '415.5',
    '415.6',
    '415.8',
    '416.1',
    '416.3',
    '417.0',
    '417.1',
    '417.2',
    '417.3',
    '417.4',
    '418.2',
    '419.3',
    '420.2',
  ]
  const cm = (k) => Math.round(routes[k].metres * 100)
  return deckCuts(graph).cases.map(({ done, pending, lo, hi }) => {
    const cut = {
      clocks,
      edges: [...edges, ...done.map((k) => [k, exit, 0]), ...pending.map((k) => [exit, k, 1])],
    }
    const times = relativeTimes(cut, exit)
    const span = (t) => [t.minElapsed, t.maxElapsed]
    const elapsed = Object.fromEntries(refs.map((k) => [k, span(times[k])]))
    function threshold(gate, end, { fixedApproach = false, extra = 0 } = {}) {
      const first = '1001-' + gate,
        second = gate + '-cloison'
      function fits(speed) {
        const seconds = (k) => Math.ceil(cm(k) / speed)
        const rows = new Map(clocks.map(([id, day, lo, hi]) => [id, { day, lo, hi, why: '' }]))
        try {
          propagate(rows, [
            ...cut.edges,
            [
              '416.1',
              '416.3',
              49 + (fixedApproach ? routes['1004-VVIP'].fast : seconds('1004-VVIP')) + 24,
            ],
            // The 237 words exchanged en route can overlap the walk.
            [
              '417.0',
              '417.1',
              70 + (fixedApproach ? routes['1004-1001'].fast : seconds('1004-1001')) + 76,
            ],
            ['417.1', end, 25 + seconds(first)],
            // Only cost the known path to the bulkhead before the N3 meeting.
            ['417.1', '417.4', 25 + seconds(first) + seconds(second) + 118 + extra],
          ])
          return true
        } catch (e) {
          if (/^(Intervalle impossible|Cycle temporel incompatible)/.test(e.message)) return false
          throw e
        }
      }
      // Integer cm/s, round every travel time up to a whole second. Above
      // this bound even the longest leg already takes only one clock tick.
      let low = 0,
        high = Math.max(cm('1004-VVIP'), cm(first), cm(second))
      if (!fits(high)) return null
      while (high - low > 1) {
        const mid = Math.floor((high + low) / 2)
        if (fits(mid)) high = mid
        else low = mid
      }
      return high
    }
    const available = (key, delay = 0) => elapsed[key].map((t) => t - delay)
    const rihan = available('413.5', 900)
    const speed = (key, seconds) => (seconds > 0 ? Math.ceil(cm(key) / seconds) : null)
    const gates = Object.fromEntries(
      ['b', 'c'].map((g) => [
        g,
        {
          exit: threshold(g, exit),
          withdrawal: threshold(g, '419.3'),
          afterWalk: threshold(g, exit, { fixedApproach: true }),
          extra30: threshold(g, exit, { extra: 30 }),
        },
      ]),
    )
    const custody = span(relativeTimes(cut, '417.3')['417.2'])
    const flight = span(relativeTimes(cut, '413.5')['414.1']).map((t) => t - 57)
    // Optional detour through the mapped mafia suite, not a private staircase.
    const detour = Object.fromEntries(
      ['a', 'b', 'c'].map((g) => {
        const first = cm('1007-mafia'),
          second = cm('mafia-' + g)
        const required = flight.map((seconds) => {
          let v = Math.ceil((first + second) / seconds)
          while (Math.ceil(first / v) + Math.ceil(second / v) > seconds) v++
          return v
        })
        return [g, required]
      }),
    )
    const tyson = span(relativeTimes(cut, 'gathered')['415.6'])
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      gates,
      rihan,
      from1005: speed('1005-1013', rihan[1]),
      from1001: speed('1001-1013', rihan[1]),
      seiko: speed('1011-VVIP', elapsed['415.8'][1]),
      custody,
      flight,
      detour,
      tyson,
      danjinSlack: available('418.2', routes['1004-b'].walk + routes['b-justice'].walk),
    }
  })
}
