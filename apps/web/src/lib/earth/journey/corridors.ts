import { offset } from '../../../../../../packages/canon-compiler/src/geography/atlas/voyage'
import { port } from './port'
import { landing } from './landing'
import type { Atlas, XY } from '../types'
export function corridors(a: Atlas): XY[][] {
  const start = port(a),
    end = landing(a)
  if (!start || !end) return []
  // Cross the open gap west of Azian land, then round the north coast.
  // These are alternative hypotheses, not competing canon routes.
  const channel: XY[] = [start, [0.50464, 0.487], [0.50508, 0.477]]
  // The northern bend fits the study's ~54,250 km scenario. It is not
  // independent evidence of the speed. The second course tests a shorter arc.
  return [
    [...channel, offset(11500, 25573), offset(20800, 21100), offset(24300, 12000), end],
    [...channel, offset(9500, 16800), offset(18600, 15200), offset(22700, 8500), end],
  ]
}
