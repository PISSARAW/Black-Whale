import { MathUtils } from 'three'
import type { Room } from '../rooms'

export type Marker = { id: Room; x: number; y: number; visible: boolean }

const labelTop = 96

/** Projected anchors can sit under the title on a short canvas. Keep their labels below it. */
export function screenMarker(
  id: Room,
  point: { x: number; y: number; z: number },
  { width, height }: { width: number; height: number },
): Marker {
  const x = MathUtils.clamp(((point.x + 1) * width) / 2, 60, width - 60)
  const anchor = ((1 - point.y) * height) / 2
  const visible =
    point.z < 1 &&
    point.z > -1 &&
    Math.abs(point.x) < 1.02 &&
    anchor > Math.min(labelTop, height * 0.15) &&
    anchor < height - 86
  return { id, x, y: Math.max(labelTop, anchor), visible }
}
