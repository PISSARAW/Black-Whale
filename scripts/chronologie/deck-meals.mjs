import { deckCuts, relativeTimes } from './deck-timing.mjs'

// Routine hours are comparison points, never mandatory scene times.
// An invitation, an order and an occupied dining room do not imply a meal.
export function mealWindows(graph) {
  const exit = '420.3'
  const refs = [
    '399.0',
    '405.4',
    '406.0',
    '409.0',
    '410.2',
    '411.4',
    '412.0',
    '413.3',
    '413.5',
    '414.3',
    '415.2',
    '415.3',
    '415.7',
    '415.10',
    '416.0',
    '416.1',
    '417.1',
    '417.2',
    '417.3',
    '417.4',
    '419.3',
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

    const assault = relativeTimes(cut, '416.0')
    const routineEnd = 15 * 3600
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      untilRoutineEnd: [routineEnd - hi, routineEnd - lo],
      sinceCoinHour: [lo - 13 * 3600, hi - 13 * 3600],
      proclamationToAssault: span(assault, '413.5'),
      massageToAssault: span(assault, '415.2'),
      detentionToAerosol: span(relativeTimes(cut, '417.1'), '417.3'),
      // They leave the dining room before the 229 words preceding the spray.
      diningExitLead: elapsed['417.1'][0] + Math.floor(229 / 3),
    }
  })
}
