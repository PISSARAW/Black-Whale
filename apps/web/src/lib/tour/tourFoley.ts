import type { Vector3, Object3D } from 'three'
import { currentGraph } from '@black-whale/scene-kit/audio/steps/graph'
import { renderCue, type Cue } from '../audio/steps/foley'
import type { Facing } from '@black-whale/scene-kit/audio/ears'
import type { Space, Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'
import type { TierPlan } from './blueprint'
import type { BuiltTierView } from './TierView'
import type { Passenger } from './crowdFlow'
import type { AnimatedDoor } from './doorAnimator'
import type { Passage } from './passage.svelte'
import { footingOf } from './footing'
import { strideOf } from './humanSceneCarry'
import { WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'
import { clearView } from './npcEncounter'

interface Actor {
  root: Object3D
  presence?: { room: string }
}
export interface SoundFrame extends Facing {
  enabled: boolean
  eye: Vector3
  room: Space | null | undefined
  plan: TierPlan
  extras: readonly WallSegment[]
  deck: BuiltTierView | null
  passengers: readonly Passenger[]
  actors: Record<string, Actor | undefined>
  phase: Passage['phase']
}

interface Walker {
  key: string
  at: Vec2
  floor: number
  index: number
  distance: number
}
function walkers(f: SoundFrame) {
  const list: Walker[] = []
  for (const p of f.passengers) {
    if (p.room !== f.room?.id || p.distance > 10) continue
    list.push({
      key: String(p.seed),
      at: p.at,
      floor: p.floor,
      distance: p.distance,
      index: Math.floor(p.stride / Math.PI + 0.5),
    })
  }
  addActors(list, f)
  return list.sort((a, b) => a.distance - b.distance).slice(0, 4)
}

function addActors(list: Walker[], f: SoundFrame) {
  for (const [key, actor] of Object.entries(f.actors)) {
    if (!actor?.root.visible || actor.presence?.room !== f.room?.id) continue
    const clock = strideOf(actor.root)
    if (clock === undefined) continue
    const { x, y, z } = actor.root.position
    const distance = Math.hypot(x - f.eye.x, z - f.eye.z)
    if (distance > 10) continue
    list.push({
      key,
      at: [x, z],
      floor: y,
      distance,
      index: Math.floor((2 * clock) / WALK_STRIDE_SECONDS + 0.5),
    })
  }
}

function foot(f: SoundFrame, p: Walker): Cue {
  const from = f.eye.clone().set(p.at[0], p.floor, p.at[1])
  const blocked = !clearView({ room: f.room!.id, plan: f.plan, extras: f.extras }, f.room!.id, {
    from,
    to: f.eye,
  })
  const offset = from.sub(f.eye)
  return {
    kind: 'step',
    offset,
    blocked,
    index: p.index,
    floor: footingOf(f.room!.category, f.plan.tier.elevation),
  }
}

function lift(phase: SoundFrame['phase'], f: Facing): Cue | null {
  if (phase !== 'closing' && phase !== 'opening') return null
  const y = phase === 'closing' ? -0.6 : 0.65
  return {
    kind: phase === 'closing' ? 'depart' : 'arrive',
    offset: { x: -Math.sin(f.heading), y, z: -Math.cos(f.heading) },
  }
}

export class TourFoley {
  private previous = new Map<string, number>()
  private doors = new WeakMap<AnimatedDoor, boolean>()
  private phase: SoundFrame['phase'] = 'idle'
  private lastStep = -Infinity
  private lastDoor = -Infinity
  private room?: string
  private active = false

  update(f: SoundFrame) {
    const graph = currentGraph()
    if (!graph || graph.context.state !== 'running') {
      this.reset()
      return
    }
    for (const cue of this.sample(f, graph.context.currentTime)) renderCue(graph, cue, f)
  }

  private reset() {
    if (!this.active) return
    this.active = false
    this.previous.clear()
    this.doors = new WeakMap()
    this.lastStep = this.lastDoor = -Infinity
    this.room = undefined
    this.phase = 'idle'
  }

  sample(f: SoundFrame, now: number) {
    const cues: Cue[] = []
    if (!f.enabled) {
      this.reset()
      return cues
    }
    this.active = true
    this.trip(f, cues)
    if (this.room !== f.room?.id || f.phase !== 'idle') this.previous.clear()
    this.room = f.room?.id
    if (!f.room || f.phase !== 'idle') return cues
    const door = this.door(f, now)
    if (door) cues.push(door)
    const step = this.step(f, now)
    if (step) cues.push(step)
    return cues
  }
  private trip(f: SoundFrame, cues: Cue[]) {
    if (f.phase !== this.phase) {
      this.phase = f.phase
      const signal = lift(f.phase, f)
      if (signal) cues.push(signal)
    }
  }
  private step(f: SoundFrame, now: number) {
    const next = new Map<string, number>()
    let cue: Cue | undefined
    for (const p of walkers(f)) {
      next.set(p.key, p.index)
      const last = this.previous.get(p.key)
      if (last === undefined || last + 1 !== p.index || now - this.lastStep < 0.105) continue
      this.lastStep = now
      cue = foot(f, p)
    }
    this.previous = next
    return cue
  }

  private door(f: SoundFrame, now: number) {
    let cue: Cue | undefined
    for (const door of adjacentDoors(f)) {
      const changed = this.changed(door)
      if (!changed || now - this.lastDoor < 0.15) continue
      const x = door.center[0] - f.eye.x,
        z = door.center[1] - f.eye.z
      if (Math.hypot(x, z) > 6) continue
      this.lastDoor = now
      cue = {
        kind: door.targetProgress ? 'open' : 'close',
        offset: { x, y: door.floor + 1 - f.eye.y, z },
      }
    }
    return cue
  }

  private changed(door: AnimatedDoor) {
    const before = this.doors.get(door)
    const open = door.targetProgress > 0
    this.doors.set(door, open)
    return before !== undefined && before !== open
  }
}

function* adjacentDoors(f: SoundFrame) {
  for (const room of f.deck?.rooms ?? []) {
    if (!room.mesh.visible) continue
    for (const door of room.doors?.animatedDoors ?? []) {
      if (door.rooms?.includes(f.room!.id)) yield door
    }
  }
}
