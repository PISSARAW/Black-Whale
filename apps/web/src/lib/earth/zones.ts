import { radius } from './projection-scale'
import type { Atlas, Patch, Pose, Size, XY } from './types'
import type { Project } from './sphere'
type Extent = { center: XY; diagonal: number }
function bounds(ring: XY[]): Extent {
  const xs = ring.map((p) => p[0]),
    ys = ring.map((p) => p[1])
  const x = Math.min(...xs),
    y = Math.min(...ys)
  const w = Math.max(...xs) - x,
    h = Math.max(...ys) - y
  return { center: [x + w / 2, y + h / 2], diagonal: Math.hypot(w, h) }
}
// Transport the small filtered vectors once. Materialize curved edges lazily,
// with a bounded cache of resolutions per zone, never a global terrain mesh.
function subdivide(ring: XY[], step: number) {
  const result: XY[] = []
  for (let i = 1; i < ring.length; i++) {
    const [x, y] = ring[i - 1]!,
      [a, b] = ring[i]!
    const n = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) / step))
    for (let j = 0; j < n; j++) result.push([x + ((a - x) * j) / n, y + ((b - y) * j) / n])
  }
  return result
}
function zone(patch: Patch) {
  const extent = bounds(patch.ring)
  const cache = new Map<number, XY[]>()
  return {
    patch,
    extent,
    load(step: number) {
      if (!cache.has(step)) cache.set(step, subdivide(patch.ring, step))
      return cache.get(step)!
    },
  }
}
export function zones(atlas: Atlas) {
  const index = atlas.patches.map(zone)
  return (pose: Pose, size: Size, project: Project) => {
    const scale = pose.zoom / atlas.home
    const step = pose.flat ? 1 : pose.zoom < 3 ? 0.025 : pose.zoom < 12 ? 0.01 : 0.003
    const r = radius(size, pose)
    return index.flatMap((item) => {
      const { band } = item.patch
      if (band === 'member' && scale < 2) return []
      if (band === 'nation' && scale < 0.62) return []
      if (band === 'isle' && scale < 0.32) return []
      const p = project(item.extent.center)
      const margin = r * item.extent.diagonal * 1.35 + 2
      if (Math.abs(p.x - size.width / 2) > size.width / 2 + margin) return []
      if (Math.abs(p.y - size.height / 2) > size.height / 2 + margin) return []
      return [{ ...item.patch, ring: item.load(step) }]
    })
  }
}
