import type { Atlas, XY } from '../types'
import { inside } from '../journey/coasts'
import { angle } from '../navigation'
export function inspect(atlas: Atlas) {
  const regions = atlas.patches.filter((p) => p.band === 'nation' || p.band === 'member')
  const threats = atlas.pins.filter((p) =>
    ['sector-pap', 'sector-hellbell', 'sector-brion'].includes(p.id),
  )
  return (points: XY[]) => {
    const borders = new Set<string>()
    let crossings = 0
    for (const patch of regions) {
      let previous = inside(points[0]!, patch.ring)
      for (const point of points.slice(1)) {
        const current = inside(point, patch.ring)
        if (current !== previous) {
          borders.add(patch.id)
          crossings++
        }
        previous = current
      }
    }
    const risks = threats.filter((t) => points.some((p) => angle(p, t.at) < 2)).map((t) => t.label)
    return {
      crossings,
      territories: atlas.pins.filter((p) => borders.has(p.id)).map((p) => p.label),
      risks,
    }
  }
}
