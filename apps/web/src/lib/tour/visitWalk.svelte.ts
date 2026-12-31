import { getContext, setContext } from 'svelte'
import type { PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three'
import { floorOf, spaceAt, type TierPlan } from './blueprint'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { BuiltTierView } from './TierView'
import type { WalkExit } from './walkExits'
import { distance, floorRoute } from './floorRoute'
import { VisitPreferences } from './visitPreferences.svelte'
import { pathLength } from './visitDirections'
import { VisitCinema } from './visitCinema.svelte'
import { VisitLens } from './visitLens.svelte'
import { angleGap } from './reporting'
import { TAP_SLOP } from '@black-whale/scene-kit/tour/sceneOptics'
import { pointInPolygon, structureFootprint } from './geometry'

export interface ViewPose {
  at: Vec2
  heading: number
  pitch: number
  zoom?: number
  space: string
}
export interface WalkFrame {
  camera: PerspectiveCamera
  picker: Raycaster
  visible: BuiltTierView | null
  plan: TierPlan
  at: Vec2
  heading: number
  pitch: number
  room: string | null
  reset: () => void
  cross: () => void
  available: string | null
}
interface Stride {
  at: Vec2
  pace: number
  delta: number
  moving: boolean
  enabled: boolean
}
export function floorHit(frame: WalkFrame, aim: Vector2): Vec2 | null {
  const point = floorSurface(frame, aim)
  return point ? [point.x, point.z] : null
}
export function floorSurface(frame: WalkFrame, aim: Vector2): Vector3 | null {
  const { picker, camera, visible, plan } = frame
  if (!visible) return null
  picker.setFromCamera(aim, camera)
  const meshes = visible.rooms.filter((r) => r.mesh.visible).map((r) => r.mesh)
  const [hit] = picker.intersectObjects(meshes, false)
  if (!hit?.face || hit.face.normal.y < 0.85) return null
  const at: Vec2 = [hit.point.x, hit.point.z]
  const space = spaceAt(plan, at)
  if (!space) return null
  const rise = hit.point.y - floorOf(space, plan.tier)
  if (Math.abs(rise) < 0.06) return hit.point
  return plan.structures.some(
    (s) =>
      s.kind === 'platform' &&
      s.spaceId === space.id &&
      Math.abs(s.base + s.height - rise) < 0.06 &&
      pointInPolygon(at, structureFootprint(s)),
  )
    ? hit.point
    : null
}

export class VisitWalk {
  private frame: WalkFrame | null = null
  private press: Vec2 | null = null
  private path: Vec2[] = []
  private tailLength = 0
  private lastGap = Infinity
  private stuck = 0
  private crossing: string | null = null
  private timer: ReturnType<typeof setTimeout> | undefined
  destination = $state.raw<Vec2 | null>(null)
  blocked = $state(false)
  plan = $state.raw<TierPlan | null>(null)
  entry = $state.raw<Vec2 | null>(null)
  readonly prefs = new VisitPreferences()
  readonly lens = new VisitLens()
  readonly cinema = new VisitCinema()
  remaining = $state(0)
  private following = false
  activeExit = $state.raw<WalkExit | null>(null)
  cursor: Vector2 | null = null
  paint: ((frame: WalkFrame) => void) | null = null
  get showArrows() {
    return this.prefs.guides
  }
  set showArrows(value: boolean) {
    this.prefs.arrows = value
  }
  constructor(readonly openPlan: () => void) {}

  update(frame: WalkFrame) {
    if (
      this.frame?.room !== frame.room ||
      this.plan !== frame.plan ||
      (this.frame && distance(this.frame.at, frame.at) > 1.5)
    )
      this.entry = frame.at
    this.frame = frame
    if (this.plan !== frame.plan) this.plan = frame.plan
    this.paint?.(frame)
  }

  pose(): ViewPose | null {
    const f = this.frame
    return f?.room
      ? { space: f.room, at: f.at, heading: f.heading, pitch: f.pitch, zoom: this.lens.zoom }
      : null
  }

  turn(heading: number, delta: number, calm: boolean) {
    if (this.prefs.mode === 'cinema' && !this.lens.dimming)
      return this.cinema.pan(heading, delta, calm)
    if (!this.following || calm || !this.frame || !this.path.length) return heading
    const [x, z] = this.frame.at
    const target = this.path[Math.min(this.path.length - 1, 2)]
    const desired = Math.atan2(x - target[0], z - target[1])
    return heading + angleGap(desired, heading) * -Math.expm1(-delta * 5)
  }

  manualLook() {
    this.cinema.pause()
    this.following = false
    this.cursor = null
  }

  go(arrive: () => void, calm: boolean) {
    this.cancel()
    this.lens.travel(arrive, calm || !this.frame?.room)
  }

  recenter() {
    this.cancel()
    this.frame?.reset()
  }

  down(event: MouseEvent) {
    this.press = event.button === 0 ? [event.clientX, event.clientY] : null
  }
  drag(event: MouseEvent) {
    if (this.press && distance(this.press, [event.clientX, event.clientY]) >= TAP_SLOP)
      this.press = null
  }
  up(aim: Vector2) {
    if (this.press) this.tap(aim)
    this.press = null
  }
  tap(aim: Vector2) {
    if (!this.frame) return
    const at = floorHit(this.frame, aim)
    if (at) this.start(at)
    else this.cancel()
  }
  exit(exit: WalkExit) {
    if (exit.crossing && this.frame?.available === exit.room.id) {
      this.cancel()
      this.frame.cross()
    } else {
      this.start(exit.at, exit.crossing ? exit.room.id : null)
      if (this.destination) this.activeExit = exit
    }
  }
  private start(at: Vec2, crossing: string | null = null) {
    this.cancel()
    if (!this.frame) return
    this.path = floorRoute(this.frame.plan, this.frame.at, at)
    if (!this.path.length) return this.reject()
    this.following = this.prefs.mode === 'street'
    this.crossing = crossing
    this.tailLength = pathLength(this.path[0], this.path)
    this.measure(distance(this.frame.at, this.path[0]))
    this.destination = at
  }
  cancel() {
    this.following = false
    this.activeExit = null
    this.remaining = 0
    this.cursor = null
    this.path = []
    this.destination = null
    this.press = null
    this.crossing = null
    this.lastGap = Infinity
    this.stuck = 0
    this.blocked = false
    clearTimeout(this.timer)
  }
  private reject() {
    this.cancel()
    this.blocked = true
    this.timer = setTimeout(() => (this.blocked = false), 1800)
  }
  release() {
    this.cancel()
    this.lens.dispose()
    this.cinema.pause()
    this.paint = null
    this.frame = null
    this.plan = null
    this.entry = null
  }
  private measure(gap: number) {
    this.remaining = Math.max(1, Math.round(gap + this.tailLength))
  }
  private target(at: Vec2) {
    while (this.path.length > 1 && distance(at, this.path[0]) < 0.24) {
      this.tailLength -= distance(this.path[0], this.path[1])
      this.path.shift()
      this.lastGap = Infinity
    }
    return this.path[0]
  }
  private progress(gap: number, delta: number) {
    if (gap < this.lastGap - 0.005) {
      this.stuck = 0
      this.lastGap = gap
    } else this.stuck += delta
    if (this.stuck > 0.85) this.reject()
  }
  steer(input: Stride, wanted: Vec2): Vec2 {
    if (input.moving) this.cinema.pause()
    if (!this.destination) return wanted
    if (!input.enabled || input.moving) {
      this.cancel()
      return wanted
    }
    if (this.crossing && this.frame?.available === this.crossing) {
      this.cancel()
      this.frame.cross()
      return [0, 0]
    }
    const { at, pace, delta } = input
    const next = this.target(at)
    const gap = distance(at, next)
    this.measure(gap)
    if (gap < 0.08) {
      this.cancel()
      return [0, 0]
    }
    this.progress(gap, delta)
    const speed = this.path.length === 1 ? Math.min(pace, gap * 4) : pace
    return [((next[0] - at[0]) * speed) / gap, ((next[1] - at[1]) * speed) / gap]
  }
}
const key = Symbol('tour-walk')
export const provideVisitWalk = (open: () => void) => setContext(key, new VisitWalk(open))
export const visitWalk = () => getContext<VisitWalk | undefined>(key)
