// Each edge means min <= time(b) - time(a) <= max, in seconds.
// Only connect scenes sharing a voyage day. Never infer an edge from page order.
export function propagate(rows, edges) {
  const arcs = edges.flatMap(([a, b, min = 0, max = Infinity]) => [
    [a, b, min],
    [b, a, -max],
  ])
  // The viewer embeds propagate.toString(), so its helpers must be local.
  function applyArc([a, b, delay]) {
    let changed = false
    const left = rows.get(a),
      right = rows.get(b)
    if (!left?.day || left.day !== right?.day) throw Error('Jour incompatible ' + a + ' / ' + b)
    for (const [target, key, value, source] of [
      [right, 'lo', left.lo + delay, a],
      [left, 'hi', right.hi - delay, b],
    ]) {
      if (key === 'lo' ? value <= target.lo : value >= target.hi) continue
      target[key] = value
      if (target.lo > target.hi) throw Error('Intervalle impossible ' + a + ' / ' + b)
      target.why +=
        ' Borne ' + (key === 'lo' ? 'basse' : 'haute') + ' déduite de la scène ' + source + '.'
      target.basis = 'Déduction'
      changed = true
    }
    return changed
  }

  for (let pass = 0; pass <= rows.size; pass++) {
    let changed = false
    for (const arc of arcs) if (applyArc(arc)) changed = true
    if (!changed) return
  }
  throw Error('Cycle temporel incompatible')
}
