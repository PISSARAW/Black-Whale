import type { Band } from '../types'
const screens = new WeakMap<CanvasRenderingContext2D, CanvasPattern>()
export function paper(c: CanvasRenderingContext2D, band: Band) {
  if (band === 'ocean') return '#494e54'
  if (band !== 'land') return '#e2e0d9'
  const known = screens.get(c)
  if (known) return known
  const swatch = document.createElement('canvas')
  swatch.width = swatch.height = 6
  const pen = swatch.getContext('2d')
  if (!pen) return '#f5f3ed'
  pen.fillStyle = '#f5f3ed'
  pen.fillRect(0, 0, 6, 6)
  pen.fillStyle = '#aaa9a5'
  pen.fillRect(1, 1, 1, 1)
  pen.fillRect(4, 4, 1, 1)
  const pattern = c.createPattern(swatch, 'repeat')
  if (pattern) screens.set(c, pattern)
  return pattern ?? '#f5f3ed'
}
