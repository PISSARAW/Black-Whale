import { deckCuts, relativeTimes } from './deck-timing.mjs'
import { panelDuration } from './timing-readings.mjs'

// Numeric aliases expose the local clocks to relativeTimes, without changing the source graph.
export function counterWindows(graph) {
  const span = (t) => [t.minElapsed, t.maxElapsed]
  const markers = ['shot', 'transfer', 'revival', 'queen', 'post', 'lounge', 'attack']
  const day2 = {
    ...graph,
    clocks: [
      ...graph.clocks,
      ...markers.map((_, i) => ['373.8' + i, 2, 0, 86399]),
      ['373.90', 2, 0, 86399],
      ['373.91', 2, 0, 86399],
    ],
    edges: [
      ...graph.edges,
      ...markers.map((id, i) => [id, '373.8' + i, 0, 0]),
      ['373.1', '373.90', ...panelDuration('373.1', 0, 3)],
      ['373.90', 'revival', ...panelDuration('373.1', 3, 16)],
      ['attack', '373.91', ...panelDuration('373.2', 27, 33)],
    ],
  }
  const gap = (a, b) => span(relativeTimes(day2, b)[a])
  const prior = {
    shotToCat: gap('373.80', '373.90'),
    catToRevival: gap('373.90', '373.82'),
    revivalToPost: gap('373.82', '373.84'),
    queenToPost: gap('373.83', '373.84'),
    postToLounge: gap('373.84', '373.85'),
    postToAttack: gap('373.84', '373.86'),
    attackToRestraint: gap('373.86', '373.91'),
  }
  const exit = '420.3',
    departure = '416.90'
  const refs =
    '413.1 413.5 415.2 416.0 416.1 416.2 416.3 417.1 417.2 417.3 417.4 417.5 418.1 419.1 420.2'.split(
      ' ',
    )
  const cases = deckCuts(graph).cases.map(({ done, pending, lo, hi }) => {
    // replay61: 148 words in room 302, then a report while walking, then 74 words in 1004.
    const cut = {
      ...graph,
      clocks: [...graph.clocks, [departure, 12, 0, 86399]],
      edges: [
        ...graph.edges,
        ...done.map((id) => [id, exit, 0]),
        ...pending.map((id) => [exit, id, 1]),
        ['416.1', departure, 49, 74],
        [departure, '416.3', 17 + 24, 87 + 37 + 60],
      ],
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
      orderToSacrifice: between('416.0', '416.1'),
      attendantsAge: [elapsed['416.1'][0], elapsed['416.0'][1]],
      exposureAge: [times[departure].minElapsed, elapsed['416.1'][1]],
      departureAge: span(times[departure]),
      departureToShot: between(departure, '416.3'),
      discoveryToSacrifice: between('417.2', '416.1'),
      discoveryToDeparture: between('417.2', departure),
      departureToDining: between(departure, '417.3'),
      departureToReport: between(departure, '417.4'),
      sacrificeToVision: between('416.1', '420.2'),
    }
  })
  return { prior, cases }
}
