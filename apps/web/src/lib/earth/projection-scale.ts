import type { Pose, Size } from './types'
// The lake drawing spans a window on a unit sphere, never a full planet.
export const span = 2.6,
  vertical = 1.56
export function radius(size: Size, pose: Pose) {
  return Math.min(size.width, size.height) * 0.45 * pose.zoom
}
