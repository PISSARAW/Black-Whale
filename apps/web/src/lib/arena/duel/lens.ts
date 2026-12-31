import type { PerspectiveCamera } from 'three'
import { cameraClearance } from '$lib/components/tour/cameraClearance'
import type { Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'
import { clamp, ease } from './curves'

export type LensCue = { rush: boolean; steady: boolean; contact: number; lift: number }
type Lens = {
  camera: PerspectiveCamera
  at: Vec2
  ground: number
  eye: number
  yaw: number
  roll: number
  impulse?: Vec2
  thirdPerson: { target: Vec2; walls?: readonly WallSegment[] }
}
const memory = new WeakMap<
  PerspectiveCamera,
  { yaw: number; at: number; angle: number; push: number }
>()
function track(frame: Lens, cue: LensCue, angle: number) {
  const now = performance.now()
  const { camera, yaw } = frame
  const prev = memory.get(camera) ?? { yaw, at: 0, angle, push: 0 }
  const dt = (now - prev.at) / 1000
  const follow = cue.steady || dt > 0.32 ? 1 : 1 - Math.exp(-dt * 17)
  const change = yaw - prev.yaw
  prev.yaw += Math.atan2(Math.sin(change), Math.cos(change)) * follow
  prev.angle += (angle - prev.angle) * follow
  const push = cue.steady ? 0 : cue.contact * 0.21 - (cue.rush ? 0.22 : 0)
  prev.push += (push - prev.push) * follow
  prev.at = now
  memory.set(camera, prev)
  return prev
}
function frameOffset(yaw: number, angle: number, radius: number): Vec2 {
  return [Math.sin(yaw + angle) * radius, Math.cos(yaw + angle) * radius]
}
function clearShot(frame: Lens, angle: number, radius: number) {
  const walls = frame.thirdPerson.walls ?? []
  let best: Vec2 = [0, 0],
    limit = 0
  for (const factor of [1, 0.64, 0.27, 0, -0.55, -1]) {
    const offset = frameOffset(frame.yaw, angle * factor, radius)
    const gap = cameraClearance(frame.at, offset, walls)
    if (gap > limit) {
      limit = gap
      best = offset
    }
    if (limit > 0.91) break
  }
  return { offset: best, limit }
}
// The movement vector still belongs to the player. Only the lens orbits the exchange.
export function duelCamera(frame: Lens, cue: LensCue) {
  const { at, camera, thirdPerson, ground, impulse = [0, 0] } = frame
  const foe = thirdPerson.target
  const gap = Math.hypot(at[0] - foe[0], at[1] - foe[1])
  const close = ease((6 - gap) / 4.3)
  const portrait = clamp((1.35 - camera.aspect) * 1.5)
  const angle = (0.58 + close * 0.51) * (1 - 0.32 * portrait)
  const follow = track(frame, cue, angle)
  const centre = Math.min(gap * 0.5, 1.52)
  const pan = follow.angle + Math.atan2(centre * Math.sin(follow.angle), 2.6)
  const lens = 2.25 + 0.32 * (1 - close) + portrait * (0.88 + 0.67 * (1 - close)) - follow.push
  const radius = (lens * Math.tan((36 * Math.PI) / 180)) / Math.tan((camera.fov * Math.PI) / 360)
  const { offset, limit } = clearShot({ ...frame, yaw: follow.yaw }, pan, radius)
  const weight = limit > 0.64 ? 1 : limit / 0.64
  const height = 0.96 + cue.lift * 0.4
  camera.position.set(
    at[0] + offset[0] * limit,
    ground + 1.33 + 0.36 * (1 - close) + cue.lift * 0.45 + 0.47 * (1 - weight),
    at[1] + offset[1] * limit,
  )
  camera.up.set(0, 1, 0)
  camera.lookAt(
    at[0] - Math.sin(frame.yaw) * centre,
    ground + height,
    at[1] - Math.cos(frame.yaw) * centre,
  )
  camera.rotateX(impulse[1])
  camera.rotateY(impulse[0])
  camera.rotateZ(frame.roll)
}
