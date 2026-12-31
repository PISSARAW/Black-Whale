import type { Polygon, Space, Vec2 } from '@black-whale/scene-kit/tour/types'

export const square: Polygon = [
  [0, 0],
  [10, 0],
  [10, 10],
  [0, 10],
]

/** An L, to keep the concave path honest. */
export const ell: Polygon = [
  [0, 0],
  [10, 0],
  [10, 4],
  [4, 4],
  [4, 10],
  [0, 10],
]

export function space(
  id: string,
  footprint: Polygon,
  { tierId = 'tier-1', envelope = null }: { tierId?: string; envelope?: string | null } = {},
): Space {
  return {
    id,
    tierId,
    locationId: null,
    name: id,
    nameFr: id,
    category: 'room',
    provenance: 'inferred',
    source: 'test',
    sourceFr: 'test',
    ceiling: null,
    envelope,
    footprint,
  }
}

/** The square immediately to starboard of `square`, sharing its x = 10 wall. */
export const neighbour: Polygon = [
  [10, 0],
  [20, 0],
  [20, 10],
  [10, 10],
]

/** Whether a point sits on the outline rather than strictly within it. */
export function onEdge(point: Vec2, polygon: Polygon): boolean {
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i]
    const b = polygon[(i + 1) % polygon.length]
    const t = Math.max(
      0,
      Math.min(
        1,
        ((point[0] - a[0]) * (b[0] - a[0]) + (point[1] - a[1]) * (b[1] - a[1])) /
          ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2),
      ),
    )
    const closest = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    if (Math.hypot(point[0] - closest[0], point[1] - closest[1]) < 0.001) return true
  }
  return false
}

export function areaOfTriangles(polygon: Polygon, triangles: number[]): number {
  let total = 0
  for (let i = 0; i < triangles.length; i += 3) {
    const a = polygon[triangles[i]]
    const b = polygon[triangles[i + 1]]
    const c = polygon[triangles[i + 2]]
    total += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
  }
  return total
}
