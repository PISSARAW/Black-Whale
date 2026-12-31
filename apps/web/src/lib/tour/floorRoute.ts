import { spaceAt, type TierPlan } from './blueprint'
import { pointInPolygon, structureFootprint, blocksTheFloor } from './geometry'
import { VISITOR_RADIUS } from './navigation'
import type { Space, Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'

export const distance = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1])
const OFFSETS = [-1, 0, 1]
  .flatMap((x) => [-1, 0, 1].map((z) => [x, z] as const))
  .filter(([x, z]) => x || z)

function nearWall(at: Vec2, wall: WallSegment, radius: number) {
  const dx = wall.end[0] - wall.start[0],
    dz = wall.end[1] - wall.start[1]
  const x = at[0] - wall.start[0],
    z = at[1] - wall.start[1]
  const t = Math.max(0, Math.min(1, (x * dx + z * dz) / (dx * dx + dz * dz || 1)))
  return (x - t * dx) ** 2 + (z - t * dz) ** 2 < (radius - 0.001) ** 2
}

export function floorFree(plan: TierPlan, at: Vec2) {
  const room = spaceAt(plan, at)
  if (!room) return false
  return !plan.structures.some(
    (s) =>
      s.spaceId === room.id &&
      s.kind !== 'platform' &&
      blocksTheFloor(s) &&
      pointInPolygon(at, structureFootprint(s)),
  )
}

// The planner only suggests waypoints. SurfaceWalker remains authoritative for
// each step, including changes in height, moving obstacles and closing doors.
const indexes = new WeakMap<TierPlan, Map<number, WallSegment[]>>()
const cell = (x: number, z: number) => x * 65536 + z
function indexFor(plan: TierPlan) {
  const saved = indexes.get(plan)
  if (saved) return saved
  const grid = new Map<number, WallSegment[]>()
  const platforms = new Set(plan.structures.filter((s) => s.kind === 'platform').map((s) => s.id))
  for (const w of plan.walls) {
    if (w.structureId && platforms.has(w.structureId)) continue
    const x0 = Math.floor(Math.min(w.start[0], w.end[0]) - VISITOR_RADIUS)
    const x1 = Math.floor(Math.max(w.start[0], w.end[0]) + VISITOR_RADIUS)
    const z0 = Math.floor(Math.min(w.start[1], w.end[1]) - VISITOR_RADIUS)
    const z1 = Math.floor(Math.max(w.start[1], w.end[1]) + VISITOR_RADIUS)
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++) {
        const key = cell(x, z)
        const list = grid.get(key)
        if (list) list.push(w)
        else grid.set(key, [w])
      }
  }
  indexes.set(plan, grid)
  return grid
}
type Grid = { index: ReturnType<typeof indexFor>; radius: number; step: number }
function blocked(grid: Grid, at: Vec2) {
  const walls = grid.index.get(cell(Math.floor(at[0]), Math.floor(at[1])))
  return walls?.some((w) => nearWall(at, w, grid.radius)) ?? false
}
function clear(grid: Grid, from: Vec2, to: Vec2) {
  const count = Math.ceil(distance(from, to) / 0.18)
  for (let i = 1; i <= count; i++) {
    const at: Vec2 = [
      from[0] + ((to[0] - from[0]) * i) / count,
      from[1] + ((to[1] - from[1]) * i) / count,
    ]
    if (blocked(grid, at)) return false
  }
  return true
}

interface Node {
  x: number
  z: number
  at: Vec2
  cost: number
  score: number
  previous?: Node
}

function path(end: Node, goal: Vec2) {
  const route = [goal]
  let current = end
  while (current.previous) {
    route.push(current.at)
    current = current.previous
  }
  return route.reverse()
}

function enqueue(queue: Node[], next: Node) {
  let lo = 0,
    hi = queue.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (queue[mid].score > next.score) lo = mid + 1
    else hi = mid
  }
  queue.splice(lo, 0, next)
}

function search(grid: Grid, rooms: Space[], trip: { from: Vec2; to: Vec2 }) {
  const { from, to } = trip
  const queue: Node[] = [{ at: from, x: 0, z: 0, cost: 0, score: 0 }]
  const costs = new Map([[0, 0]])
  const closed = new Set<number>()
  const origin = from.map((n) => Math.round(n / grid.step) * grid.step)
  function visit(node: Node, offset: Vec2) {
    const x = node.x + offset[0],
      z = node.z + offset[1],
      key = cell(x, z)
    const cost = node.cost + Math.hypot(...offset) * grid.step
    if (closed.has(key) || (costs.get(key) ?? Infinity) <= cost + 1e-6) return
    const at: Vec2 = [origin[0] + x * grid.step, origin[1] + z * grid.step]
    if (!clear(grid, node.at, at) || !rooms.some((r) => pointInPolygon(at, r.footprint))) return
    costs.set(key, cost)
    enqueue(queue, { at, x, z, cost, score: cost + distance(at, to) * 1.12, previous: node })
  }
  // Bound work for unreachable targets even on the largest decks.
  for (let i = 0; queue.length && i < 5600; i++) {
    const node = queue.pop()!
    const key = cell(node.x, node.z)
    if (closed.has(key)) continue
    closed.add(key)
    if (distance(node.at, to) < 1.7 && clear(grid, node.at, to)) return path(node, to)
    for (const offset of OFFSETS) visit(node, offset)
  }
  return []
}

function waypoints(plan: TierPlan, grid: Grid, trip: { from: Vec2; to: Vec2 }): Vec2[] {
  const { from, to } = trip
  const length = distance(from, to)
  if (!Number.isFinite(length) || length < 0.1 || !floorFree(plan, to)) return []
  if (blocked(grid, to)) return []
  if (clear(grid, from, to)) return [to]
  const source = spaceAt(plan, from)
  const target = spaceAt(plan, to)
  if (!source || !target) return []
  return search(grid, source === target ? [source] : [source, target], { from, to })
}

export function floorRoute(plan: TierPlan, from: Vec2, to: Vec2) {
  return waypoints(plan, { index: indexFor(plan), radius: VISITOR_RADIUS, step: 0.5 }, { from, to })
}

// A walking figure only needs shoulder clearance, unlike Tour's free camera.
// A finer grid reaches the narrow aisles between the banquet tables.
export function passengerFloorRoute(plan: TierPlan, from: Vec2, to: Vec2): Vec2[] {
  const grid = { index: indexFor(plan), radius: 0.28, step: 1 / 3 }
  const path = waypoints(plan, grid, { from, to })
  if (path.length < 2) return path
  const corners: Vec2[] = []
  let last = from
  for (let i = 1; i < path.length; i++) {
    if (clear(grid, last, path[i])) continue
    last = path[i - 1]
    corners.push(last)
  }
  return [...corners, to]
}
