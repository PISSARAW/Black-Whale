import { closestPointOnSegment, pointInPolygon } from '../tour/geometry'
import { VISITOR_RADIUS } from '../tour/navigation'
import type { Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'
import type { Arena } from './arena'

const CELL = 0.2
const CLEARANCE = VISITOR_RADIUS + 0.005
const NEIGHBOURS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const
const fields = new WeakMap<Arena, Floor>()

interface Cell {
  at: Vec2
  x: number
  z: number
  room: string
  neighbours: Cell[]
}

interface Floor {
  cells: Cell[]
  byRoom: Map<string, Cell[]>
}

export const distance = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1])

function clearOfWalls(at: Vec2, walls: readonly WallSegment[], radius: number): boolean {
  return walls.every(
    ({ start, end }) => distance(at, closestPointOnSegment(at, start, end)) >= radius,
  )
}

export function segmentClear(
  from: Vec2,
  to: Vec2,
  { walls, radius = CLEARANCE }: { walls: readonly WallSegment[]; radius?: number },
): boolean {
  const steps = Math.max(1, Math.ceil(distance(from, to) / 0.08))
  for (let i = 1; i < steps; i++) {
    const t = i / steps
    const at: Vec2 = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]
    if (!clearOfWalls(at, walls, radius)) return false
  }
  return true
}

function floorOf(arena: Arena): Floor {
  const existing = fields.get(arena)
  if (existing) return existing
  const floor = buildFloor(arena)
  fields.set(arena, floor)
  return floor
}

function buildFloor(arena: Arena): Floor {
  const polygon = arena.spaces.flatMap(({ footprint }) => footprint)
  const xs = polygon.map(([x]) => x / CELL)
  const zs = polygon.map(([, z]) => z / CELL)
  const points = new Map<string, Cell>()
  const byRoom = new Map<string, Cell[]>()
  for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
    for (let z = Math.floor(Math.min(...zs)); z <= Math.ceil(Math.max(...zs)); z++) {
      const at: Vec2 = [x * CELL, z * CELL]
      const room = arena.spaces.find(({ footprint }) => pointInPolygon(at, footprint))?.id
      if (!room || !clearOfWalls(at, arena.walls, CLEARANCE)) continue
      if (arena.solids?.some((solid) => pointInPolygon(at, solid))) continue
      const cell = { at, x, z, room, neighbours: [] }
      points.set(`${x}:${z}`, cell)
      const members = byRoom.get(room) ?? []
      members.push(cell)
      byRoom.set(room, members)
    }
  }
  for (const cell of points.values()) {
    cell.neighbours = NEIGHBOURS.flatMap(([dx, dz]) => {
      const neighbour = points.get(`${cell.x + dx}:${cell.z + dz}`)
      return neighbour && segmentClear(cell.at, neighbour.at, arena) ? [neighbour] : []
    })
  }
  return { cells: [...points.values()], byRoom }
}

function nearest(cells: readonly Cell[], at: Vec2, accept: (cell: Cell) => boolean): Cell | null {
  let best: Cell | null = null
  let gap = Infinity
  for (const cell of cells) {
    const current = distance(at, cell.at)
    if (current >= gap || !accept(cell)) continue
    best = cell
    gap = current
  }
  return best
}

export function roomAnchor(arena: Arena, room: string, preferred: Vec2): Vec2 {
  const space = arena.spaces.find(({ id }) => id === room)
  if (
    space &&
    pointInPolygon(preferred, space.footprint) &&
    clearOfWalls(preferred, arena.walls, CLEARANCE) &&
    !arena.solids?.some((solid) => pointInPolygon(preferred, solid))
  )
    return preferred
  return nearest(floorOf(arena).byRoom.get(room) ?? [], preferred, () => true)?.at ?? preferred
}

interface RouteRequest {
  from: Vec2
  to: Vec2
  targetRoom: string
  barriers: readonly WallSegment[]
}

export function walkableRoute(arena: Arena, request: RouteRequest): Vec2[] | null {
  const { from, to, targetRoom, barriers } = request
  const floor = floorOf(arena)
  const walls = [...arena.walls, ...barriers]
  const start = nearest(
    floor.cells,
    from,
    (cell) => distance(from, cell.at) < 1 && segmentClear(from, cell.at, { walls }),
  )
  const goal = nearest(floor.byRoom.get(targetRoom) ?? [], to, (cell) =>
    clearOfWalls(cell.at, barriers, CLEARANCE),
  )
  if (!start || !goal) return null
  const path = findPath(start, goal, barriers)
  return path && shortcuts([from, ...path], walls)
}

function findPath(start: Cell, goal: Cell, barriers: readonly WallSegment[]): Vec2[] | null {
  const pending = [start]
  const previous = new Map<Cell, Cell | null>([[start, null]])
  for (let index = 0; index < pending.length; index++) {
    const current = pending[index]
    if (current === goal) return unwind(goal, previous)
    for (const next of current.neighbours) {
      if (previous.has(next) || !canPassBarrier(current, next, barriers)) continue
      previous.set(next, current)
      pending.push(next)
    }
  }
  return null
}

function canPassBarrier(from: Cell, to: Cell, walls: readonly WallSegment[]): boolean {
  return clearOfWalls(to.at, walls, CLEARANCE) && segmentClear(from.at, to.at, { walls })
}

function unwind(goal: Cell, previous: Map<Cell, Cell | null>): Vec2[] {
  const reversed: Vec2[] = []
  for (let current: Cell | null = goal; current; current = previous.get(current) ?? null) {
    reversed.push(current.at)
  }
  return reversed.reverse()
}

function shortcuts(path: Vec2[], walls: readonly WallSegment[]): Vec2[] {
  const result: Vec2[] = []
  for (let current = 0; current < path.length - 1;) {
    let next = path.length - 1
    while (next > current + 1 && !segmentClear(path[current], path[next], { walls })) next--
    result.push(path[next])
    current = next
  }
  return result
}
