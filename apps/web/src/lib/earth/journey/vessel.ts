// Screen-space exterior. Small scales deliberately exaggerate hull length.
type Pen = CanvasRenderingContext2D
export function vesselSize(zoom: number) {
  return zoom < 3 ? 26 : zoom < 12 ? 56 : 104
}
export function vessel(c: Pen, size: number) {
  c.save()
  c.scale(size / 100, size / 100)
  c.fillStyle = '#06101b'
  c.strokeStyle = '#ffdc8a'
  c.lineWidth = 2
  const hull = new Path2D(
    'M-49 -9 Q-48 -24 -34 -25 L23 -25 Q41 -24 51 0 Q41 24 23 25 H-34 Q-48 24 -49 9Z',
  )
  c.fill(hull)
  c.stroke(hull)
  if (size >= 56) {
    c.fillStyle = '#192e3e'
    const fins = new Path2D('M-3 -23 Q-5 -36 -30 -40 L-19 -22 Z M-3 23 Q-5 36 -30 40 L-19 22 Z')
    c.fill(fins)
    c.stroke(fins)
    c.fillStyle = '#90bcca'
    for (const y of [-13, 13]) {
      c.beginPath()
      c.arc(36, y, 2, 0, Math.PI * 2)
      c.fill()
    }
  }
  c.fillStyle = '#d5dfd4'
  c.beginPath()
  c.roundRect(-38, -18, 68, 36, 13)
  c.fill()
  if (size >= 56) {
    for (let j = 0; j < 4; j++) {
      c.fillStyle = ['#7b979e', '#466370', '#203744', '#f7e0ae'][j]!
      c.beginPath()
      c.roundRect(-35 + j * 4, -16 + j * 3, 59 - j * 6, 32 - j * 6, 7)
      c.fill()
    }
  }
  if (size >= 100) {
    c.fillStyle = '#f9d590'
    for (let x = -32; x < 30; x += 5) for (const y of [-21, 20]) c.fillRect(x, y, 2, 1.5)
    c.fillStyle = '#162b37'
    c.fillRect(6, -6, 5, 12)
    c.beginPath()
    c.arc(-12, 0, 4, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}
