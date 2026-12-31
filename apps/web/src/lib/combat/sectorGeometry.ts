import { closestPointOnSegment } from '@black-whale/scene-kit/tour/geometry-math'
import type { Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'
import type { CombatState } from './types'
import { lineOfSightClear } from './resolve'

export const HOLD = 'tier-5-warehouse'
export const GATE: WallSegment = {
  spaceId: HOLD,
  start: [18, 3.5],
  end: [24, 3.5],
  structureId: 'arena-shutter',
}
export const threshold: Vec2 = [21, 3.5]
export const corridor = (point: Vec2) => point[1] >= threshold[1]
export const gap = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const edgeGap = (p: Vec2, wall: WallSegment) =>
  gap(p, closestPointOnSegment(p, wall.start, wall.end))
export function gateClear(state: CombatState) {
  return [state.player, state.opponent].every((f) => edgeGap(f.position, GATE) > 0.6)
}

type Box = { id: string; at: Vec2; half: Vec2 }
function crates(walls: WallSegment[]) {
  const points = new Map<string, Vec2[]>()
  for (const { structureId: id, start } of walls) {
    if (!id?.startsWith(HOLD + '-crate-')) continue
    const list = points.get(id) ?? []
    list.push(start)
    points.set(id, list)
  }
  return Array.from(points, ([id, vertices]): Box => {
    const xs = vertices.map((v) => v[0]),
      zs = vertices.map((v) => v[1])
    const half: Vec2 = [
      (Math.max(...xs) - Math.min(...xs)) / 2,
      (Math.max(...zs) - Math.min(...zs)) / 2,
    ]
    return { id, half, at: [Math.min(...xs) + half[0], Math.min(...zs) + half[1]] }
  })
}

export function nearestCrate(state: CombatState) {
  const at = state.player.position
  let best: Box | null = null
  let range = 2.5
  for (const box of crates(state.terrain.walls)) {
    const d = clearance(at, box)
    if (d > range) continue
    if (
      !lineOfSightClear(
        state.terrain.walls.filter((w) => w.structureId !== box.id),
        at,
        box.at,
      )
    )
      continue
    best = box
    range = d
  }
  return best
}

function clearance(p: Vec2, box: Box) {
  return Math.max(
    Math.abs(p[0] - box.at[0]) - box.half[0],
    Math.abs(p[1] - box.at[1]) - box.half[1],
  )
}

// Cargo is axis-aligned. Check the entire swept rectangle, including both fighters.
function overlaps(box: Box, wall: WallSegment) {
  const [x, z] = box.at,
    [w, h] = box.half
  return (
    Math.min(wall.start[0], wall.end[0]) <= x + w &&
    Math.max(wall.start[0], wall.end[0]) >= x - w &&
    Math.min(wall.start[1], wall.end[1]) <= z + h &&
    Math.max(wall.start[1], wall.end[1]) >= z - h
  )
}
export function pushDestination(state: CombatState, box: Box) {
  const [x, z] = box.at,
    [px, pz] = state.player.position
  const step = state.player.shuObjectId === box.id ? 2 : 1
  const alongX = Math.abs(px - x) - box.half[0] >= Math.abs(pz - z) - box.half[1]
  const dx = alongX ? Math.sign(x - px) * step : 0,
    dz = alongX ? 0 : Math.sign(z - pz) * step
  const swept: Box = {
    id: box.id,
    at: [x + dx / 2, z + dz / 2],
    half: [box.half[0] + Math.abs(dx / 2), box.half[1] + Math.abs(dz / 2)],
  }
  if (clearance(state.opponent.position, swept) < 0.6 || overlaps(swept, GATE)) return null
  if (state.terrain.walls.some((w) => w.structureId !== box.id && overlaps(swept, w))) return null
  return [x + dx, z + dz] as Vec2
}

function translate(wall: WallSegment, box: Box, at: Vec2) {
  const move = (p: Vec2): Vec2 => [p[0] + at[0] - box.at[0], p[1] + at[1] - box.at[1]]
  return { ...wall, start: move(wall.start), end: move(wall.end) }
}

// Rebuild from the pristine layout so an ejected crate can become solid again.
export function sectorWalls(state: CombatState) {
  const sector = state.environment.sector
  if (!sector) return state
  const boxes = new Map(crates(sector.cargo).map((box) => [box.id, box]))
  const walls = state.terrain.walls.filter(
    (w) => w.structureId !== GATE.structureId && !boxes.has(w.structureId ?? ''),
  )
  for (const wall of sector.cargo) {
    const id = wall.structureId!
    const object = state.physicalObjects[id]
    if (object?.storedBy || sector.broken.includes(id)) continue
    walls.push(object ? translate(wall, boxes.get(id)!, object.position) : wall)
  }
  if (sector.closed) walls.push(GATE)
  return { ...state, terrain: { ...state.terrain, walls } }
}
