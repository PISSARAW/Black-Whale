import { port } from './port'
import { landing } from './landing'
import type { Atlas, XY } from '../types'
export function corridors(a: Atlas): XY[][] {
  const start = port(a),
    end = landing(a)
  if (!start || !end) return []
  // Cross the open gap west of Azian land, then round the north coast.
  // These are alternative hypotheses, not competing canon routes.
  const channel: XY[] = [start, [0.50464, 0.487], [0.50508, 0.477], [0.525, 0.37]]
  return [
    [...channel, [0.568, 0.37], [0.604, 0.405], [0.632, 0.494], end],
    [...channel, [0.544, 0.314], [0.607, 0.325], [0.645, 0.388], [0.654, 0.498], end],
  ]
}
