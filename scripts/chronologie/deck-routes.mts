// Run from the repository root with tsx. Distances are schematic, not canonical.
import { theShip } from '../../apps/web/src/lib/tour/blueprint'
import { gangwayPaths } from '../../apps/web/src/lib/tour/gangwayNavigation'
import {
  pointInPolygon,
  closestPointOnSegment,
} from '../../packages/scene-kit/src/tour/geometry-math'
import type { Vec2 } from '../../packages/scene-kit/src/tour/types'
import { automaticWindows } from './deck-automatic.mjs'
import { counterWindows } from './deck-counter.mjs'
import { offenseWindows } from './deck-offense.mjs'
import { defenseWindows } from './deck-defense.mjs'
import { supportWindows } from './deck-support.mjs'
import { symbiosisWindows } from './deck-symbiosis.mjs'
import { parasiteWindows } from './deck-parasites.mjs'
import { collaborationWindows } from './deck-collaboration.mjs'
import { specializationWindows } from './deck-specialization.mjs'
import { transmutationWindows } from './deck-transmutation.mjs'
import { speedWindows } from './deck-speed.mjs'
import { emissionWindows } from './deck-emissions.mjs'
import { doubleWindows } from './deck-doubles.mjs'
import { controlWindows } from './deck-control.mjs'
import { curseWindows } from './deck-curses.mjs'
import { guardianWindows } from './deck-guardians.mjs'
import { concealmentWindows } from './deck-concealment.mjs'
import { detectionWindows } from './deck-detection.mjs'
import { auraWindows } from './deck-aura.mjs'
import { sleepWindows } from './deck-sleep.mjs'
import { mealWindows } from './deck-meals.mjs'
import { lodgingWindows } from './deck-lodging.mjs'
import { registerWindows } from './deck-registers.mjs'
import { videoWindows } from './deck-video.mjs'
import { traceWindows } from './deck-traces.mjs'
import { remainsWindows } from './deck-remains.mjs'
import { custodyWindows } from './deck-custody.mjs'
import { careWindows } from './deck-care.mjs'
import { identityWindows } from './deck-identities.mjs'
import { escapeWindows } from './deck-escape.mjs'
import { gateWindows } from './deck-gates.mjs'
import { travelWindows } from './deck-travel.mjs'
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
function usesOtherBridge(via: string, bridge: string) {
  return (
    via.includes('-route-') &&
    via.endsWith('-landing') &&
    via !== 'tier-1-route-' + bridge + '-landing'
  )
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
      if (usesOtherBridge(e.via, bridge)) continue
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
const jail = 'tier-1-vip-jail' // Outer threshold only. No path through a cell.
pairs['prison-cour'] = [jail, 'tier-1-supreme-court']
pairs['prison-cellule'] = [jail, 'tier-1-vvip-prison-beyond']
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
  pairs['mafia-' + b] = ['tier-1-vvip-mafia-suite', entry, b]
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

const travel = travelWindows(graph170, result)
assert.equal(travel.cases.length, 22)
for (const cut of travel.cases) {
  assert(cut.direct)
  for (const gate of ['b', 'c']) assert.equal(Boolean(cut.via[gate]), cut.done.includes('417.1'))
  for (const { fits, short } of Object.values(cut.legs) as {
    fits: number[] | null
    short: number[] | null
  }[]) {
    const spans = [fits, short]
      .filter((x): x is number[] => x !== null)
      .sort((a, b) => a[0]! - b[0]!)
    assert.equal(spans[0]?.[0], cut.lo)
    assert.equal(Math.max(...spans.map((s) => s[1]!)), cut.hi)
    if (spans.length === 2) assert(spans[0]![1]! + 1 >= spans[1]![0]!)
  }
}
writeFileSync('apps/web/src/lib/server/deckTravel.json', JSON.stringify(travel) + '\n')

writeFileSync(
  'apps/web/src/lib/server/deckSpeed.json',
  JSON.stringify(speedWindows(graph170, result)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckTransmutation.json',
  JSON.stringify(transmutationWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckSpecialization.json',
  JSON.stringify(specializationWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckCollaboration.json',
  JSON.stringify(collaborationWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckParasites.json',
  JSON.stringify(parasiteWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckSymbiosis.json',
  JSON.stringify(symbiosisWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckSupport.json',
  JSON.stringify(supportWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckDefense.json',
  JSON.stringify(defenseWindows(graph170, result)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckOffense.json',
  JSON.stringify(offenseWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckCounter.json',
  JSON.stringify(counterWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckAutomatic.json',
  JSON.stringify(automaticWindows(graph170)) + '\n',
)
const gates = gateWindows(graph170, result)
writeFileSync('apps/web/src/lib/server/deckGates.json', JSON.stringify(gates) + '\n')

const escapes = escapeWindows(graph170, result)
writeFileSync('apps/web/src/lib/server/deckEscapes.json', JSON.stringify(escapes) + '\n')

writeFileSync(
  'apps/web/src/lib/server/deckIdentities.json',
  JSON.stringify(identityWindows(graph170)) + '\n',
)

writeFileSync(
  'apps/web/src/lib/server/deckCare.json',
  JSON.stringify(careWindows(graph170, result)) + '\n',
)

writeFileSync(
  'apps/web/src/lib/server/deckCustody.json',
  JSON.stringify(custodyWindows(graph170, result)) + '\n',
)

writeFileSync(
  'apps/web/src/lib/server/deckRemains.json',
  JSON.stringify(remainsWindows(graph170)) + '\n',
)

writeFileSync(
  'apps/web/src/lib/server/deckTraces.json',
  JSON.stringify(traceWindows(graph170)) + '\n',
)

writeFileSync(
  'apps/web/src/lib/server/deckVideo.json',
  JSON.stringify(videoWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckRegisters.json',
  JSON.stringify(registerWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckLodging.json',
  JSON.stringify(lodgingWindows(graph170, result)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckMeals.json',
  JSON.stringify(mealWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckSleep.json',
  JSON.stringify(sleepWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckDoubles.json',
  JSON.stringify(doubleWindows(graph170)) + '\n',
)
// No bed coordinates are available. Bound the Euclidean separation between
// any two points in the rectangular footprints, independently of doors.
const rectangle = (n: number) => {
  const vertices = ship.spaces.get(room(n))!.footprint
  const axes = ([0, 1] as const).map((axis) =>
    [...new Set(vertices.map((v) => v[axis]))].sort((a, b) => a - b),
  )
  assert(
    axes.every((axis) => axis.length === 2) && new Set(vertices.map((v) => v.join(','))).size === 4,
  )
  return axes
}
function separation(from: number, to: number) {
  const target = rectangle(from)
  const other = rectangle(to)
  const min = Math.hypot(
    ...target.map(([l, h], j) => Math.max(0, l! - other[j]![1]!, other[j]![0]! - h!)),
  )
  const max = Math.hypot(
    ...target.map(([l, h], j) =>
      Math.max(Math.abs(h! - other[j]![0]!), Math.abs(l! - other[j]![1]!)),
    ),
  )
  return { min, max }
}
const aim = [
  [1009, 1001],
  [1004, 1006],
  [1004, 1001],
  [1004, 1005],
].map(([from, to]) => {
  const { min, max } = separation(from!, to!)
  const doors = rooms.get(room(to!))!.map((i) => points[i]!)
  const origin = rectangle(from!)
  const farthestDoor = Math.max(
    ...doors.map((pt) =>
      Math.hypot(
        ...origin.map(([l, h], j) => Math.max(Math.abs(pt[j]! - l!), Math.abs(pt[j]! - h!))),
      ),
    ),
  )
  assert(Number.isFinite(farthestDoor) && min <= farthestDoor && farthestDoor <= max + 1e-8)
  return { from, to, min, max, farthestDoor }
})
writeFileSync('output/positions/portees-emission-420.json', JSON.stringify(aim, null, 2) + '\n')
writeFileSync(
  'apps/web/src/lib/server/deckEmissions.json',
  JSON.stringify(emissionWindows(graph170)) + '\n',
)
const extent = Array.from({ length: 14 }, (_, i) => {
  const { min, max } = separation(1012, 1001 + i)
  return { room: 1001 + i, min, max, within20: min <= 20, entirelyWithin20: max <= 20 }
})
assert.deepEqual(
  extent.filter((r) => !r.within20).map((r) => r.room),
  [1001, 1002, 1003, 1004],
)
assert.deepEqual(
  extent.filter((r) => r.entirelyWithin20).map((r) => r.room),
  [1012],
)
writeFileSync('output/positions/distance-1012.json', JSON.stringify(extent, null, 2) + '\n')
writeFileSync(
  'apps/web/src/lib/server/deckControl.json',
  JSON.stringify(controlWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckCurses.json',
  JSON.stringify(curseWindows(graph170)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckGuardians.json',
  JSON.stringify(guardianWindows(graph170, result)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckConcealment.json',
  JSON.stringify(concealmentWindows(graph170, result)) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckDetection.json',
  JSON.stringify(detectionWindows(graph170)) + '\n',
)
// Straight-line sensitivity check between door centres, independent of walkable routes.
const doorDistances = (origin: number) =>
  Object.fromEntries(
    Array.from({ length: 14 }, (_, i) => {
      const other = 1001 + i
      const distances = rooms.get(room(origin))!.flatMap((a) =>
        rooms.get(room(other))!.map((b) => {
          const [x, y] = points[a]!,
            [u, v] = points[b]!
          return Math.hypot(u - x, v - y)
        }),
      )
      assert(distances.length)
      return [other, Math.round(Math.min(...distances) * 10) / 10]
    }),
  )
writeFileSync(
  'output/positions/portees-420.json',
  JSON.stringify({ 1004: doorDistances(1004), 1009: doorDistances(1009) }, null, 2) + '\n',
)
writeFileSync(
  'apps/web/src/lib/server/deckAura.json',
  JSON.stringify(auraWindows(graph170, result)) + '\n',
)
