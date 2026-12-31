import { passengerSeed, routineStep, type Routine, type Stop } from './passengerLife'
import { floorOf, type TierPlan } from './blueprint'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'

interface Side {
  start: Vec2
  angle: number
  length: number
}
export interface Circuit {
  spaceId: string
  floor: number
  sides: Side[]
  length: number
  count: number
  seed: number
}
export const PASSENGER_STRIDE_METRES = 1.36
export interface Passenger {
  stop?: Stop
  room: string
  at: Vec2
  floor: number
  heading: number
  stride: number
  seed: number
  distance: number
}

const RADIUS = 0.75
const TURN = (Math.PI * RADIUS) / 2
const MARGIN = 1.85

/** Only unobstructed rectangular public corridors. Keep the centre for the visitor. */
function eligible(space: Space, plan: TierPlan) {
  if (space.category !== 'corridor' || space.footprint.length !== 4) return false
  if (/bulkhead|service-|promenade|transverse/.test(space.id)) return false
  return !plan.structures.some((item) => item.spaceId === space.id)
}

function circuit(space: Space, plan: TierPlan): Circuit | null {
  const xs = new Set(space.footprint.map((p) => p[0]))
  const zs = new Set(space.footprint.map((p) => p[1]))
  if (xs.size !== 2 || zs.size !== 2) return null
  const x = Math.min(...xs) + MARGIN,
    z = Math.min(...zs) + MARGIN
  const w = Math.max(...xs) - MARGIN - x,
    d = Math.max(...zs) - MARGIN - z
  if (Math.min(w, d) < 2.5) return null
  const a = w - 2 * RADIUS,
    b = d - 2 * RADIUS
  const sides: Side[] = [
    { start: [x + RADIUS, z], angle: 0, length: a },
    { start: [x + w, z + RADIUS], angle: Math.PI / 2, length: b },
    { start: [x + w - RADIUS, z + d], angle: Math.PI, length: a },
    { start: [x, z + d - RADIUS], angle: Math.PI * 1.5, length: b },
  ]
  const length = 2 * (a + b) + 4 * TURN
  const spacing = plan.tier.id === 'tier-5' ? 5 : plan.tier.id === 'tier-4' ? 6 : 8
  const seed = Array.from(space.id).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0)
  return {
    spaceId: space.id,
    floor: floorOf(space, plan.tier),
    sides,
    length,
    count: Math.floor(length / spacing),
    seed,
  }
}

export function crowdCircuits(plan: TierPlan): Circuit[] {
  if (!/^tier-[345]$/.test(plan.tier.id)) return []
  return plan.spaces
    .filter((s) => eligible(s, plan))
    .map((s) => circuit(s, plan))
    .filter((c): c is Circuit => !!c)
}

function along(path: Circuit, distance: number, lane: number) {
  let s = distance % path.length
  for (const side of path.sides) {
    if (s > side.length + TURN) {
      s -= side.length + TURN
      continue
    }
    const turn = Math.max(0, s - side.length) / RADIUS
    const u = Math.min(s, side.length) + RADIUS * Math.sin(turn)
    // Fan out on broad straights and file back in before the bend.
    const transition = Math.max(0, Math.min(1, s / 7, (side.length - s) / 7))
    const v = RADIUS * (1 - Math.cos(turn)) + lane * transition * transition * (3 - 2 * transition)
    const dx = Math.cos(side.angle),
      dz = Math.sin(side.angle)
    return {
      x: side.start[0] + u * dx - v * dz,
      z: side.start[1] + u * dz + v * dx,
      angle: side.angle + turn,
    }
  }
  throw new Error('Invalid crowd circuit')
}

function laneOffset(path: Circuit, index: number, seed: number) {
  const narrow = Math.min(path.sides[0].length, path.sides[1].length)
  if (narrow < 5) return 0
  return (index % 2 ? 1.12 : 0) + (seed % 57) / 100
}

/** Bounded variations keep the neighbours in order, even after long visits. */
export function passengerAt(
  path: Circuit,
  index: number,
  frame: { seconds: number; visitor: Vec2; routine?: Routine },
): Passenger {
  const seed = passengerSeed(path, index)
  const seconds = Math.max(0, frame.seconds)
  const { time, stop } = frame.routine
    ? routineStep(path, index, { seconds, routine: frame.routine })
    : { time: seconds, stop: undefined }
  const speed = 1.05 + (path.seed % 25) / 100
  const group = Math.floor(index / 2)
  const metres = time * speed + 0.65 * Math.sin(time * 0.49 + group)
  const gap = path.length / path.count
  const paired = group % 3 !== 1 && group * 2 + 1 < path.count
  const spacing = paired ? (gap - 1.8) / 2 : 0
  const offset = (index + 0.5) * gap + (index % 2 ? -spacing : spacing)
  const lane = laneOffset(path, index, seed)
  const p = along(path, metres + offset, lane)
  const dx = frame.visitor[0] - p.x,
    dz = frame.visitor[1] - p.z
  const forward = dx * Math.cos(p.angle) + dz * Math.sin(p.angle)
  const side = dz * Math.cos(p.angle) - dx * Math.sin(p.angle)
  // Step out of the visitor's line, with more anticipation ahead than behind.
  const approach = Math.max(0, 1 - Math.abs(forward) / (forward > 0 ? 3.5 : 2))
  const shift = Math.sign(side || 1) * Math.max(0, 1.05 - Math.abs(side)) * approach
  const x = p.x + Math.sin(p.angle) * shift,
    z = p.z - Math.cos(p.angle) * shift
  return {
    room: path.spaceId,
    stop,
    at: [x, z],
    floor: path.floor,
    heading: Math.PI / 2 - p.angle,
    seed,
    stride: (metres * 2 * Math.PI) / PASSENGER_STRIDE_METRES + index,
    distance: Math.hypot(x - frame.visitor[0], z - frame.visitor[1]),
  }
}
