import { deckCuts, relativeTimes } from './deck-timing.mjs'

// A charge of d seconds grants d seconds of protection followed by 100d
// seconds of forced Zetsu. None of those phases prevents walking.
// Compare release at the proclamation with immediate contact at 14:10.
export function auraWindows(graph, routes) {
  const exit = '420.3'
  const refs = [
    '398.1',
    '398.2',
    '399.1',
    '405.1',
    '405.4',
    '406.0',
    '406.1',
    '406.2',
    '406.3',
    '407.0',
    '409.0',
    '410.0',
    '410.1',
    '411.2',
    '411.4',
    '413.3',
    '413.5',
    '414.2',
    '415.5',
    '415.9',
    '415.10',
    '416.1',
    '417.1',
    '417.2',
    '417.3',
    '418.1',
    '418.2',
    '418.3',
    '419.0',
    '419.1',
    '419.2',
    '419.3',
    '419.4',
    '420.1',
  ]
  const deadline = 14 * 3600 + 30 * 60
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
    const oyster = relativeTimes(cut, 'oyster')
    const reverted = relativeTimes(cut, 'return')
    const [early, late] = elapsed['413.5']
    const charge = relativeTimes(cut, '413.5')['414.2'].minElapsed
    const lead = (seconds) => [lo - deadline - seconds, hi - deadline - seconds]
    const end = relativeTimes(cut, '419.0')
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      // Minimum whole seconds that leave the effect running past even the
      // latest possible exit. Protection has already ended for these doses.
      chargeAtProclamation: Math.floor(late / 101) + 1,
      chargeFrom1410: Math.floor(elapsed['414.2'][1] / 102) + 1,
      fullCharge: charge,
      zetsuLeftIfFull: [101 * charge - late, 101 * charge - early],
      entryAfterRelease: span(relativeTimes(cut, '417.2'), '413.5'),
      rihan: {
        order: lead(0),
        from1005: lead(routes['1005-1013'].fast),
        from1001: lead(routes['1001-1013'].fast),
      },
      // The transformation and reversion are internal graph points.
      // Compare with the last departure and with the alert, not the user.
      transformationToExit: [-oyster[exit].maxElapsed, -oyster[exit].minElapsed],
      reversionAfterRetreat: span(reverted, '399.1'),
      reversionAfterAlert: span(reverted, '406.1'),
      oysterToExit: [-reverted[exit].maxElapsed, -reverted[exit].minElapsed],
      casinoToReturn: span(relativeTimes(cut, '419.4'), '405.1'),
      // Compare scene starts only. The prince's estimate is not a stopwatch.
      shootingToRangeTest: span(end, '418.1'),
      departureToRangeTest: span(end, '418.3'),
      reserveMargin: elapsed['418.1'].map((t) => 228 * 60 - t).reverse(),
    }
  })
}
