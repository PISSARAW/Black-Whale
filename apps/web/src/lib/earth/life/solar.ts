import type { XY } from '../types'
import { geographic } from '../geography'
export const secondsPerHour = 7.5
export type SkyFrame = { outer?: boolean; centre?: number; noon?: number; voyage?: number }
export function localHour(hours: number, longitude: number, noon = 0) {
  const h = 12 + hours + ((longitude - noon) * 12) / Math.PI
  return ((h % 24) + 24) % 24
}
export function sunlight(elapsed: number, at: XY, frame: SkyFrame) {
  const [lon, lat] = geographic(at, frame.outer ?? true, frame.centre)
  const hour = localHour(elapsed / secondsPerHour, lon, frame.voyage == null ? 0 : frame.noon)
  return Math.cos(lat) * Math.cos(((hour - 12) * Math.PI) / 12)
}
