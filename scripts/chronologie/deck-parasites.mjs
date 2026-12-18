import { deckCuts, relativeTimes } from './deck-timing.mjs'

// A gap between scenes is not the lifetime of a parasite or a journey by its owner.
export function parasiteWindows(graph) {
  const exit = '420.3'
  const span = (t) => [t.minElapsed, t.maxElapsed]
  const gap = (first, last) => span(relativeTimes(graph, last)[first])
  const prior = {
    attackToChain: gap('360.1', '361.0'),
    dollToPanic: gap('369.5', '370.0'),
    panicToBite: gap('370.0', '370.1'),
    biteToDiscovery: gap('370.1', '370.2'),
    discoveryToClass: gap('370.2', '371.0'),
  }
  // Day 5 and day 8 are independent of the day 12 cuts. Predator's restriction
  // concerns Rihan, not Koroabde. Its expiry does not mark a change of guard.
  const clock = (key) => graph.clocks.find(([id]) => id === key)
  const [, startDay, startLo, startHi] = clock('381.2')
  const [, endDay, endLo, endHi] = clock('382.4')
  const delta = (endDay - startDay) * 86400 - 48 * 3600
  prior.afterPredatorRestriction = [delta + endLo - startHi, delta + endHi - startLo]
  const refs = [
    '411.2',
    '411.4',
    '411.5',
    '412.0',
    '413.0',
    '413.1',
    '413.5',
    '415.3',
    '415.4',
    '415.5',
    '415.6',
    '415.9',
    '415.10',
    '417.1',
    '417.2',
    '417.3',
    '418.2',
    '418.3',
    '419.2',
    '420.1',
    'gathered',
  ]
  const cases = deckCuts(graph).cases.map(({ done, pending, lo, hi }) => {
    const cut = {
      ...graph,
      edges: [
        ...graph.edges,
        ...done.map((id) => [id, exit, 0]),
        ...pending.map((id) => [exit, id, 1]),
      ],
    }
    const atExit = relativeTimes(cut, exit)
    const elapsed = Object.fromEntries(refs.map((id) => [id, span(atExit[id])]))
    const between = (a, b) => span(relativeTimes(cut, b)[a])
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      tysonToSpray: between('415.6', '417.1'),
      coinToGathering: between('415.3', 'gathered'),
      checkToCasino: between('418.2', '420.1'),
      departureToExit: elapsed['418.3'],
      nurseryToExit: elapsed['415.10'],
      postponedToExit: elapsed['412.0'],
      burialToDiscovery: between('413.0', '417.2'),
      barrierToExit: elapsed['415.9'],
    }
  })
  return { prior, cases }
}
