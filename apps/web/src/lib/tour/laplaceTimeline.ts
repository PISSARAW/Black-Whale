import type { NenTechniqueAction, NenTechniqueState } from '@black-whale/nen-engine'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

export const LAPLACE_SECONDS = 10

export type LaplacePhase = 'idle' | 'vision' | 'replay'

export interface LaplaceCue {
  action: NenTechniqueAction['type'] | 'OBJECT'
  seconds: number
  target?: string
}

export interface LaplacePose {
  tierId: string
  position: Vec2
  yaw: number
  pitch: number
  ground: number
  eye: number
  stride: number
  moving: boolean
  seated: boolean
}

interface Sample<T> {
  seconds: number
  value: T
}

export class LaplaceTrack<T> {
  private readonly frames: Sample<T>[] = []

  get first(): T | undefined {
    return this.frames[0]?.value
  }

  add(seconds: number, value: T): void {
    if (this.frames.at(-1)?.seconds === seconds) this.frames.pop()
    this.frames.push({ seconds, value })
  }

  at(seconds: number, blend?: (from: T, to: T, fraction: number) => T): T | undefined {
    let low = 0
    let high = this.frames.length
    while (low < high) {
      const index = (low + high) >>> 1
      if (this.frames[index].seconds <= seconds) low = index + 1
      else high = index
    }
    const before = this.frames[low - 1]
    const after = this.frames[low]
    if (!before) return undefined
    if (!blend || !after) return before.value
    return blend(
      before.value,
      after.value,
      (seconds - before.seconds) / (after.seconds - before.seconds),
    )
  }
}

function angleBetween(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from))
}

function interpolatePose(from: LaplacePose, to: LaplacePose, fraction: number): LaplacePose {
  if (
    from.tierId !== to.tierId ||
    Math.hypot(to.position[0] - from.position[0], to.position[1] - from.position[1]) > 1
  )
    return from
  const lerp = (a: number, b: number) => a + (b - a) * fraction
  return {
    ...from,
    position: [lerp(from.position[0], to.position[0]), lerp(from.position[1], to.position[1])],
    yaw: from.yaw + angleBetween(from.yaw, to.yaw) * fraction,
    pitch: lerp(from.pitch, to.pitch),
    ground: lerp(from.ground, to.ground),
    eye: lerp(from.eye, to.eye),
    stride: lerp(from.stride, to.stride),
  }
}

interface LaplaceEvent {
  seconds: number
  replay: () => void
}

export class LaplaceTimeline {
  phase: LaplacePhase = 'idle'
  ready = false
  onSecond?: (clock: number, elapsed: number, phase: LaplacePhase) => void
  elapsed = 0
  generation = 0
  private clockOffset = 0
  gestureAt = -Infinity
  replayNen: NenTechniqueState | undefined
  cue: LaplaceCue | undefined
  private duration = LAPLACE_SECONDS
  private originClock = 0
  private poses = new LaplaceTrack<LaplacePose>()
  private events: LaplaceEvent[] = []
  private cursor = 0
  private restore: ((seconds: number) => void) | null = null

  begin(restore: (seconds: number) => void): boolean {
    if (this.phase !== 'idle') return false
    this.generation++
    this.poses = new LaplaceTrack()
    this.events = []
    this.cursor = 0
    this.elapsed = 0
    this.gestureAt = -Infinity
    this.restore = restore
    this.phase = 'vision'
    return true
  }

  recordPose(pose: LaplacePose): void {
    if (this.phase === 'vision')
      this.poses.add(this.elapsed, { ...pose, position: [...pose.position] })
  }

  record(replay: () => void): void {
    if (this.phase === 'vision') this.events.push({ seconds: this.elapsed, replay })
  }

  gesture(): void {
    const seconds = this.elapsed
    this.record(() => {
      this.gestureAt = seconds
    })
  }

  recordNen(action: NenTechniqueAction, state: NenTechniqueState): void {
    if (this.phase !== 'vision') return
    this.recordCue(action.type, action.type === 'SHU' ? action.objectId : undefined)
    this.record(() => {
      this.replayNen = state
    })
  }

  recordCue(action: LaplaceCue['action'], target?: string): void {
    if (this.phase !== 'vision') return
    const cue: LaplaceCue = { action, seconds: this.elapsed, target }
    this.cue = cue
    this.record(() => {
      this.cue = cue
    })
  }

  get pose(): LaplacePose | undefined {
    return this.phase === 'replay' ? this.poses.at(this.elapsed, interpolatePose) : undefined
  }

  clock(wallSeconds: number): number {
    return this.phase === 'idle' ? wallSeconds - this.clockOffset : this.originClock + this.elapsed
  }

  advance(delta: number, pose: LaplacePose, wallSeconds: number): LaplacePose | undefined {
    const second = Math.floor(this.elapsed)
    if (this.phase === 'vision') {
      if (!this.poses.first) {
        this.originClock = wallSeconds - this.clockOffset
        this.recordPose(pose)
        return undefined
      }
      if (this.elapsed >= LAPLACE_SECONDS) return this.rewind(wallSeconds)
      this.elapsed = Math.min(LAPLACE_SECONDS, this.elapsed + delta)
    } else if (this.phase === 'replay') {
      if (this.elapsed >= this.duration) {
        this.clockOffset = wallSeconds - (this.originClock + this.duration)
        this.clear()
      } else this.elapsed = Math.min(this.duration, this.elapsed + delta)
    }
    if (this.phase !== 'idle' && Math.floor(this.elapsed) > second)
      this.onSecond?.(this.clock(wallSeconds), Math.floor(this.elapsed), this.phase)
    return undefined
  }

  applyEvents(): void {
    if (this.phase !== 'replay') return
    while (this.events[this.cursor]?.seconds <= this.elapsed) this.events[this.cursor++].replay()
  }

  dispose(): void {
    const restore = this.restore
    this.restore = null
    this.clear()
    restore?.(0)
  }

  private rewind(wallSeconds: number): LaplacePose | undefined {
    const origin = this.poses.first
    this.duration = this.elapsed
    if (origin) this.clockOffset = wallSeconds - this.originClock
    this.elapsed = 0
    this.cue = undefined
    this.replayNen = undefined
    const restore = this.restore
    this.restore = null
    if (origin && this.duration > 0) this.phase = 'replay'
    else this.clear()
    restore?.(this.duration)
    return origin
  }

  private clear(): void {
    this.phase = 'idle'
    this.poses = new LaplaceTrack()
    this.events = []
    this.cursor = 0
    this.gestureAt = -Infinity
    this.cue = undefined
    this.replayNen = undefined
  }
}
