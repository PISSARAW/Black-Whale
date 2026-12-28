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
    horizonKm(heightKm: number) {
      if (!Number.isFinite(heightKm) || heightKm < 0) throw new RangeError('Invalid height')
      return Math.sqrt(heightKm * (2 * radiusKm + heightKm))
    },
  }
}
export const planet = sphereModel()
