import type { Object3D } from 'three'
import { LaplaceTrack, type LaplaceTimeline } from './laplaceTimeline'

type Transform = [x: number, y: number, z: number, qx: number, qy: number, qz: number, qw: number]

interface SeenApparition {
  key: string
  tierId: string
  root: Object3D
}

function transform(root: Object3D): Transform {
  const { position, quaternion } = root
  return [
    position.x,
    position.y,
    position.z,
    quaternion.x,
    quaternion.y,
    quaternion.z,
    quaternion.w,
  ]
}

export class LaplaceApparitions {
  private generation = 0
  private readonly tapes = new Map<string, LaplaceTrack<Transform>>()

  constructor(private readonly timeline: LaplaceTimeline) {}

  sync(apparitions: Record<string, SeenApparition | undefined>): void {
    this.resetTapes()
    const { phase, elapsed } = this.timeline
    if (phase === 'idle') return
    for (const [id, seen] of Object.entries(apparitions)) {
      if (!seen || seen.root.userData.carried) continue
      const key = `${seen.tierId}:${id}:${seen.key}`
      if (phase === 'vision') {
        const tape = this.tapes.get(key) ?? new LaplaceTrack<Transform>()
        tape.add(elapsed, transform(seen.root))
        this.tapes.set(key, tape)
      } else {
        const pose = this.tapes.get(key)?.at(elapsed)
        if (!pose) continue
        seen.root.position.set(pose[0], pose[1], pose[2])
        seen.root.quaternion.set(pose[3], pose[4], pose[5], pose[6])
        seen.root.updateMatrixWorld(true)
      }
    }
  }
  private resetTapes(): void {
    const { phase, generation } = this.timeline
    if (phase === 'idle' || generation !== this.generation) this.tapes.clear()
    this.generation = generation
  }
}
