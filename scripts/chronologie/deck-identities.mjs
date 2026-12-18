import { deckCuts, relativeTimes } from './deck-timing.mjs'

// The clock constrains the observation, not the duration of a disguise
// or the identity of the mind occupying an observed body.
export function identityWindows(graph) {
  const exit = '420.3'
  const anchors = [
    '405.1',
    '411.2',
    '411.4',
    '412.0',
    '413.0',
    '413.1',
    '414.3',
    '415.0',
    '415.10',
    '417.1',
    '417.2',
    '417.3',
    '417.4',
    '418.2',
    '418.3',
    '419.0',
    '419.2',
    '420.1',
    '420.2',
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
    const elapsed = Object.fromEntries(
      anchors.map((k) => [k, [times[k].minElapsed, times[k].maxElapsed]]),
    )
    const casino = relativeTimes(cut, '420.1')['405.1']
    const afterSpeech = elapsed['417.1'].map((t) => t - 25)
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      afterSpeech,
      casinoGap: [casino.minElapsed, casino.maxElapsed],
    }
  })
}
