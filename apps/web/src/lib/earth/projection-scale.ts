import type { Pose, Size } from './types'
// The lake drawing spans a window on a unit sphere, never a full planet.
export const span = 2.6,
  vertical = 1.56
export function radius(size: Size, pose: Pose) {
  // Increase sampling continuously for the last kilometres before street level.
  const t = Math.min(1, Math.max(0, (pose.zoom - 18) / 20))
  return Math.min(size.width, size.height) * 0.45 * pose.zoom * 10 ** (t * t * (3 - 2 * t))
}
