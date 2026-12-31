import type { Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'

/** First crossing along the complete shoulder offset, including the lateral shift. */
export function cameraClearance(origin: Vec2, offset: Vec2, walls: readonly WallSegment[]) {
  const length = Math.hypot(...offset)
  if (length === 0) return 1
  let scale = 1
  for (const { start, end } of walls) {
    const dx = end[0] - start[0]
    const dz = end[1] - start[1]
    const det = offset[0] * dz - offset[1] * dx
    if (Math.abs(det) < 1e-8) continue
    const x = start[0] - origin[0]
    const z = start[1] - origin[1]
    const alongWall = (x * offset[1] - z * offset[0]) / det
    if (alongWall < 0 || alongWall > 1) continue
    const alongView = (x * dz - z * dx) / det
    if (alongView > 0) scale = Math.min(scale, Math.max(0, alongView - 0.18 / length))
  }
  return scale
}
