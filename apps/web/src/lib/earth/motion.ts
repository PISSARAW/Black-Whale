import { span, vertical } from './projection-scale'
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
// Limit the angular velocity of the terrain under the camera. A crossing
// should show both shores, while adjacent sites keep their regional context.
function separation(a: Pose, b: Pose) {
  const d = b.x - a.x
  const dx = b.flat ? d : d - period * Math.round(d / period)
  const latitude = (0.5 - (a.y + b.y) * 0.5) * vertical
  return Math.hypot(
    dx * (b.flat ? 2 : span * Math.cos(latitude)),
    (b.y - a.y) * (b.flat ? 1.2 : vertical),
  )
}
// Leave the current street before crossing the atlas. Centre the destination
// before its buildings begin to appear, even on a long intercontinental flight.
export function itinerary(a: Pose, b: Pose) {
  const legs = [a]
  if (Math.hypot(a.x - b.x, a.y - b.y) > 1e-7) {
    const cruise = clamp(1.26 / separation(a, b), 1, 20)
    if (a.zoom > 20) legs.push({ ...a, zoom: cruise })
    if (b.zoom > 20) legs.push({ ...b, zoom: cruise })
  }
  legs.push(b)
  const durations = legs.slice(1).map((p, i) => {
    const from = legs[i]!.zoom
    const ratio = Math.abs(Math.log(p.zoom / from))
    // Give the high-detail approach time to render before reaching street level.
    if (Math.max(from, p.zoom) > 20) return Math.max(380, ratio * 810 + 220)
    const across = separation(legs[i]!, p)
    return Math.max(260, ratio * 365, Math.min(1500, 1150 * Math.sqrt(across)))
  })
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
