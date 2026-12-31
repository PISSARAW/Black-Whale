import type { ConcertLandscapeSpec } from './concertLandscapeWalk'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

/**
 * Ch. 383 reference composition: Melody is centred beyond a low flowered
 * foreground, with the valley opening behind her and both ranges framing her.
 */
export const CONCERT_REFERENCE = {
  distance: 7.2,
  fov: 52,
  eyeHeight: 1.25,
  /** Three.js looks down -Z, so PI faces the valley's authored +Z opening. */
  heading: Math.PI,
  pitch: 0.02,
  melodyScreenHeight: 0.23,
  horizonScreenHeight: 0.47,
} as const

export function concertReferencePosition(spec: ConcertLandscapeSpec): Vec2 {
  return [spec.origin[0], spec.origin[1] - CONCERT_REFERENCE.distance]
}
