import { deckCuts, relativeTimes } from './deck-timing.mjs'

// A shared activation locates the participants at that instant only.
// No radius or travel time is inferred from a crest or a remote effect.
export function symbiosisWindows(graph) {
  const exit = '420.3'
  const span = (t) => [t.minElapsed, t.maxElapsed]
  const gap = (first, last) => span(relativeTimes(graph, last)[first])
  const prior = {
    confrontationToArrow: gap('382.2', '382.3'),
    soloToLaunch: gap('383.0', '383.2'),
    launchToDoor: gap('383.2', '383.4'),
    doorToDouble: gap('383.4', '383.6'),
    meetingToTrials: gap('400.1', '400.2'),
  }
  const refs = [
    '404.2',
    '406.2',
    '407.0',
    '407.1',
    '409.1',
    '410.0',
    '410.2',
    '411.0',
    '411.2',
    '413.0',
    '413.1',
    '413.5',
    '414.2',
    '417.2',
    '417.3',
    '417.4',
    '419.3',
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
      processionToBurial: between('406.2', '413.0'),
      burialToArrow: between('413.0', '413.1'),
      callToArrow: between('411.0', '413.1'),
      arrowToDiscovery: between('413.1', '417.2'),
      arrowToExit: elapsed['413.1'],
      doubleToExit: elapsed['411.2'],
      exitToAudience: elapsed['410.2'].map((v) => -v).reverse(),
      kissToExit: elapsed['409.1'],
      answerToExit: elapsed['410.0'],
    }
  })
  return { prior, cases }
}
