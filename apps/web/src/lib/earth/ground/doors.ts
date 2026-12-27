import { spatial } from './spatial'
import { VISITOR_RADIUS } from '../../walking/gait'
import type { Home, Point, Box } from './metres'
import type { Space } from './move'
const width = 1.9
export function layout(h: Home) {
  const cross = h.axis === 'x' ? 'z' : 'x'
  function rectangle(along: number, offset: number, size: [number, number]): Box {
    const [depth, span] = size
    const p = {
      ...h.door,
      [cross]: h.door[cross] + offset,
      [h.axis]: h.door[h.axis] + along * h.sign - (h.sign === 1 ? 0 : depth),
    }
    return { ...p, w: h.axis === 'x' ? depth : span, d: h.axis === 'x' ? span : depth }
  }
  const length = h.axis === 'x' ? h.box.w : h.box.d
  const span = h.axis === 'x' ? h.box.d : h.box.w
  const sill = (span - width) / 2
  const walls = [
    rectangle(0, -span / 2, [0.2, sill]),
    rectangle(0, width / 2, [0.2, sill]),
    rectangle(length - 0.2, -span / 2, [0.2, span]),
    rectangle(0, -span / 2, [length, 0.2]),
    rectangle(0, span / 2 - 0.2, [length, 0.2]),
  ]
  const stairs = [0, 1, 2].map((j) => rectangle(-1.5 + j * 0.5, -width / 2, [0.5, width]))
  return { walls, stairs, box: h.box }
}
export function contains(b: Box, p: Point) {
  return p.x >= b.x && p.x <= b.x + b.w && p.z >= b.z && p.z <= b.z + b.d
}
export function streetscape(homes: Home[], coastal: boolean): Space {
  const plans = homes.map(layout)
  const floors = spatial(plans, (plan) => plan.box, 1.5)
  const walls = plans.flatMap((p) => p.walls)
  const nearbyWalls = spatial(walls, (b) => b, VISITOR_RADIUS)
  function floor(p: Point) {
    for (const plan of floors(p)) {
      if (contains(plan.box, p)) return 0.54
      const j = plan.stairs.findIndex((b) => contains(b, p))
      if (j >= 0) return (j + 1) * 0.18
    }
    return 0
  }
  return { walls, nearbyWalls, floor, shore: coastal ? 80 : 0 }
}
