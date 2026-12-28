import { rad } from '../geography'
import type { XY } from '../types'
import { geographic } from '../geography'
export const secondsPerHour = 7.5
export type SkyFrame = { outer?: boolean; centre?: number; noon?: number; voyage?: number }
export function localHour(hours: number, longitude: number, noon = 0) {
  const h = 12 + hours + ((longitude - noon) * 12) / Math.PI
  return ((h % 24) + 24) % 24
}
// Earth-like tilt and 365-day year, without refraction or equation of time.
export function declination(day: number) {
  return Math.asin(Math.sin(23.44 * rad) * Math.sin((2 * Math.PI * (day - 80)) / 365))
}
export function daylight(latitude: number, day: number) {
  const threshold = -Math.tan(latitude) * Math.tan(declination(day))
  const hours = (24 * Math.acos(Math.max(-1, Math.min(1, threshold)))) / Math.PI
  const rise = threshold <= -1 || threshold >= 1 ? null : 12 - hours / 2
  return { hours, rise, set: rise === null ? null : 24 - rise }
}
export function clockText(hours: number) {
  const minutes = Math.round(hours * 60) % 1440
  return (
    String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
  )
}
export function sunlight(elapsed: number, at: XY, frame: SkyFrame) {
  const [lon, lat] = geographic(at, frame.outer ?? true, frame.centre)
  const hour = localHour(elapsed / secondsPerHour, lon, frame.voyage == null ? 0 : frame.noon)
  // Automatic mode starts Jan 8. At sea hour zero is Aug 8 at noon.
  const day = (frame.voyage == null ? 8 : 220) + elapsed / secondsPerHour / 24
  const dec = declination(day)
  return (
    Math.sin(lat) * Math.sin(dec) +
    Math.cos(lat) * Math.cos(dec) * Math.cos(((hour - 12) * Math.PI) / 12)
  )
}
