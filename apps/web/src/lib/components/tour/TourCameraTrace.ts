import type { PerspectiveCamera } from 'three'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { LaplaceTrace } from '$lib/tour/laplaceFigures'
import type { AmbushTrace } from '$lib/tour/laplaceAmbush'
import type { HanzoContactPhase } from '$lib/tour/HanzoContactScene'
import type { SkillHunterTrace } from '$lib/tour/SkillHunterView'
import type { SkillHunterPropCue } from '$lib/tour/SkillHunterPropView'
import type { BlackVoiceGesture } from '$lib/tour/BlackVoiceView'

export const TOUR_CAMERA_TRACE_ATTRIBUTE = 'data-observe-tour-camera'
export const TOUR_CAMERA_FRAME_EVENT = 'tour-camera-frame'

interface TourFrameContext {
  crowdCount?: number
  crowdRoutine?: import('$lib/tour/passengerLife').Routine
  crowdPairs?: number
  tierId: string
  spaceId: string | null
  ground: number
  onSpiral: boolean
  projection?: { at: Vec2; spaceId: string }
  hanzoContact?: HanzoContactPhase
  skillHunter?: SkillHunterTrace
  skillHunterProp?: SkillHunterPropCue
  ghostwriter?: { room: string; written: number }
  fishRooms?: readonly string[]
  galleryFake?: 'closing' | 'reaching' | 'contact' | 'missed'
  galleryCopyCount?: number
  blackVoice?: BlackVoiceGesture
  blackVoiceAura?: boolean
  convertedWith?: string
  convertHands?: 'marked' | 'reaching' | 'contact' | 'missed'
  reflectedIdentity?: string
  reflectedBook?: boolean
  reflectedPageTurning?: boolean
  laplace?: LaplaceTrace
  ambush?: AmbushTrace[]
  grimmel?: {
    phase: 'idle' | 'aim' | 'draw' | 'flight' | 'impact'
    targetId: string | null
    bodyId: string | null
    formerBodyIds: string[]
  }
}

export interface TourCameraSample extends TourFrameContext {
  fov: number
  at: Vec2
  yaw: number
  position: readonly [number, number, number]
  quaternion: readonly [number, number, number, number]
}

/** Publish a pose only for a canvas with an explicit observer, after its main render. */
export function traceTourCamera(
  canvas: HTMLCanvasElement,
  frame: { camera: PerspectiveCamera; at: Vec2; yaw: number },
  context: TourFrameContext,
): void {
  const { camera, at, yaw } = frame
  const { x, y, z } = camera.position
  const orientation = camera.quaternion
  const detail: TourCameraSample = {
    ...context,
    fov: camera.fov,
    at: [...at],
    yaw,
    position: [x, y, z],
    quaternion: [orientation.x, orientation.y, orientation.z, orientation.w],
  }
  canvas.dispatchEvent(new CustomEvent(TOUR_CAMERA_FRAME_EVENT, { detail }))
}
