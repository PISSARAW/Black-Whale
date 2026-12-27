import { clamp, normalize, period } from './input'
import type { Pose } from './types'
export function between(a: Pose, b: Pose, t: number): Pose {
  const s = clamp(t, 0, 1),
    k = s * s * (3 - 2 * s)
  const delta = b.x - a.x
  const dx = b.flat ? delta : delta - period * Math.round(delta / period)
  return normalize({
    x: a.x + dx * k,
    y: a.y + (b.y - a.y) * k,
    flat: b.flat,
    zoom: a.zoom * (b.zoom / a.zoom) ** k,
  })
}
export function flight(update: (p: Pose) => void) {
  let raf = 0
  const stop = () => cancelAnimationFrame(raf)
  function start(a: Pose, b: Pose) {
    stop()
    const end = normalize(b)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update(end)
      return
    }
    const begin = performance.now()
    function frame(time: number) {
      const t = (time - begin) / 560
      update(t >= 1 ? end : between(a, end, t))
      if (t < 1) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
  }
  return { start, stop }
}
