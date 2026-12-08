import type { Vector3 } from 'three'
import { DOOR_MAX_VERTICAL_GAP, DOOR_OPEN_RADIUS, type AnimatedDoor } from './doorAnimator'
import { disturbDust, driftDust, type Dust, type DustImpulse } from './dust'
import type { BuiltTierView, TierRoomView } from './TierView'
import { LaplaceTrack, type LaplaceTimeline } from './laplaceTimeline'

type DoorPose = [progress: number, target: number]

interface DustState {
  positions: Float32Array
  heights: Float32Array
  push: Float32Array
}

interface DustTape {
  frames: LaplaceTrack<Float32Array>
  initial: DustState
  final: DustState
  instance: Dust
}

function dustState(dust: Dust): DustState {
  return {
    positions: dust.positions.slice(),
    heights: dust.heights.slice(),
    push: dust.push.slice(),
  }
}

function restoreDust(dust: Dust, state: DustState): void {
  dust.positions.set(state.positions)
  dust.heights.set(state.heights)
  dust.push.set(state.push)
}

function doorPose(door: AnimatedDoor): DoorPose {
  return [door.openProgress, door.targetProgress]
}

interface DustFrame {
  delta: number
  clock: number
  impulses: readonly DustImpulse[]
}

interface DoorFrame {
  delta: number
  eye: Vector3
}

export class LaplaceRoomReplay {
  private generation = 0
  private readonly dust = new Map<string, DustTape>()
  private readonly doors = new Map<
    string,
    { initial: DoorPose; frames: LaplaceTrack<DoorPose>; instance: AnimatedDoor }
  >()
  private readonly divergedDoors = new Set<string>()

  constructor(private readonly timeline: LaplaceTimeline) {}

  begin(): void {
    if (this.generation === this.timeline.generation) return
    this.generation = this.timeline.generation
    this.clear()
  }

  restore(): void {
    for (const tape of this.dust.values()) {
      tape.final = dustState(tape.instance)
      restoreDust(tape.instance, tape.initial)
    }
    for (const tape of this.doors.values()) tape.instance.restore(...tape.initial)
  }

  finish(): void {
    for (const tape of this.dust.values())
      if (tape.instance.positions.length === tape.final.positions.length)
        restoreDust(tape.instance, tape.final)
    this.clear()
  }

  private clear(): void {
    this.dust.clear()
    this.doors.clear()
    this.divergedDoors.clear()
  }

  stepDust(room: TierRoomView, frame: DustFrame): boolean {
    const { dust, motes, spaceId } = room
    if (!dust || !motes) return false
    const { phase, elapsed } = this.timeline
    if (phase === 'vision') {
      this.captureDust(spaceId, dust, frame)
    } else {
      const tape = this.dust.get(spaceId)
      const positions = tape?.frames.at(elapsed)
      if (!tape || !positions || positions.length !== dust.positions.length) return false
      tape.instance = dust
      dust.positions.set(positions)
    }
    motes.geometry.attributes.position.needsUpdate = true
    return true
  }

  private captureDust(id: string, dust: Dust, frame: DustFrame): void {
    let tape = this.dust.get(id)
    if (!tape || tape.initial.positions.length !== dust.positions.length) {
      const initial = dustState(dust)
      tape = { initial, final: initial, frames: new LaplaceTrack(), instance: dust }
      this.dust.set(id, tape)
      tape.frames.add(0, initial.positions)
    }
    tape.instance = dust
    if (this.timeline.elapsed === 0) return
    driftDust(dust, frame.delta, frame.clock)
    for (const impulse of frame.impulses) disturbDust(dust, impulse)
    tape.frames.add(this.timeline.elapsed, dust.positions.slice())
  }

  stepDoors(decks: Iterable<BuiltTierView>, frame: DoorFrame): void {
    for (const deck of decks) {
      for (const room of deck.rooms) {
        const group = room.doors
        if (!group?.animatedDoors) continue
        group.frameDriven ??= () => this.timeline.phase !== 'idle'
        for (const [index, door] of group.animatedDoors.entries())
          this.stepDoor(`${room.spaceId}:${index}`, door, frame)
      }
    }
  }

  private stepDoor(id: string, door: AnimatedDoor, { eye, delta }: DoorFrame): void {
    const { phase, elapsed } = this.timeline
    const visitor = eye
    const tape = this.doors.get(id)
    if (phase === 'vision') {
      const capture = tape ?? {
        initial: doorPose(door),
        frames: new LaplaceTrack<DoorPose>(),
        instance: door,
      }
      capture.instance = door
      if (elapsed > 0) door.update(visitor, delta)
      capture.frames.add(elapsed, doorPose(door))
      this.doors.set(id, capture)
      return
    }
    const recorded = tape?.frames.at(elapsed, (from, to, along) => [
      from[0] + (to[0] - from[0]) * along,
      from[1],
    ])
    if (recorded && !this.doorDiverged(id, door, { eye, target: recorded[1] }))
      door.restore(...recorded)
    else door.update(visitor, delta)
  }

  private doorDiverged(
    id: string,
    door: AnimatedDoor,
    { eye, target }: { eye: Vector3; target: number },
  ): boolean {
    if (
      target === 0 &&
      Math.abs(eye.y - (door.floor + door.height / 2)) <= DOOR_MAX_VERTICAL_GAP &&
      Math.hypot(eye.x - door.center[0], eye.z - door.center[1]) <= DOOR_OPEN_RADIUS
    )
      this.divergedDoors.add(id)
    return this.divergedDoors.has(id)
  }
}

interface RoomDustFrame {
  cameraAt: Vector3
  delta: number
  seconds: number
  aura: number
  decks: Iterable<BuiltTierView | null>
  replay: LaplaceRoomReplay | null
}

export class TourRoomDust {
  private last: readonly [number, number, number] | null = null

  reset(): void {
    this.last = null
  }

  update({ cameraAt, delta, seconds, aura, decks, replay }: RoomDustFrame): void {
    const { x, y, z } = cameraAt
    const at = [x, y, z] as const
    const travelled = this.last
      ? Math.hypot(x - this.last[0], y - this.last[1], z - this.last[2])
      : 0
    this.last = at
    const wake = Math.min(0.22, delta > 0 ? (travelled / delta) * 0.1 : 0)
    const impulses: DustImpulse[] = []
    if (wake > 0.002) impulses.push({ at, radius: 1.9, strength: wake })
    if (aura > 0) impulses.push({ at, radius: 4.5, strength: aura * 0.3 })
    if (!stepDustClouds(decks, { delta, clock: seconds, impulses }, replay)) this.reset()
  }
}

function stepDustClouds(
  decks: Iterable<BuiltTierView | null>,
  frame: DustFrame,
  replay: LaplaceRoomReplay | null,
): boolean {
  let hasDust = false
  for (const deck of decks) {
    for (const room of deck?.rooms ?? []) {
      if (stepRoomDust(room, frame, replay)) hasDust = true
    }
  }
  return hasDust
}

function stepRoomDust(
  room: TierRoomView,
  frame: DustFrame,
  replay: LaplaceRoomReplay | null,
): boolean {
  const { dust, motes } = room
  if (!dust || !motes || (!replay && !motes.visible)) return false
  if (replay?.stepDust(room, frame)) return true
  driftDust(dust, frame.delta, frame.clock)
  for (const impulse of frame.impulses) disturbDust(dust, impulse)
  motes.geometry.attributes.position.needsUpdate = true
  return true
}
