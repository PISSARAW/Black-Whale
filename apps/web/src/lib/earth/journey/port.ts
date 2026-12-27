import type { Atlas, XY } from '../types'
// Western tip of the Kakin outline, not the location of a known city.
export function port(a: Atlas) {
  const ring = a.patches.find((p) => p.id === 'he-008')?.ring
  return ring?.reduce((w, p) => (p[0] < w[0] ? p : w))
}
export function harbour(c: CanvasRenderingContext2D, [x, y]: XY, zoom: number) {
  c.save()
  c.translate(x, y)
  c.fillStyle = '#ffdc8d'
  c.fillRect(-3, -3, 6, 6)
  if (zoom >= 14) {
    c.fillStyle = '#ae9e79'
    for (let j = -1; j <= 1; j++) c.fillRect(-13, j * 9, 19, 3)
    c.fillStyle = '#684e34'
    c.fillRect(4, -11, 5, 23)
    c.strokeStyle = '#ffdc8d'
    c.beginPath()
    c.moveTo(6, 0)
    c.lineTo(6, -16)
    c.lineTo(-8, -16)
    c.lineTo(-8, -11)
    c.stroke()
  }
  c.restore()
}
