import { it, expect } from 'vitest'
import { edition, limits } from './edition'
import { fromHuman } from '../survey/frame'
import type { XY } from '../types'
function area(ring: XY[]) {
  return (
    Math.abs(
      ring.reduce((sum, [x, y], i) => {
        const [u, v] = ring[(i + 1) % ring.length]!
        return sum + x * v - y * u
      }, 0),
    ) / 2
  )
}
const bounded = (p: XY) => p.every((n) => Number.isFinite(n) && n >= 0 && n <= 1)
it.each(limits)('checks map geometry at %s', (cap) => {
  const { atlas } = edition(cap)
  for (const patch of atlas.patches) {
    expect(patch.ring.every(bounded), patch.id).toBe(true)
    expect(area(patch.ring), patch.id).toBeGreaterThan(1e-12)
  }
  for (const p of atlas.pins) {
    expect(bounded(p.at), p.id).toBe(true)
    if (!p.survey?.human) continue
    const [x, y] = fromHuman(atlas, p.survey.human)
    expect(Math.hypot(x - p.at[0], y - p.at[1]), p.id).toBeLessThan(1e-9)
  }
})
