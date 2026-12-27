type Paint = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

// C001. Wing wrist and tip, in local drawing coordinates. Hold the glide.
const cycle = [
  [-24, -45, -49, -91],
  [-29, -39, -67, -82],
  [-39, -20, -91, -47],
  [-46, 1, -104, -5],
  [-37, 22, -86, 47],
  [-23, 31, -59, 71],
  [-19, 21, -48, 65],
  [-14, -4, -54, 34],
  [-17, -30, -45, -15],
  [-21, -41, -41, -64],
]

function gull(c: Paint, f: number) {
  const t = f / 70
  const phase = f < 26 ? f : f < 42 ? 6 : f - 36
  const [x, y, a, b] = cycle[Math.floor(phase / 2) % cycle.length]
  c.save()
  c.translate(-120 + 1600 * t, 89 + 242 * Math.sin(t * Math.PI) - 48 * t)
  c.rotate(0.43 * Math.cos(t * Math.PI) - 0.1)
  const scale = 0.44 + 1.24 * t * t
  c.scale(scale, scale)
  c.lineJoin = 'round'
  c.lineWidth = 1.25
  const cel = (path: string, color: string) => {
    const p = new Path2D(path)
    c.fillStyle = color
    c.fill(p)
    c.strokeStyle = '#091325'
    c.stroke(p)
  }
  function wing(far: boolean) {
    c.save()
    if (far) c.transform(0.8, 0, -0.17, 0.56, 8, -4)
    const edgeX = x + (a - x) * 0.63
    const edgeY = y + (b - y) * 0.63
    cel(
      `M8 -3 Q-4 ${y * 0.8} ${x} ${y} L${a} ${b}
      L${edgeX - 9} ${edgeY + 6} l-6 2 L${edgeX} ${edgeY + 9}
      Q${x - 4} ${y + 15} -12 5 Z`,
      far ? '#516783' : '#c7dfef',
    )
    cel(
      `M${edgeX} ${edgeY} L${a} ${b} L${edgeX - 9} ${edgeY + 6} l-6 2 L${edgeX} ${edgeY + 9} Z`,
      '#23364e',
    )
    c.restore()
  }
  wing(true)
  cel(
    'M-16 0 L-44 -5 L-39 6 L-47 10 L-13 7 Q4 15 24 2 L35 0 Q33 -10 23 -8 Q16 -4 5 -5 Z',
    '#dbeaf3',
  )
  cel('M-35 6 Q-9 1 24 2 Q7 15 -13 7 Z', '#758eaa')
  cel('M33 -4 L46 0 L34 1 Z', '#e0a869')
  cel('M26 -4 l2 0 l-1 1 Z', '#0d192a')
  wing(false)
  c.restore()
}

export function seaCels(c: Paint, frame: number) {
  // Fade the photographic treatment before the rim changes into the urn.
  const mix = Math.min(1, Math.max(0, (114 - frame) / 22))
  if (!mix) return
  const plate = c.getImageData(0, 0, c.canvas.width, c.canvas.height)
  const p = plate.data
  for (let i = 0; i < p.length; i += 4) {
    const l = (p[i] + 2 * p[i + 1] + p[i + 2]) / 4
    const band = Math.round(l / 7) * 7
    const light = (0.66 * l + 0.34 * band) * 1.52
    p[i] += mix * (light * 0.69 - l + 5)
    p[i + 1] += mix * (light - l + 2)
    p[i + 2] += mix * (light * 1.24 - l + 6)
  }
  c.putImageData(plate, 0, 0)
  if (frame <= 70) gull(c, frame)
}
