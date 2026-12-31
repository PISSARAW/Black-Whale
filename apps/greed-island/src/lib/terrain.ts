import { inDistrictWater } from '@black-whale/island-kit/atlasDistricts'
import { aspect, islandLength, islandWidth, type Point } from '@black-whale/island-kit/geography'
import { castleGate, castleGoal, offset } from '@black-whale/island-kit/placeLayout'
import { onDock } from './portDock'
import {
  grottoLookoutLevel,
  hisokaWaterRadius,
  inCavePassage,
} from '@black-whale/island-kit/relativeTerrain'
import { buildings } from '@black-whale/island-kit/settlementLayout'
import { limeiroCastle } from '@black-whale/island-kit/grandInteriors'
import { nickesObstacle } from '@black-whale/island-kit/narrativeInteriors'
import { coastDistance, lakeDistance } from './terrainField'
import { buildingObstacleHeight, etaLevel } from './worldBuildings'
import { terrainModelObstacle } from './terrainModels'
import { urbanExitPath, urbanObstacleHeight, urbanStep } from './urbanInterior'
import {
  outerCausewayElevated,
  outerFree,
  outerGroundAt,
  outerRouteAnchors,
} from './outerCityWorld'

export type { Point } from '@black-whale/island-kit/geography'
export const movementTick = 1 / 120
const castleSanctuary = {
  center: offset(castleGoal, 0, -7.3),
  width: limeiroCastle.width + 0.7,
  depth: limeiroCastle.depth + 15.1,
}
const walkingSpeed = 15

export function distance(from: Point, to: Point) {
  return Math.hypot(to.x - from.x, (to.y - from.y) / aspect)
}

function insideBox(point: Point, box: { center: Point; width: number; depth: number }) {
  return (
    Math.abs(point.x - box.center.x) < box.width / 2 &&
    Math.abs(point.y - box.center.y) < (box.depth * aspect) / 2
  )
}

export function structureHeight(point: Point) {
  const outer = outerGroundAt(point)
  if (outer?.local) return outerFree(outer) ? 0 : 7
  let top = Math.max(terrainModelObstacle(point), urbanObstacleHeight(point), nickesObstacle(point))
  for (const site of buildings) {
    top = Math.max(top, buildingObstacleHeight(site, point))
  }
  return top
}

function groundBlocked(point: Point) {
  return coastDistance(point) < 0.35 || lakeDistance(point) > -0.5 || structureHeight(point) > 0
}

export function walkable(point: Point, bridgeOpen: boolean) {
  const crossCauseway = () => {
    const outer = outerGroundAt(point)
    if (outer && outerCausewayElevated(outer, point)) {
      if (outer.local) return outerFree(outer)
      return coastDistance(point) < 0.35
        ? urbanObstacleHeight(point) === 0
        : structureHeight(point) === 0
    }
  }
  const crossCausewayResult = crossCauseway()
  if (crossCausewayResult !== undefined) return crossCausewayResult
  const lookout = grottoLookoutLevel(point)
  if (lookout !== undefined) return lookout !== null
  if (onDock(point) || inCavePassage(point)) return true
  if (hisokaWaterRadius(point) < 1.02 || inDistrictWater(point)) return false
  if (etaLevel(point) !== undefined) return structureHeight(point) === 0
  if (groundBlocked(point)) return false
  if (bridgeOpen) return true
  const pastSeal = () => {
    const beyondSeal = insideBox(point, castleSanctuary)
    const seal = insideBox(point, { center: castleGate, width: 5.4, depth: 1.25 })
    return !beyondSeal && !seal
  }
  return pastSeal()
}

/** Leorio’s emitted punch must be able to travel along the ground. */
export function continuousSurface(origin: Point, target: Point, bridgeOpen: boolean) {
  const steps = Math.max(1, Math.ceil(distance(origin, target) * 6))
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    if (
      !walkable(
        { x: origin.x + (target.x - origin.x) * t, y: origin.y + (target.y - origin.y) * t },
        bridgeOpen,
      )
    )
      return false
  }
  return true
}

export function stepToward(from: Point, target: Point, seconds: number): Point {
  const length = distance(from, target)
  const step = walkingSpeed * seconds
  if (length <= step) return target
  const fraction = step / length
  return { x: from.x + (target.x - from.x) * fraction, y: from.y + (target.y - from.y) * fraction }
}

export function walk(from: Point, next: Point, bridgeOpen: boolean) {
  const forward = walkDirect(from, next, bridgeOpen)
  if (forward) return forward
  const horizontal = { x: next.x, y: from.y }
  const side = horizontal.x === from.x ? undefined : walkDirect(from, horizontal, bridgeOpen)
  if (side) return side
  const vertical = { x: from.x, y: next.y }
  return walkDirect(from, vertical, bridgeOpen) ?? from
}

export function walkDirect(from: Point, next: Point, bridgeOpen: boolean) {
  const position = urbanStep(from, next)
  return position && walkable(position, bridgeOpen) ? position : undefined
}

type PointClearance = (from: Point, next: Point) => boolean
type Segment = { from: Point; to: Point; isClear: PointClearance }

const gridSpacing = (walkingSpeed * movementTick) / 2
// Long segments can graze an obstacle corner even when their grid nodes are clear.
const waypointSpacing = gridSpacing / 10

function clearSegment({ from, to, isClear }: Segment, spacing = gridSpacing) {
  const length = distance(from, to)
  for (let travelled = spacing; travelled < length; travelled += spacing) {
    const fraction = travelled / length
    const point = {
      x: from.x + (to.x - from.x) * fraction,
      y: from.y + (to.y - from.y) * fraction,
    }
    if (!isClear(from, point)) return false
  }
  return isClear(from, to)
}

function routeGrid(
  step: number,
  from = { x: 0, y: 0 },
  to = { x: islandWidth, y: islandLength * aspect },
) {
  return {
    step,
    from,
    columns: Math.ceil((to.x - from.x) / step) + 1,
    rows: Math.ceil((to.y - from.y) / (step * aspect)) + 1,
  }
}

type RouteGrid = ReturnType<typeof routeGrid>
const routeGrids = [routeGrid(2), routeGrid(1)]
const streetGrids = [...routeGrids, routeGrid(0.5)]
const neighbors = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
]

function gridPoint(grid: RouteGrid, index: number): Point {
  return {
    x: grid.from.x + (index % grid.columns) * grid.step,
    y: grid.from.y + Math.floor(index / grid.columns) * grid.step * aspect,
  }
}

function valid(grid: RouteGrid, x: number, z: number) {
  return x >= 0 && x < grid.columns && z >= 0 && z < grid.rows
}

type Endpoint = { point: Point; isClear: PointClearance }

function gridEntries(grid: RouteGrid, { point, isClear }: Endpoint, arriving: boolean) {
  const x = Math.round((point.x - grid.from.x) / grid.step)
  const z = Math.round((point.y - grid.from.y) / (grid.step * aspect))
  const entries = []
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (!valid(grid, x + dx, z + dz)) continue
      const index = (z + dz) * grid.columns + x + dx
      const node = gridPoint(grid, index)
      const [from, to] = arriving ? [node, point] : [point, node]
      if (clearSegment({ from, to, isClear }, waypointSpacing)) entries.push(index)
    }
  }
  return entries
}

type Candidate = { index: number; length: number; estimate: number }

function pushCandidate(queue: Candidate[], candidate: Candidate) {
  let index = queue.length
  queue.push(candidate)
  while (index) {
    const parent = Math.floor((index - 1) / 2)
    if (queue[parent].estimate <= candidate.estimate) break
    queue[index] = queue[parent]
    index = parent
  }
  queue[index] = candidate
}

function nextCandidate(queue: Candidate[]) {
  const next = queue[0]
  const last = queue.pop()!
  if (!queue.length) return next
  let index = 0
  while (index * 2 + 1 < queue.length) {
    let child = index * 2 + 1
    if (child + 1 < queue.length && queue[child + 1].estimate < queue[child].estimate) child++
    if (last.estimate <= queue[child].estimate) break
    queue[index] = queue[child]
    index = child
  }
  queue[index] = last
  return next
}

function seedGridSearch(
  grid: RouteGrid,
  starts: number[],
  { from, to }: Pick<Segment, 'from' | 'to'>,
) {
  const previous = new Int32Array(grid.columns * grid.rows)
  const lengths = new Float64Array(previous.length).fill(Infinity)
  const queue: Candidate[] = []
  for (const index of starts) {
    const start = gridPoint(grid, index)
    const length = distance(from, start)
    previous[index] = -1
    lengths[index] = length
    pushCandidate(queue, { index, length, estimate: length + distance(start, to) })
  }
  return { previous, lengths, queue }
}

function gridPath(grid: RouteGrid, end: number, previous: Int32Array) {
  const points: Point[] = []
  for (let index = end; index !== -1; index = previous[index]) points.push(gridPoint(grid, index))
  return points.reverse()
}

function searchGrid(grid: RouteGrid, { from, to, isClear }: Segment) {
  const starts = gridEntries(grid, { point: from, isClear }, false)
  const goals = new Set(gridEntries(grid, { point: to, isClear }, true))
  if (!starts.length || !goals.size) return null
  const { previous, lengths, queue } = seedGridSearch(grid, starts, { from, to })
  while (queue.length) {
    const current = nextCandidate(queue)
    if (current.length !== lengths[current.index]) continue
    if (goals.has(current.index)) return gridPath(grid, current.index, previous)

    const here = gridPoint(grid, current.index)
    const x = current.index % grid.columns
    const z = Math.floor(current.index / grid.columns)
    for (const [dx, dz] of neighbors) {
      if (!valid(grid, x + dx, z + dz)) continue
      const index = (z + dz) * grid.columns + x + dx
      const length = current.length + grid.step * Math.hypot(dx, dz)
      if (length >= lengths[index]) continue
      const node = gridPoint(grid, index)
      if (!clearSegment({ from: here, to: node, isClear })) continue
      lengths[index] = length
      previous[index] = current.index
      pushCandidate(queue, { index, length, estimate: length + distance(node, to) })
    }
  }
  return null
}

function simplify(from: Point, path: Point[], isClear: PointClearance) {
  const waypoints: Point[] = []
  let origin = from
  for (let index = 1; index < path.length; index++) {
    if (clearSegment({ from: origin, to: path[index], isClear }, waypointSpacing)) continue
    origin = path[index - 1]
    waypoints.push(origin)
  }
  return [...waypoints, path[path.length - 1]]
}

export function routeTo(from: Point, to: Point, bridgeOpen: boolean) {
  return routeWithClearance({ from, to, bridgeOpen })
}

type Route = { from: Point; to: Point; bridgeOpen: boolean; extra?: PointClearance }

export function routeThroughStreets({ from, to, bridgeOpen, extra }: Route) {
  if (outerGroundAt(from) || outerGroundAt(to))
    return routeWithClearance({ from, to, bridgeOpen, extra })
  const detour = 16
  const left = Math.min(from.x, to.x) - detour
  const right = Math.max(from.x, to.x) + detour
  const top = Math.min(from.y, to.y) - detour * aspect
  const bottom = Math.max(from.y, to.y) + detour * aspect
  const shoulders = [
    [0.08, 0],
    [-0.08, 0],
    [0, 0.08],
    [0, -0.08],
  ]
  const shoulderIsClear: PointClearance = (start, point) => {
    if (point.x < left || point.x > right || point.y < top || point.y > bottom) return false
    if (extra && !extra(start, point)) return false
    // Keep an approach to a doorway or a narrow starting position available.
    if (distance(point, from) < 0.22 || distance(point, to) < 0.22) return true
    return shoulders.every(([x, z]) => walkable(offset(point, x, z), bridgeOpen))
  }
  return (
    routeWithClearance({ from, to, bridgeOpen, extra: shoulderIsClear }, streetGrids) ??
    routeWithClearance({ from, to, bridgeOpen, extra })
  )
}

export function routeWithClearance({ from, to, bridgeOpen, extra }: Route, grids = routeGrids) {
  const isClear = (start: Point, next: Point) =>
    walkable(next, bridgeOpen) && (extra?.(start, next) ?? true)
  const exit = urbanExitPath(from)
  const start = exit?.at(-1) ?? from
  const ground = linkedGroundRoute({ from: start, to, isClear }, grids)
  return ground && [...(exit ?? []), ...ground]
}

function linkedGroundRoute({ from, to, isClear }: Segment, grids: RouteGrid[]) {
  const anchors = outerRouteAnchors(from, to)
  const path: Point[] = []
  let start = from
  for (const end of [...anchors, to]) {
    const section = groundRoute({ from: start, to: end, isClear }, grids)
    if (!section) return null
    path.push(...section)
    start = end
  }
  return path
}

function outerRouteGrids(from: Point, to: Point) {
  const size = 25
  const low = { x: Math.min(from.x, to.x) - size, y: Math.min(from.y, to.y) - size * aspect }
  const high = { x: Math.max(from.x, to.x) + size, y: Math.max(from.y, to.y) + size * aspect }
  return [2, 1, 0.5].map((step) => routeGrid(step, low, high))
}

function groundRoute({ from, to, isClear }: Segment, grids: RouteGrid[]) {
  if (!isClear(to, to)) return null
  if (clearSegment({ from, to, isClear }, waypointSpacing)) return [to]
  const searchGrids = [from, to].some(
    ({ x, y }) => x > islandWidth || y < 0 || y > islandLength * aspect,
  )
    ? outerRouteGrids(from, to)
    : grids
  for (const grid of searchGrids) {
    const path = searchGrid(grid, { from, to, isClear })
    if (path) return simplify(from, [...path, to], isClear)
  }
  return null
}
