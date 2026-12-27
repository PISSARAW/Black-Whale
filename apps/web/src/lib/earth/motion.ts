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
// Leave the current street before crossing the atlas. Centre the destination
// before its buildings begin to appear, even on a long intercontinental flight.
export function itinerary(a: Pose, b: Pose) {
  const legs = [a]
  if (Math.hypot(a.x - b.x, a.y - b.y) > 1e-7) {
    if (a.zoom > 20) legs.push({ ...a, zoom: 18 })
    if (b.zoom > 20) legs.push({ ...b, zoom: 18 })
  }
  legs.push(b)
  const durations = legs
    .slice(1)
    .map((p, i) => Math.max(260, Math.abs(Math.log(p.zoom / legs[i]!.zoom)) * 365))
  const duration = durations.reduce((sum, n) => sum + n, 0)
  function at(time: number) {
    for (const [i, d] of durations.entries()) {
      if (time < d) return between(legs[i]!, legs[i + 1]!, time / d)
      time -= d
    }
    return b
  }
  return { duration, at }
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
    const begin = performance.now(),
      route = itinerary(a, end)
    function frame(time: number) {
      const elapsed = time - begin
      update(route.at(elapsed))
      if (elapsed < route.duration) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
  }
  return { start, stop }
}
