import { deckCuts, relativeTimes } from './deck-timing.mjs'

// A margin to the deck scene is not a guarantee of access to B.
// 418.2 is a latest departure benchmark, not an observed departure clock.
export function custodyWindows(graph, routes) {
  const exit = '420.3'
  const anchors = [
    '410.2',
    '412.2',
    '413.2',
    '413.4',
    '415.3',
    '415.7',
    '415.10',
    '416.3',
    '417.0',
    '417.1',
    '417.2',
    '417.3',
    '417.4',
    '418.2',
    '418.3',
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
    const elapsed = Object.fromEntries(
      anchors.map((k) => [k, [times[k].minElapsed, times[k].maxElapsed]]),
    )
    const dining = relativeTimes(cut, '417.3')
    const arrival = Object.fromEntries(
      ['415.3', '417.2'].map((k) => [k, [dining[k].minElapsed, dining[k].maxElapsed]]),
    )
    const transfer = Object.fromEntries(
      ['walk', 'fast'].map((pace) => {
        const margin = (k, delay, ...legs) =>
          elapsed[k].map((t) => t - delay - legs.reduce((s, l) => s + routes[l][pace], 0))
        return [
          pace,
          {
            direct: margin('418.2', 0, '1004-b', 'b-justice'),
            // Counterfactual: already in 1001 and leaving with Benjamin after his speech.
            grouped: margin('417.1', 25, '1001-b', 'b-justice'),
            // A report, not a sighting at the VVIP corridor.
            bosses: margin('417.4', 0, 'VVIP-b', 'b-justice'),
            coventoba: arrival['415.3'].map((t) => t - routes['1003-1001'][pace]),
            balsamilco: arrival['417.2'].map((t) => t - routes['1009-1001'][pace]),
          },
        ]
      }),
    )
    // The dining room is vacated before the 229-word speech, not necessarily
    // at its start. This is only a lower bound on time since leaving that room.
    const diningExitLead = elapsed['417.1'][0] + Math.floor(229 / 3)
    return { done, pending, lo, hi, elapsed, arrival, transfer, diningExitLead }
  })
}
