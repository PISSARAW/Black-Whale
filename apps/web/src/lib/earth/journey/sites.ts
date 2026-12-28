import { windowKm } from '../../../../../../packages/canon-compiler/src/geography/atlas/planet'
import type { XY } from '../types'
// Ai and Zobae have no known bearings. Only the illustrative map uses
// these two camera targets. Leave their narrative sectors unlocated.
const wood: XY = [0.5, 0.24]
export const sites = {
  wood,
  brion: [wood[0], wood[1] - 400 / windowKm.height],
  pap: [0.763, 0.208],
  hellbell: [0.77, 0.793],
  ai: [0.36, 0.15],
  zobae: [0.11, 0.66],
  wild: [0.69, 0.105],
} satisfies Record<string, XY>
