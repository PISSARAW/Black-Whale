import { vessel, vesselSize } from './vessel'
export type Sea = { time: number; rough: boolean; moving: boolean; zoom: number }
export function surface(c: CanvasRenderingContext2D, s: Sea) {
  const n = vesselSize(s.zoom),
    wave = s.rough ? 2.6 : 0.8
  c.save()
  if (s.moving) {
    for (let i = 0; i < 10; i++) {
      const a = (s.time * 0.48 + i / 10) % 1
      c.strokeStyle = 'rgba(185,235,238,' + 0.7 * (1 - a) + ')'
      c.lineWidth = 1.6
      c.beginPath()
      const rear = -n * (0.35 + a * 1.6),
        width = n * (0.2 + a * 0.45)
      c.moveTo(rear, -width)
      c.quadraticCurveTo(rear + n * 0.4, 0, rear, width)
      c.stroke()
    }
  }
  if (s.rough) {
    c.strokeStyle = '#b9e8ef7a'
    for (let j = 0; j < 12; j++) {
      const x = 90 - ((s.time * 28 + j * 37) % 180),
        y = ((j * 31) % 89) - 44
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + 7, y - 5, x + 15, y)
      c.stroke()
    }
  }
  c.translate(0, Math.sin(s.time * 2) * wave)
  c.rotate(Math.sin(s.time * 1.4) * wave * 0.021)
  vessel(c, n)
  c.restore()
}
