import { coordinates } from '../navigation'
import type { Size, Pose } from '../types'
export function slate(c: CanvasRenderingContext2D, size: Size, pose: Pose) {
  c.save()
  c.font = '500 13px monospace'
  c.textAlign = 'left'
  c.textBaseline = 'middle'
  const label = 'N ↑  ·  ≈ ' + coordinates(pose)
  c.fillStyle = '#061521cc'
  c.fillRect(12, size.height - 44, c.measureText(label).width + 24, 32)
  c.fillStyle = '#f9ebce'
  c.fillText(label, 24, size.height - 28)
  c.restore()
}
