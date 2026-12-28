import {
  windowRadians,
  windowKm,
  humanKm,
} from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import type { Pose, Size } from './types'
// The lake drawing spans a window on a unit sphere, never a full planet.
export const span = windowRadians.width,
  vertical = windowRadians.height
export function radius(size: Size, pose: Pose) {
  // Increase sampling continuously for the last kilometres before street level.
  const t = Math.min(1, Math.max(0, (pose.zoom - 18) / 20))
  // Keep the overview and destination framing. At home the human frame fills
  // the same screen width as before, including for restored zoom levels.
  const k = pose.outer ? Math.min(1, Math.max(0, (pose.zoom - 4) / 2.25)) : 0
  const factor = 1 + ((0.16 * windowKm.width) / humanKm.width - 1) * k * k * (3 - 2 * k)
  return factor * Math.min(size.width, size.height) * 0.45 * pose.zoom * 10 ** (t * t * (3 - 2 * t))
}
