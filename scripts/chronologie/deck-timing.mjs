import assert from 'node:assert/strict'

// Each directed arc bounds time(to) - time(from) from above. Two shortest
// paths give the tight elapsed interval, even when absolute windows overlap.
function paths(arcs, reverse, target) {
  const values = new Map([[target, 0]])
  for (let pass = 0; pass <= arcs.length; pass++) {
    let changed = false
    for (const [a, b, weight] of arcs) {
      const from = reverse ? b : a
      const to = reverse ? a : b
      const bound = (values.get(from) ?? Infinity) + weight
      if (bound >= (values.get(to) ?? Infinity)) continue
      values.set(to, bound)
      changed = true
    }
    if (!changed) return values
  }
  throw Error('Incompatible deck timing constraints')
}

function dayArcs(clocks, edges) {
  const ids = new Set(clocks.map(([id]) => id))
  const arcs = clocks.flatMap(([id, , lo, hi]) => [
    ['midnight', id, hi],
    [id, 'midnight', -lo],
  ])
  for (const [a, b, min = 0, max] of edges) {
    if (!ids.has(a) || !ids.has(b)) continue
    arcs.push([b, a, -min])
    if (Number.isFinite(max)) arcs.push([a, b, max])
  }
  return arcs
}

export function relativeTimes(graph, target) {
  const targetDay = graph.clocks.find(([id]) => id === target)?.[1]
  assert(targetDay != null, 'Unknown clock ' + target)
  const clocks = graph.clocks.filter(([, day]) => day === targetDay)
  const arcs = dayArcs(clocks, graph.edges)
  const forward = paths(arcs, false, target)
  const backward = paths(arcs, true, target)
  const result = {}
  for (const [id, , lo, hi] of clocks) {
    if (id !== 'gathered' && id !== 'escortReply' && !/^\d+\.\d+$/.test(id)) continue
    result[id] = { lo, hi, minElapsed: -forward.get(id), maxElapsed: backward.get(id) }
  }
  return result
}

export function deckTiming(graph) {
  const result = relativeTimes(graph, '420.3')
  assert.equal(result['417.3'].minElapsed, 32)
  assert.equal(result['410.2'].maxElapsed, -500)
  assert.equal(result['420.2'].maxElapsed, 300)
  return result
}

// Project the day-12 constraints onto the exit and events that can straddle it.
// Every added bound touches the exit, so any new simple negative cycle uses
// at most two such bounds. Pairwise distances suffice, including via midnight.
export function deckCuts(graph, timing = deckTiming(graph)) {
  const exit = '420.3'
  const ids = Object.keys(timing).filter(
    (id) => timing[id].minElapsed < 0 && timing[id].maxElapsed >= 0,
  )
  const distances = new Map(ids.map((id) => [id, relativeTimes(graph, id)]))
  const cases = []
  function visit(done, pending, [lo, hi]) {
    if (lo > hi) return
    const id = ids[done.length + pending.length]
    if (!id) {
      cases.push({ done, pending, lo, hi })
      return
    }
    // A simultaneous observation belongs to the completed side. The clock
    // uses integer seconds, so a pending observation is at least 1 s later.
    const delta = distances.get(id)
    if (pending.every((other) => delta[other].minElapsed <= -1))
      visit([...done, id], pending, [Math.max(lo, timing[id].lo), hi])
    if (done.every((other) => delta[other].maxElapsed >= 1))
      visit(done, [...pending, id], [lo, Math.min(hi, timing[id].hi - 1)])
  }
  visit([], [], [timing[exit].lo, timing[exit].hi])
  return { ids, cases }
}
