import type { Vector3 } from 'three'
import type { TierPlan } from './blueprint'
import type { WallSegment } from '@black-whale/scene-kit/tour/types'

export interface EncounterScene {
  room?: string
  plan: (Pick<TierPlan, 'walls' | 'structures'> & Partial<Pick<TierPlan, 'spaces'>>) | null
  extras: readonly WallSegment[]
}
interface Ray {
  from: Vector3
  to: Vector3
}
interface Screen {
  wall: WallSegment
  bottom: number
  top: number
}
const cache = new WeakMap<NonNullable<EncounterScene['plan']>, Map<string, Screen[]>>()

function screens(plan: NonNullable<EncounterScene['plan']>) {
  const known = cache.get(plan)
  if (known) return known
  const rooms = new Map<string, Screen[]>()
  const objects = new Map(plan.structures.map((s) => [s.id, s]))
  for (const wall of plan.walls) {
    const item = wall.structureId ? objects.get(wall.structureId) : undefined
    const list = rooms.get(wall.spaceId) ?? []
    list.push({ wall, bottom: item?.base ?? 0, top: item ? item.base + item.height : Infinity })
    rooms.set(wall.spaceId, list)
  }
  cache.set(plan, rooms)
  return rooms
}

/** Fraction of the eye-to-eye segment intercepted by this edge. */
function crossing({ from, to }: Ray, { start, end }: WallSegment) {
  const dx = to.x - from.x,
    dz = to.z - from.z
  const wx = end[0] - start[0],
    wz = end[1] - start[1]
  const det = dx * wz - dz * wx
  if (Math.abs(det) < 1e-8) return null
  const x = start[0] - from.x,
    z = start[1] - from.z
  const t = (x * wz - z * wx) / det
  const u = (x * dz - z * dx) / det
  return t > 0 && t < 1 && u >= 0 && u <= 1 ? t : null
}

export function clearView(scene: EncounterScene, room: string, ray: Ray) {
  if (!scene.plan || scene.room !== room) return false
  for (const screen of screens(scene.plan).get(room) ?? []) {
    const t = crossing(ray, screen.wall)
    if (t === null) continue
    const height = 1.6 + t * (ray.to.y - ray.from.y - 1.6)
    if (height >= screen.bottom && height <= screen.top) return false
  }
  return !scene.extras.some((w) => crossing(ray, w) !== null)
}

const habits = {
  watch: { delay: 0.14, focus: 4, rest: 0.65, pause: 1.55 },
  assess: { delay: 0.23, focus: 2.6, rest: 0.38, pause: 0.85 },
  welcome: { delay: 0.26, focus: 1.9, rest: 0.24, pause: 1.05 },
  quiet: { delay: 0.38, focus: 1.1, rest: 0.05, pause: 0 },
}
type Style = keyof typeof habits
export interface Observation {
  seconds: number
  weight: number
  yaw: number
  pitch: number
}
const ramp = (n: number) => Math.min(1, Math.max(0, n))
function outsideTimeline(dt: number) {
  return dt < 0 || dt > 1
}
function pauses(age: number, duration: number, weight: number) {
  return age > 0 && age < duration && weight > 0.45
}
const empty = { weight: 0, yaw: 0, pitch: 0, nod: 0, pause: false }

/** Memory belongs to one local encounter, never to the chapter or saved profile. */
export class Encounter {
  private last = -Infinity
  private started = -Infinity
  private seen = -Infinity
  private familiar = false
  private focus = 0
  private yaw = 0
  private pitch = 0

  update(style: Style, obs: Observation) {
    const now = obs.seconds
    const dt = now - this.last
    if (outsideTimeline(dt)) this.reset()
    const reacquire =
      this.started === -Infinity || (this.last !== this.seen && now - this.seen > 0.65)
    this.last = now
    if (obs.weight <= 0) return this.release(now)
    const habit = habits[style]
    if (reacquire) {
      this.familiar = now - this.seen < 12 && this.seen - this.started > habit.delay
      this.started = now
    }
    this.seen = now
    const age = now - this.started - habit.delay * (this.familiar ? 0.5 : 1)
    const interest = 1 - (1 - habit.rest) * ramp((age - habit.focus) / 0.7)
    this.focus = obs.weight * ramp(age / 0.25) * interest
    this.yaw = obs.yaw
    this.pitch = obs.pitch
    const greet = style === 'welcome' || this.familiar
    const nod = greet ? Math.sin(Math.PI * ramp((age - 0.18) / 0.52)) * this.focus : 0
    const pause = pauses(age, habit.pause, obs.weight)
    return { weight: this.focus, yaw: this.yaw, pitch: this.pitch, nod, pause }
  }
  private release(now: number) {
    const fade = 1 - ramp((now - this.seen) / 0.55)
    return { ...empty, weight: this.focus * fade, yaw: this.yaw, pitch: this.pitch }
  }
  private reset() {
    this.seen = this.started = -Infinity
    this.focus = 0
    this.familiar = false
  }
}
