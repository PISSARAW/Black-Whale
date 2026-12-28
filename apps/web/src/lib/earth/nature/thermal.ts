// Earth-like scenario. Procedural heights are not surveyed elevations.
export const coolingC = (metres: number) => (6.5 * metres) / 1000
export function temperatureC(latitude: number, metres: number) {
  return 29 - 34 * Math.sin(latitude) ** 2 - coolingC(metres)
}
export const terrainMetres = (elevation: number) => Math.max(0, elevation) * 6200
