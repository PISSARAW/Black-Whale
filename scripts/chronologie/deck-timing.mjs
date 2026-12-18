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

export function relativeTimes(graph, target) {
  const clocks = graph.clocks.filter(([, day]) => day === 12)
  const ids = new Set(clocks.map(([id]) => id))
  const arcs = clocks.flatMap(([id, , lo, hi]) => [
    ['midnight', id, hi],
    [id, 'midnight', -lo],
  ])
  for (const [a, b, min = 0, max] of graph.edges) {
    if (!ids.has(a) || !ids.has(b)) continue
    arcs.push([b, a, -min])
    if (Number.isFinite(max)) arcs.push([a, b, max])
  }
  const forward = paths(arcs, false, target)
  const backward = paths(arcs, true, target)
  const result = {}
  for (const [id, , lo, hi] of clocks) {
    if (id !== 'gathered' && !/^\d+\.\d+$/.test(id)) continue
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
