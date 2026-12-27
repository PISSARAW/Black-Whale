import { x, y, side, type Site } from './site'
import type { Street } from './streets'
export type District = 'core' | 'housing' | 'works' | 'quay'
export type Block = { i: number; corners: number[]; district: District; front: Street; z: number }
export type Lot = { block: Block; left: number; top: number; w: number; h: number }
function district(s: Site, i: number): District {
  if (s.maritime && x(i) === 2) return 'quay'
  if (Math.hypot(x(i) - 4.5, y(i) - 4.5) < 2.3) return 'core'
  return y(i) > 6 && x(i) > 5 ? 'works' : 'housing'
}
export function blocks(s: Site, roads: Street[]) {
  const result: Block[] = []
  for (let i = 0; i < s.relief.length; i++) {
    if (x(i) === side - 1 || y(i) === side - 1) continue
    const corners = [i, i + 1, i + side + 1, i + side]
    const heights = corners.map((j) => s.relief[j]!)
    const z = Math.max(...heights)
    if (Math.min(...heights) < 0 || z - Math.min(...heights) > 6) continue
    const front = roads.find((l) => corners.includes(l.a) && corners.includes(l.b))
    if (front) result.push({ i, corners, front, z, district: district(s, i) })
  }
  return result
}
// Split parallel to the street so each parcel keeps direct access.
export function lots(b: Block, count: number): Lot[] {
  const horizontal = y(b.front.a) === y(b.front.b)
  const w = horizontal ? 1 / count : 1,
    h = horizontal ? 1 : 1 / count
  return Array.from({ length: count }, (_, j) => ({
    block: b,
    left: x(b.i) + (horizontal ? j * w : 0),
    top: y(b.i) + (horizontal ? 0 : j * h),
    w,
    h,
  }))
}
