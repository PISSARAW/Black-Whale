import { SPRINT_SPEED, WALK_SPEED, VISITOR_RADIUS } from '../../walking/gait'
import type { Visitor } from './arrival'
import { scale, type Point, type Box } from './metres'
export type Space = {
  accepts?: (p: Point) => boolean
  walls: Box[]
  nearbyWalls?: (p: Point) => Box[]
  shore: number
  floor: (p: Point) => number
}
export function clear(s: Space, p: Point) {
  if (s.accepts) return s.accepts(p)
  const r = VISITOR_RADIUS
  if (p.x < s.shore + r || p.z < r || Math.max(p.x, p.z) > 10 * scale - r) return false
  return !(s.nearbyWalls?.(p) ?? s.walls).some(
    (b) => p.x > b.x - r && p.x < b.x + b.w + r && p.z > b.z - r && p.z < b.z + b.d + r,
  )
}
export function move(
  s: Space,
  v: Visitor,
  input: { dt: number; turn: number; forward: number; run: boolean },
) {
  const dt = Math.min(0.1, Math.max(0, input.dt))
  v.yaw += input.turn * dt * 1.95
  const d = dt * input.forward * (input.run ? SPRINT_SPEED : WALK_SPEED)
  const count = Math.ceil(Math.abs(d) / 0.1)
  for (let i = 0; i < count; i++) {
    const next = { x: v.x + (Math.sin(v.yaw) * d) / count, z: v.z + (Math.cos(v.yaw) * d) / count }
    if (!clear(s, next) || Math.abs(s.floor(v) - s.floor(next)) > 0.21) break
    v.x = next.x
    v.z = next.z
    v.walked += Math.abs(d / count)
  }
}

export const movementKeys = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  ...'wsadzq',
  'Shift',
])
