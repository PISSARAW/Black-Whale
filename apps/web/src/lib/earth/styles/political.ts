import type { Patch } from '../types'
import { adjacent } from '../survey/borders'
const colors = ['#487883', '#926546', '#675e90', '#507853', '#925c70', '#55729b', '#877c43']
export function political(patches: Patch[]) {
  const states = patches
    .filter((p) => p.band === 'member' || p.band === 'nation')
    .sort((a, b) => a.id.localeCompare(b.id))
  const result = new Map<string, string>()
  for (const state of states) {
    const used = new Set(adjacent(state, states).map((id) => result.get(id)))
    const offset = Array.from(state.id).reduce((sum, c) => sum + c.charCodeAt(0), 0) % colors.length
    const choice = [...colors.slice(offset), ...colors.slice(0, offset)].find((c) => !used.has(c))
    result.set(state.id, choice ?? colors[0]!)
  }
  return result
}
