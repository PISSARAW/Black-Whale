import { MathUtils, type PerspectiveCamera } from 'three'
import { actionFor, type Motion } from './childMotion'
import { distance } from './roaming'
import type { Terrain } from './terrain'
import type { Point } from './walking'

interface Frame extends Point {
  motion: Motion
  time: number
  fast: boolean
  yaw: number
}
export interface Leader {
  camera: PerspectiveCamera
  time: number
  terrain: Terrain
  motion: Motion
  fast: boolean
}

export function snapshot(v: Leader): Frame {
  const { x, z } = v.camera.position
  const { grip } = v.motion
  return {
    x,
    z,
    time: v.time,
    yaw: v.camera.rotation.y,
    fast: v.fast,
    motion: { ...v.motion, grip: grip && { ...grip } },
  }
}

function reachable(frame: Frame, p: Point, terrain: Terrain) {
  const { ground } = frame.motion
  const steps = Math.ceil(distance(frame, p) / 0.12)
  for (let i = 1; i <= steps; i++) {
    const level = terrain.floor(
      { x: MathUtils.lerp(frame.x, p.x, i / steps), z: MathUtils.lerp(frame.z, p.z, i / steps) },
      ground,
      0.28,
    )
    if (level === null || Math.abs(level - ground) > 0.28) return false
  }
  return true
}

// Keep a clear space around the leader and each earlier arrival. Check the
// whole lateral step so the formation narrows at doors and on narrow ledges.
function offset(frame: Frame, terrain: Terrain, formation: { group: Point[]; side: number }) {
  const { group, side } = formation
  const flank = { x: frame.x + Math.cos(frame.yaw) * side, z: frame.z - Math.sin(frame.yaw) * side }
  const clear = (p: Point) => group.every((other) => distance(other, p) > 0.78)
  if (clear(flank) && reachable(frame, flank, terrain)) return flank
  if (clear(frame)) return frame
  for (let i = 0; i < 24; i++) {
    const angle = frame.yaw + (i % 2 ? -1 : 1) * (0.85 + Math.floor((i % 8) / 2) * 0.79)
    const radius = 1.12 + Math.floor(i / 8) * 0.85
    const dx = Math.sin(angle) * radius,
      dz = Math.cos(angle) * radius
    const p = { x: frame.x + dx, z: frame.z + dz }
    if (!clear(p)) continue
    if (reachable(frame, p, terrain)) return p
  }
  return frame
}

function align(next: Point, frame: Frame, terrain: Terrain) {
  const motion = { ...frame.motion }
  if (!motion.grip && distance(next, frame) > 0.001) {
    const y = terrain.floor(next, motion.ground, 0.32)
    if (y === null || Math.abs(y - motion.ground) > 0.45)
      Object.assign(next, { x: frame.x, z: frame.z })
    else {
      motion.feet += y - motion.ground
      motion.ground = y
    }
  }
  return motion
}

export function companion(start: Point, slot: number) {
  const delay = 380 + slot * 410
  const side = slot % 2 ? 0.86 : -0.86
  const trail: Frame[] = []
  let position: Point = { x: start.x, z: start.z }
  let yaw = 0,
    cycle = 0,
    last = 0
  let regroup = false
  let bearing = 0
  function reset() {
    trail.length = 0
    regroup = true
    last = 0
  }
  function turn(next: Point, leader: Point, state: { moved: number; motion: Motion }) {
    const { motion, moved } = state
    const look = moved > 0.001 ? next : leader
    if (distance(look, position) > 0.001) yaw = Math.atan2(look.x - position.x, look.z - position.z)
    if (motion.grip)
      yaw = Math.atan2(
        motion.grip.end.x - motion.grip.start.x,
        motion.grip.end.z - motion.grip.start.z,
      )
  }
  function delayed(leader: Frame) {
    const previous = trail.at(-1)
    if (!previous || distance(previous, leader) > 0.001) bearing = leader.yaw
    trail.push({ ...leader, yaw: bearing })
    while (trail.length > 1 && trail[1].time <= last - delay) trail.shift()
    return trail[0]
  }
  function destination(frame: Frame, terrain: Terrain, group: Point[]) {
    // Converge on the actual takeoff point before a ledge.
    if (frame.motion.grip || trail.some((f) => f.time - frame.time < 300 && f.motion.grip))
      return frame
    return offset(frame, terrain, { group, side })
  }
  function advance(leader: Frame, terrain: Terrain, group: Point[]) {
    const dt = last ? Math.min((leader.time - last) / 1000, 0.35) : 0.016
    last = leader.time
    const frame = delayed(leader)
    const motion = frame.motion
    const target = destination(frame, terrain, group)
    const gap = distance(position, target)
    const speed = frame.fast ? 9 : 4
    const t = regroup || motion.grip ? 1 : Math.min(1, (dt * speed) / Math.max(0.001, gap))
    const next = {
      x: MathUtils.lerp(position.x, target.x, t),
      z: MathUtils.lerp(position.z, target.z, t),
    }
    const moved = regroup ? 0 : distance(position, next)
    regroup = false
    const motionAtPoint = align(next, frame, terrain)
    turn(next, leader, { moved, motion })
    position = next
    const action = actionFor(motion, moved, frame.fast)
    cycle += moved / (action === 'run' ? 1.68 : 0.89)
    return { ...position, motion: motionAtPoint, action, cycle, yaw }
  }
  return { advance, reset, slot }
}
export type Pose = ReturnType<ReturnType<typeof companion>['advance']>
