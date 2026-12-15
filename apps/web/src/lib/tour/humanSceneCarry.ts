import type { Object3D, Vector3 } from 'three'
import type { HumanPose } from './humanAnimation'
import { presenceMotion, type presenceProfile } from './humanPresence'
import { createHumanLocomotion } from './humanLocomotion'

export { createHumanLocomotion as createLocomotion }

type HumanLocomotion = ReturnType<typeof createHumanLocomotion>

/** The parts of a rendered apparition that its walk and its rebuilds touch. */
interface CarriedHuman {
  root: Object3D
  facing?: number
  flown?: Vector3
  positioned?: boolean
  humanAnimate?: unknown
  humanLocomotion?: HumanLocomotion
}

interface SteppedHuman extends CarriedHuman {
  at: readonly [number, number]
  y: number
  humanPose?: HumanPose
  humanHeading?: number
  /** A body worn by the camera: it is where the eyes are, never walking there. */
  presence?: ReturnType<typeof presenceProfile>
  humanPinned?: boolean
}

/** What a rebuilt apparition keeps from the one it replaces. */
export interface HumanCarry {
  facing?: number
  flown?: Vector3
  humanLocomotion?: HumanLocomotion
  position?: Vector3
  angle: number
}

export function preserve(held: CarriedHuman): HumanCarry {
  return {
    facing: held.facing,
    flown: held.flown,
    humanLocomotion: held.humanLocomotion,
    position: held.positioned ? held.root.position.clone() : undefined,
    angle: held.root.rotation.y,
  }
}

/** A rebuilt human keeps its walk controller, so an appearance change does not restart a step. */
export function restore(held: CarriedHuman, saved: unknown): void {
  const previous = saved as HumanCarry | undefined
  held.facing = previous?.facing
  held.flown = previous?.flown
  if (!held.humanAnimate || !previous?.humanLocomotion) return
  held.humanLocomotion = previous.humanLocomotion
  if (!previous.position) return
  held.root.position.copy(previous.position)
  held.root.rotation.y = previous.angle
  held.positioned = true
}

/**
 * Walks the rendered body toward the latest authoritative point. Without a
 * known heading the figure turns to face the camera.
 */
export function step(
  held: SteppedHuman,
  camera: { position: Vector3 },
  timing: { seconds: number; delta: number; ambient?: boolean },
) {
  if (held.humanPinned) return pin(held)
  const heading =
    held.humanHeading ??
    held.facing ??
    Math.atan2(camera.position.x - held.root.position.x, camera.position.z - held.root.position.z)
  const locomotion = held.humanLocomotion?.(
    held.root,
    { at: held.at, y: held.y, pose: held.humanPose, heading },
    timing,
  )
  if (timing.ambient && locomotion && held.presence) {
    locomotion.layer.presence = presenceMotion(held.presence, held.root, {
      seconds: timing.seconds,
      pose: locomotion.pose,
      camera: camera.position,
    })
  }
  held.facing = held.root.rotation.y
  return locomotion
}

function pin(held: SteppedHuman): { pose: HumanPose; layer: undefined } {
  held.root.position.set(held.at[0], held.y, held.at[1])
  held.root.rotation.y = held.humanHeading ?? held.root.rotation.y
  held.facing = held.root.rotation.y
  return { pose: held.humanPose ?? 'idle', layer: undefined }
}
