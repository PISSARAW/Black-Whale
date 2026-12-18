// Run from the repository root with tsx. Distances are schematic, not canonical.
import { theShip } from '../../apps/web/src/lib/tour/blueprint'
import { gangwayPaths } from '../../apps/web/src/lib/tour/gangwayNavigation'
import { pointInPolygon, closestPointOnSegment } from '../../apps/web/src/lib/tour/geometry-math'
import type { Vec2 } from '../../apps/web/src/lib/tour/types'
import { graph170 } from './build.mjs'
import { relativeTimes } from './deck-timing.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const ship = theShip()
const rooms = new Map<string, number[]>(),
  points: Vec2[] = []
type Edge = { to: number; m: number; via: string }
const adj: Edge[][] = []
function node(at: Vec2, ...ids: string[]) {
  const n = points.push(at) - 1
  adj.push([])
  for (const id of ids) rooms.set(id, [...(rooms.get(id) ?? []), n])
  return n
}
function join(a: number, b: number, { m, via }: Omit<Edge, 'to'>) {
  adj[a]!.push({ to: b, m, via })
  adj[b]!.push({ to: a, m, via })
}
for (const plan of ship.plans.values())
  for (const { a, b, start, end } of plan.doorways)
    node([(start[0] + end[0]) / 2, (start[1] + end[1]) / 2], a, b)
for (const g of gangwayPaths(ship)) {
  const end = node(g.from, g.link.from)
  rooms.set('landing:' + g.link.from, [end])
  join(end, node(g.to, g.link.to), { m: g.length, via: g.link.to })
}
node([84, -19], 'tier-1-jail-block-hall') // bend of the L-shaped passage

const allowed = new Set([
  'tier-1-vvip-recreation-hall',
  'tier-1-princes-quarters-gate',
  'tier-1-banquet-hall',
  'tier-1-banquet-hall-vestibule',
  'tier-1-casino-void',
  'tier-2-bulkhead',
])
for (const [id, nodes] of rooms) {
  if (id.startsWith('landing:')) continue
  const s = ship.spaces.get(id)!
  if (s.category !== 'corridor' && !allowed.has(id)) continue
  for (const a of nodes)
    for (const b of nodes)
      if (a < b) {
        const [x, y] = points[a]!,
          [u, v] = points[b]!,
          m = Math.hypot(u - x, v - y)
        // Skip chords outside a concave passage. No shortcut through an apartment.
        const steps = Math.ceil(m * 10)
        let inside = true
        for (let i = 1; i < steps; i++) {
          const q: Vec2 = [x + ((u - x) * i) / steps, y + ((v - y) * i) / steps]
          if (
            !pointInPolygon(q, s.footprint) &&
            !s.footprint.some((v, j) => {
              const [cx, cy] = closestPointOnSegment(
                q,
                v,
                s.footprint[(j + 1) % s.footprint.length]!,
              )
              return Math.hypot(cx - q[0], cy - q[1]) < 1e-6
            })
          ) {
            inside = false
            break
          }
        }
        if (inside) join(a, b, { m, via: id })
      }
}
function route(from: string, to: string, bridge = '') {
  const start = rooms.get(from)!,
    targets = rooms.get(to)!
  assert(start && targets, from + ' → ' + to)
  const best = new Map(start.map((n) => [n, 0])),
    pending = new Set(start),
    previous = new Map<number, [number, string]>()
  while (pending.size) {
    const n = [...pending].reduce((a, b) => (best.get(a)! < best.get(b)! ? a : b))
    pending.delete(n)
    if (targets.includes(n)) {
      const path = [to]
      let i = n
      while (previous.has(i)) {
        const [p, id] = previous.get(i)!
        path.unshift(id)
        i = p
      }
      const m = Math.round(best.get(n)! * 100) / 100
      return {
        from,
        to,
        metres: m,
        fast: Math.ceil(m / 2),
        walk: Math.ceil(m),
        path: [from, ...path].filter((v, i, list) => !i || v !== list[i - 1]),
      }
    }
    for (const e of adj[n]!) {
      if (
        e.via.includes('-route-') &&
        e.via.endsWith('-landing') &&
        e.via !== 'tier-1-route-' + bridge + '-landing'
      )
        continue
      const d = best.get(n)! + e.m
      if (d >= (best.get(e.to) ?? Infinity)) continue
      best.set(e.to, d)
      previous.set(e.to, [n, e.via])
      pending.add(e.to)
    }
  }
  return null
}
const room = (n: number) => 'tier-1-royal-residential-sector-room-' + n
const vvip = 'tier-1-vvip-corridor',
  justice = 'tier-2-ministry-of-justice',
  king = 'tier-1-king-living-quarters',
  bulk = 'tier-2-bulkhead'
const pairs: Record<string, [string, string, string?]> = {}
for (const [a, b] of [
  [1004, 1001],
  [1005, 1001],
  [1006, 1001],
  [1003, 1001],
  [1009, 1001],
  [1005, 1013],
  [1001, 1013],
  [1007, 1009],
  [1014, 1007],
  [1014, 1013],
  [1014, 1003],
  [1014, 1010],
  [1014, 1011],
  [1014, 1005],
  [1014, 1004],
  [1014, 1002],
  [1007, 1001],
  [1014, 1001],
] as const)
  pairs[a + '-' + b] = [room(a), room(b)]
for (const n of [1007, 1011, 1004, 1002, 1014, 1003]) pairs[n + '-VVIP'] = [room(n), vvip]
pairs['roi-1009'] = [king, room(1009)]
pairs['cellule-cour'] = ['tier-1-vvip-prison-beyond', 'tier-1-supreme-court']
pairs['N3-police'] = ['tier-3-observation-deck', 'tier-3-central-police-station']
pairs['N3-port'] = ['tier-3-central-police-station', 'tier-3-bulkhead-access']
pairs['N2-justice'] = [bulk, justice]
pairs['N5-bureau'] = ['tier-5-central-dining-hall', 'tier-5-cha-r-family-office']
pairs['N3-hopital'] = ['tier-3-central-hospital', 'tier-3-bulkhead-access']
pairs['1007-mafia'] = [room(1007), 'tier-1-vvip-mafia-suite']
pairs['1003-mafia'] = [room(1003), 'tier-1-vvip-mafia-suite']
pairs['1014-reines'] = [room(1014), 'tier-1-queens-corridor']
pairs['1014-roi'] = [room(1014), king]
pairs['1014-poste'] = [room(1014), 'tier-1-princes-quarters-gate']
pairs['1004-poste'] = [room(1004), 'tier-1-princes-quarters-gate']
pairs['1007-poste'] = [room(1007), 'tier-1-princes-quarters-gate']
pairs['1009-poste'] = [room(1009), 'tier-1-princes-quarters-gate']
pairs['N2-protection'] = [justice, 'tier-2-vip-witness-protection-area']
pairs['N5-dechets'] = ['tier-5-cha-r-family-office', 'tier-5-technical-recycling']
pairs['N3-terrasse'] = ['tier-3-observation-deck', 'tier-3-bulkhead-access']
pairs['N3-cinema'] = ['tier-3-cineplex', 'tier-3-central-police-station']
pairs['N3-medical'] = ['tier-3-central-hospital', 'tier-3-central-police-station']
for (const b of ['a', 'b', 'c']) {
  const entry = 'landing:' + (b === 'a' ? 'tier-2-tier-1-access' : 'tier-2-tier-1-route-' + b)
  for (const n of [1001, 1004, 1007]) pairs[n + '-' + b] = [room(n), entry, b]
  pairs['VVIP-' + b] = [vvip, entry, b]
  pairs[b + '-justice'] = [entry, justice]
  pairs[b + '-cloison'] = [entry, bulk]
}
assert(!route(room(1004), justice))
const result = Object.fromEntries(Object.entries(pairs).map(([k, p]) => [k, route(...p)]))

assert(Object.values(result).every(Boolean))
const bridges = relativeTimes(graph170, '419.3')
const exit = relativeTimes(graph170, '420.3')
assert.equal(bridges['418.2'].minElapsed, 275)
assert.equal(exit['418.2'].minElapsed, 328)
assert.equal(exit['419.3'].minElapsed, 53)
assert.equal(result['c-justice']!.metres, 0)
assert.equal(result['1004-b']!.walk + result['b-justice']!.walk, 257)
// Conditional only. 49 s before the walk, report during it, 24 s after it.
// A slower walk exceeding the 27+60 s allowance requires relaxing the scenario.
const fast = result['1004-VVIP']!.fast
assert(fast <= 87 && result['1004-VVIP']!.walk > 87)
function scenario(extra: (string | number)[][]) {
  const graph = { ...graph170, edges: [...graph170.edges, ...extra] }
  const delta = relativeTimes(graph, '420.3')
  return {
    exit: [
      -relativeTimes(graph, '413.5')['420.3'].maxElapsed + 51300,
      51300 + delta['413.5'].maxElapsed,
    ],
    elapsed: Object.fromEntries(
      ['415.8', '417.1', '417.3', '417.4', '418.2'].map((k) => [
        k,
        [delta[k].minElapsed, delta[k].maxElapsed],
      ]),
    ),
  }
}
const walk = [['416.1', '416.3', 49 + fast + 24]]
const scenarios = {
  direct: scenario(walk),
  ...Object.fromEntries(
    ['b', 'c'].map((b) => [
      b,
      scenario([...walk, ['417.1', '419.3', 25 + result['1001-' + b]!.fast]]),
    ]),
  ),
}
assert.deepEqual(scenarios.direct.exit, [51903, 53200])
assert.equal(scenarios.direct.elapsed['415.8']![0], -56)
const beforeClosure = Object.fromEntries(
  Object.entries(bridges).map(([id, t]) => [id, [t.minElapsed, t.maxElapsed]]),
)
mkdirSync('output/positions', { recursive: true })
writeFileSync(
  'output/positions/trajets-420.json',
  JSON.stringify({ routes: result, beforeClosure, scenarios }, null, 2) + '\n',
)
