import type { Point } from '../coordinates.js'
// Working hypotheses, never a calibration of the original illustrations.
export const humanKm = { width: 29241, height: 19851 } as const
export const lakeKm = { width: 600000, height: 340000 } as const
export const greedKm = 539
export const scenarios = [1200000, 2000000, 3000000] as const

export function sphereModel(circumferenceKm: number = scenarios[1]) {
  if (!Number.isFinite(circumferenceKm) || circumferenceKm <= 0)
    throw new RangeError('Invalid circumference')
  const radiusKm = circumferenceKm / (2 * Math.PI)
  return {
    circumferenceKm,
    radiusKm,
    dropKm(tangentKm: number) {
      if (!Number.isFinite(tangentKm) || tangentKm < 0 || tangentKm > radiusKm)
        throw new RangeError('Outside tangent domain')
      // Rationalized to avoid cancellation for metre-scale observations.
      return tangentKm ** 2 / (radiusKm + Math.sqrt(radiusKm ** 2 - tangentKm ** 2))
    },
    horizonKm(heightKm: number) {
      if (!Number.isFinite(heightKm) || heightKm < 0) throw new RangeError('Invalid height')
      return Math.sqrt(heightKm * (2 * radiusKm + heightKm))
    },
  }
}
export const planet = sphereModel()

export const windowRadians = { width: 2.6, height: 1.56 }
export const windowKm = {
  width: windowRadians.width * planet.radiusKm,
  height: windowRadians.height * planet.radiusKm,
}
// The centre is a simulation origin. Longitude east, latitude north, in radians.
export function spherical([x, y]: Point, outer = true, model = planet): Point {
  const frame = outer ? windowKm : humanKm
  return [((x - 0.5) * frame.width) / model.radiusKm, ((0.5 - y) * frame.height) / model.radiusKm]
}
export function normalized([lon, lat]: Point, outer = true, model = planet): Point {
  const frame = outer ? windowKm : humanKm
  return [0.5 + (lon * model.radiusKm) / frame.width, 0.5 - (lat * model.radiusKm) / frame.height]
}
export function distanceKm(
  a: Point,
  b: Point,
  options: boolean | { outer?: boolean; model?: typeof planet } = true,
) {
  const { outer = true, model = planet } =
    typeof options === 'boolean' ? { outer: options } : options
  const [x, y] = spherical(a, outer, model),
    [u, v] = spherical(b, outer, model)
  const h = Math.sin((v - y) / 2) ** 2 + Math.cos(y) * Math.cos(v) * Math.sin((u - x) / 2) ** 2
  return 2 * model.radiusKm * Math.asin(Math.sqrt(Math.max(0, Math.min(1, h))))
}

// A five-pixel source envelope. Preserve relative positions about its centre.
export function greedPixel([x, y]: Point): Point {
  return [
    105.5 + ((x - 105.5) * greedKm * 256) / (5 * humanKm.width),
    138.5 + ((y - 138.5) * greedKm * 179) / (5 * humanKm.height),
  ]
}
