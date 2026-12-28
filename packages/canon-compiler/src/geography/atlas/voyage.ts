import { windowKm, normalized, planet } from './planet.js'
import type { Point } from '../coordinates.js'
// East and north offsets in the study frame (not distances from Kakin).
export function offset(east: number, north: number): Point {
  return [0.5 + east / windowKm.width, 0.5 - north / windowKm.height]
}
export const explorers = offset(26800, 2700)
// Preserve the outline relative to its westernmost vertex. The symbol size is speculative.
export function islandPoint([x, y]: Point): Point {
  return offset(26800 + (Math.round(1000 * x) - 665) * 90, 2700 + (316 - Math.round(600 * y)) * 90)
}
export const passengers = offset(32100, 5100)

export const offshoreKm = 52831
// Small circle around the model origin, separate from the day-21 stop.
export function offshoreRing(): Point[] {
  const d = offshoreKm / planet.radiusKm
  return Array.from({ length: 129 }, (_, i) => {
    const bearing = (i * 2 * Math.PI) / 128
    return normalized([
      Math.atan2(Math.sin(bearing) * Math.sin(d), Math.cos(d)),
      Math.asin(Math.sin(d) * Math.cos(bearing)),
    ])
  })
}

// The onward party rounds the south. The relay coordinates are illustrative.
export const relay = offset(39200, 900)
export const onward = [
  explorers,
  offset(26400, -1000),
  offset(31000, -3000),
  offset(36000, -2400),
  relay,
]
