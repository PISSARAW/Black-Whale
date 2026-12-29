import { getContext, setContext } from 'svelte'
import type { PerspectiveCamera, Raycaster, Vector2 } from 'three'
import { floorOf, spaceAt, type TierPlan } from './blueprint'
import type { Vec2 } from './types'
import type { BuiltTierView } from './TierView'
import type { WalkExit } from './walkExits'
import { distance, floorRoute } from './floorRoute'
import { TAP_SLOP } from './sceneOptics'
import { pointInPolygon, structureFootprint } from './geometry'

export interface ViewPose {
  at: Vec2
  heading: number
  pitch: number
  space: string
}
interface Frame {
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
function floorHit(frame: Frame, aim: Vector2): Vec2 | null {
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
  if (Math.abs(rise) < 0.06) return at
  return plan.structures.some(
    (s) =>
      s.kind === 'platform' &&
      s.spaceId === space.id &&
      Math.abs(s.base + s.height - rise) < 0.06 &&
      pointInPolygon(at, structureFootprint(s)),
  )
    ? at
    : null
}

export class VisitWalk {
  private frame: Frame | null = null
  private press: Vec2 | null = null
  private path: Vec2[] = []
  private lastGap = Infinity
  private stuck = 0
  private crossing: string | null = null
  private timer: ReturnType<typeof setTimeout> | undefined
  destination = $state.raw<Vec2 | null>(null)
  blocked = $state(false)
  plan = $state.raw<TierPlan | null>(null)
  entry = $state.raw<Vec2 | null>(null)
  showArrows = $state(true)
  constructor(readonly openPlan: () => void) {}

  update(frame: Frame) {
    if (
      this.frame?.room !== frame.room ||
      this.plan !== frame.plan ||
      (this.frame && distance(this.frame.at, frame.at) > 1.5)
    )
      this.entry = frame.at
    this.frame = frame
    if (this.plan !== frame.plan) this.plan = frame.plan
  }

  pose(): ViewPose | null {
    const f = this.frame
    return f?.room ? { space: f.room, at: f.at, heading: f.heading, pitch: f.pitch } : null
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
    } else this.start(exit.at, exit.crossing ? exit.room.id : null)
  }
  private start(at: Vec2, crossing: string | null = null) {
    this.cancel()
    if (!this.frame) return
    this.path = floorRoute(this.frame.plan, this.frame.at, at)
    if (!this.path.length) return this.reject()
    this.crossing = crossing
    this.destination = at
  }
  cancel() {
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
    this.frame = null
    this.plan = null
    this.entry = null
  }
  private target(at: Vec2) {
    while (this.path.length > 1 && distance(at, this.path[0]) < 0.24) {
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
