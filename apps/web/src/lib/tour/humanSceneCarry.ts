import type { Object3D, Vector3 } from 'three'
import type { HumanAnimationLayer, HumanPose } from '@black-whale/scene-kit/tour/humanAnimation'
import type { EncounterScene } from './npcEncounter'
import { encounterFor, forgetVisitor, presenceMotion, type presenceProfile } from './humanPresence'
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
  contact?: import('@black-whale/scene-kit/tour/humanContact').HumanContact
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

const strides = new WeakMap<Object3D, number>()
export const strideOf = (root: Object3D) => strides.get(root)
function noteStride(root: Object3D, frame: ReturnType<HumanLocomotion> | undefined) {
  if (frame?.pose === 'walk' && frame.layer.strideClock !== undefined)
    strides.set(root, frame.layer.strideClock)
  else strides.delete(root)
}

interface Timing {
  seconds: number
  delta: number
  ambient?: boolean
  scene?: EncounterScene
}
function respond(held: SteppedHuman, camera: Vector3, timing: Timing) {
  if (
    timing.ambient &&
    timing.scene &&
    held.presence &&
    ['idle', 'guard', 'walk', 'seated'].includes(held.humanPose ?? 'idle')
  ) {
    return encounterFor(held.root, held.presence, {
      scene: timing.scene,
      camera,
      seconds: timing.seconds,
    })
  }
  forgetVisitor(held.root)
}
function destination(held: SteppedHuman, pause: boolean) {
  if (!pause || held.humanPose !== 'walk') return { at: held.at, y: held.y, pose: held.humanPose }
  const { x, z } = held.root.position
  return {
    at: [x, z] as const,
    y: held.y,
    pose: held.presence?.style === 'watch' ? ('guard' as const) : ('idle' as const),
  }
}

function headingOf(held: SteppedHuman, eye: Vector3) {
  return (
    held.humanHeading ??
    held.facing ??
    Math.atan2(eye.x - held.root.position.x, eye.z - held.root.position.z)
  )
}

/**
 * Walks the rendered body toward the latest authoritative point. Without a
 * known heading the figure turns to face the camera.
 */
export function step(held: SteppedHuman, camera: { position: Vector3 }, timing: Timing) {
  if (held.humanPinned) return pin(held)
  const reaction = respond(held, camera.position, timing)
  const heading = headingOf(held, camera.position)
  const locomotion = held.humanLocomotion?.(
    held.root,
    { ...destination(held, !!reaction?.pause), heading },
    timing,
  )
  applyContact(locomotion, held)
  noteStride(held.root, locomotion)
  if (timing.ambient && locomotion && held.presence && (!timing.scene || reaction)) {
    locomotion.layer.presence = presenceMotion(held.presence, held.root, {
      reaction,
      room: roomFor(timing.scene, held.presence.room),
      seconds: timing.seconds,
      pose: locomotion.pose,
      camera: camera.position,
    })
  }
  held.facing = held.root.rotation.y
  return locomotion
}

function pin(held: SteppedHuman): { pose: HumanPose; layer?: HumanAnimationLayer } {
  strides.delete(held.root)
  held.root.position.set(held.at[0], held.y, held.at[1])
  held.root.rotation.y = held.humanHeading ?? held.root.rotation.y
  held.facing = held.root.rotation.y
  return {
    pose: held.humanPose ?? 'idle',
    layer: held.contact ? { contact: held.contact } : undefined,
  }
}
function roomFor(scene: Timing['scene'], id: string | undefined) {
  return scene?.plan?.spaces?.find((s) => s.id === id)
}

function applyContact(locomotion: ReturnType<HumanLocomotion> | undefined, held: SteppedHuman) {
  if (locomotion && held.contact) {
    locomotion.layer.contact = held.contact
    locomotion.layer.transitionSeconds = 0
  }
}
