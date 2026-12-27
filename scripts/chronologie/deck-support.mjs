import { deckCuts, relativeTimes } from './deck-timing.mjs'

export function supportWindows(graph) {
  const exit = '420.3'
  const span = (t) => [t.minElapsed, t.maxElapsed]
  const gap = (first, last) => span(relativeTimes(graph, last)[first])
  const prior = {
    soloToLaunch: gap('383.0', '383.2'),
    lessonToCutaway: gap('388.0', '388.2'),
  }
  const refs =
    '399.0 399.1 407.1 410.0 411.5 413.3 414.1 414.2 414.3 415.7 415.9 416.1 416.3 417.2'.split(' ')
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
    const chargeToDiscovery = between('414.2', '417.2')
    // Hypothesis only. With d seconds of contact, protection ends at 2d.
    // Use whole seconds and exclude the instant of expiry.
    const chargeSeconds = chargeToDiscovery.map((t) => Math.floor(t / 2) + 1)
    const [min, max] = elapsed['415.9']
    return {
      done,
      pending,
      lo,
      hi,
      elapsed,
      contactAge: [elapsed['399.1'][0], elapsed['399.0'][1]],
      fightToGame: between('399.1', '407.1'),
      billToMeeting: between('411.5', '414.3'),
      bashoToReport: between('414.1', '415.7'),
      approachToBreach: between('416.1', '416.3'),
      chargeToDiscovery,
      chargeSeconds,
      massageWindow: max < 1800 ? 'excluded' : min >= 1800 ? 'enough' : 'partial',
    }
  })
  return { prior, cases }
}
