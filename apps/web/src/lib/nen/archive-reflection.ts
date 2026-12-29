// Reflect the rendered figure in narrow moving strips, without a second 3D pass.
export function reflection(surface: HTMLCanvasElement, canvas: HTMLCanvasElement) {
  const ctx = surface.getContext('2d')
  const mirror = document.createElement('canvas'),
    mc = mirror.getContext('2d')
  mirror.width = 348
  mirror.height = 192

  if (!ctx || !mc) return () => {}
  return function lake(t: number, studio: boolean) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      d = canvas.width / w
    if (!(w * h)) return
    const W = Math.round(w * d),
      H = Math.round(surface.clientHeight * d)
    if (!(W * H)) return
    if (surface.width !== W || surface.height !== H) {
      surface.width = W
      surface.height = H
    }
    ctx.clearRect(0, 0, W, H)
    const p = W / 2,
      level = H * 0.75,
      unit = Math.min(W, H)
    ctx.save()
    ctx.translate(p, level)
    ctx.scale(1, 0.13)
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, unit * 0.39)

    shade.addColorStop(0, studio ? 'rgba(26,44,66,.31)' : 'rgba(1,6,16,.89)')
    shade.addColorStop(0.64, studio ? 'rgba(44,59,80,.11)' : 'rgba(4,10,19,.49)')
    shade.addColorStop(1, 'rgba(2,7,18,0)')
    ctx.fillStyle = shade
    ctx.fillRect(-W, -H, 2 * W, 2 * H)
    ctx.restore()
    if (!studio) {
      const reflect =
        level -
        (canvas.getBoundingClientRect().top - surface.getBoundingClientRect().top + h / 2) * d
      const st = h * d
      const srcTop = ((reflect + st / 2) * mirror.height) / st
      mc.clearRect(0, 0, mirror.width, mirror.height)
      mc.drawImage(canvas, 0, 0, mirror.width, mirror.height)
      for (let i = 0; i < H * 0.226; i += 2) {
        const v = i / H,
          shift =
            (0.003 + 0.056 * v) *
            W *
            (Math.sin(0.41 * i + t * 0.0015) + 0.46 * Math.cos(i * 1.72 - t * 0.0014))
        ctx.globalAlpha = 0.54 * (1 - v * 4.3) * (0.85 + 0.15 * Math.sin(i + 2))
        ctx.drawImage(
          mirror,
          0,
          srcTop - (1.42 * i * mirror.height) / st,
          mirror.width,
          Math.max(1, (3 * mirror.height) / st),
          shift,
          level + i,
          W,
          2.1,
        )
      }
      ctx.globalAlpha = 1
      ctx.lineWidth = d * 0.74
      for (let k = 0; k < 52; k++) {
        const a = 2.4 * k,
          r = (0.17 + 0.045 * (k % 5) + 0.007 * Math.sin(k + t * 0.001)) * unit
        ctx.beginPath()
        ctx.ellipse(p, level, r, r * 0.122, 0, a, a + 0.06 + ((k * 13) % 9) * 0.026)
        ctx.strokeStyle = 'rgba(195,224,246,' + (0.105 + 0.105 * Math.cos(k + t * 0.0013)) + ')'
        ctx.stroke()
      }
    }
  }
}
