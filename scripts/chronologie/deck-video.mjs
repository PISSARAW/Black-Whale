import { deckCuts, relativeTimes } from './deck-timing.mjs'

// 395.0 dates playback. The corridor was recorded before this scene.
// Never date either filmed passage from the viewing or assume full coverage.
export function videoWindows(graph) {
  const exit = '420.3'
  const refs = [
    '395.0',
    '398.0',
    '398.3',
    '399.0',
    '399.1',
    '405.4',
    '407.0',
    '407.1',
    '410.0',
    '410.1',
    '417.5',
    '419.0',
    '419.1',
    '419.2',
    '419.3',
    '420.0',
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
    const sinceReview = relativeTimes(cut, '395.0')
    const afterReview = (k) => [-sinceReview[k].maxElapsed, -sinceReview[k].minElapsed]
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      inspection: afterReview('398.0'),
      sevenDoors: afterReview('398.3'),
      perigord: afterReview('399.0'),
      bille: afterReview('405.4'),
      missing: afterReview('407.0'),
      game: afterReview('407.1'),
      cornerToClosure: span(relativeTimes(cut, '419.3'), '419.2'),
      reportAfterExit: [-times['417.5'].maxElapsed, -times['417.5'].minElapsed],
    }
  })
}
