import { windowKm } from './planet.js'
import type { Point } from '../coordinates.js'
// East and north offsets in the study frame (not distances from Kakin).
export function offset(east: number, north: number): Point {
  return [0.5 + east / windowKm.width, 0.5 - north / windowKm.height]
}
export const explorers = offset(26800, 2700)
// Preserve the outline relative to its westernmost vertex. The symbol size is speculative.
export function islandPoint([x, y]: Point): Point {
  return offset(26800 + (1000 * x - 665) * 90, 2700 + (316 - 600 * y) * 90)
}
export const passengers = offset(32100, 5100)
