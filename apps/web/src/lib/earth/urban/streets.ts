import { around, center, x, y, type Site } from './site'
export type Street = { a: number; b: number; main: boolean }
export function cost(s: Site, a: number, b: number) {
  const u = s.relief[a]!,
    v = s.relief[b]!
  if (Math.min(u, v) < 0 || Math.abs(u - v) > 6) return Infinity
  return 1 + Math.abs(u - v) ** 2 * 0.26
}
// Shortest-path tree from the civic centre. Additional cross streets form loops.
function paths(s: Site) {
  const open = new Set(s.relief.map((_, i) => i))
  const d = s.relief.map(() => Infinity),
    parent = s.relief.map(() => -1)
  d[center] = 0
  while (open.size) {
    let a = -1
    for (const i of open) if (d[i]! < (d[a] ?? Infinity)) a = i
    if (a < 0) break
    open.delete(a)
    for (const b of around(a)) {
      const alt = d[a]! + cost(s, a, b)
      if (alt < d[b]!) {
        d[b] = alt
        parent[b] = a
      }
    }
  }
  return { d, parent }
}
export function streets(s: Site) {
  const { parent } = paths(s)
  const links = new Map<string, Street>()
  function add(u: number, v: number, main: boolean) {
    const a = Math.min(u, v),
      b = Math.max(u, v),
      key = a + '-' + b
    if (!links.has(key) || main) links.set(key, { a, b, main })
  }
  for (let i = 0; i < parent.length; i++) {
    if (parent[i] === -1) continue
    const radius = Math.hypot(x(i) - 5, y(i) - 5)
    if (radius > 4 + s.random(i) * 2) continue
    for (let j = i; j !== center; j = parent[j]!) add(j, parent[j]!, radius > 5.3)
  }
  const nodes = new Set([...links.values()].flatMap((l) => [l.a, l.b]))
  if (s.village) return [...links.values()]
  for (const a of nodes)
    for (const b of around(a)) {
      if (nodes.has(b) && connect(s, a, b)) add(a, b, false)
    }
  return [...links.values()]
}
function connect(s: Site, a: number, b: number) {
  return cost(s, a, b) <= 3.4 && s.random(a * 131 + b) < 0.68
}
