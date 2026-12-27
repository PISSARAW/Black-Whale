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
// A single altitude clock for each side of the crossing. Reserve the urban
// part of the move for a vertical approach, but turn while still climbing.
function ease(t: number) {
  const x = clamp(t, 0, 1)
  return x * x * x * (10 + x * (6 * x - 15))
}
function climbTime(zoom: number, cruise: number) {
  const terrain = Math.log(Math.min(zoom, 20) / cruise)
  const city = Math.max(0, Math.log(zoom / 20))
  return terrain * 450 + city * 1000
}

export function itinerary(a: Pose, b: Pose) {
  const distance = separation(a, b)
  if (distance < 1e-7) {
    const ratio = Math.abs(Math.log(b.zoom / a.zoom))
    const duration = Math.max(380, ratio * (Math.max(a.zoom, b.zoom) > 20 ? 810 : 450) + 220)
    return {
      duration,
      at: (time: number) => (time >= duration ? b : between(a, b, time / duration)),
    }
  }
  const cruise = Math.min(a.zoom, b.zoom, clamp(1.26 / distance, 1, 20))
  const up = climbTime(a.zoom, cruise)
  const down = climbTime(b.zoom, cruise)
  const coast = clamp(1250 * Math.sqrt(distance), 320, 1650)
  const duration = up + coast + down
  // Inverse of smoothstep gives the exact time at which the city releases
  // its lock. Keep the centre fixed while the street layer is visible.
  function locked(zoom: number, ms: number) {
    if (zoom <= 20) return 0
    const fraction = Math.log(zoom / 20) / Math.log(zoom / cruise)
    return ms * (0.5 - Math.sin(Math.asin(1 - 2 * fraction) / 3))
  }
  const start = locked(a.zoom, up)
  const finish = duration - locked(b.zoom, down)
  const delta = b.x - a.x
  const dx = b.flat ? delta : delta - period * Math.round(delta / period)
  const bend = b.flat ? 0 : Math.min(0.085, distance * 0.095)
  const departure = { ...a, zoom: cruise }
  const arrival = { ...b, zoom: cruise }
  function at(time: number): Pose {
    if (time <= 0) return a
    if (time >= duration) return b
    const zoom =
      time < up
        ? between(a, departure, time / up).zoom
        : time > up + coast
          ? between(arrival, b, (time - up - coast) / down).zoom
          : cruise
    if (time <= start) return { ...a, zoom }
    if (time >= finish) return { ...b, zoom }
    const k = ease((time - start) / (finish - start))
    // An arc perpendicular to the route, tangent to the flight at both ends.
    const arc = (bend * Math.sin(Math.PI * k) ** 2) / distance
    return normalize({
      flat: b.flat,
      zoom,
      x: a.x + dx * k - (b.y - a.y) * arc,
      y: a.y + (b.y - a.y) * k + dx * arc,
    })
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
