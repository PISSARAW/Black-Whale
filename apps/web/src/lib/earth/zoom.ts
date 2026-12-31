import { clamp, normalize, zoomAt } from './input'
import { camera } from './sphere'
import { approach, smooth, streetZoom } from './urban/approach'
import type { Atlas, Pose, Size, XY, Pin } from './types'

type Frame = { pose: Pose; size: Size; measuring: boolean; chosen?: Pin | null }
type Change = { factor: number; at?: XY }
export function navigatorZoom(atlas: Atlas, read: () => Frame, update: (p: Pose) => void) {
  const near = approach(atlas)
  let frame = 0,
    target = 0,
    anchor: XY | undefined,
    last = 0
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }
  function advance(value: number) {
    const { pose, size, measuring, chosen } = read()
    if (!measuring && chosen && Math.hypot(pose.x - chosen.at[0], pose.y - chosen.at[1]) < 1e-8)
      return { ...pose, zoom: value }
    const city = measuring ? undefined : near(camera(size, pose), { pose, size, chosen })
    const factor = value / pose.zoom
    const next = anchor
      ? zoomAt(pose, size, { at: anchor, factor })
      : normalize({ ...pose, zoom: value })
    if (!city || Math.hypot(city.dx, city.dy) > Math.min(size.width, size.height) * 0.29)
      return next
    const lock =
      Math.hypot(city.dx, city.dy) < 1
        ? 1
        : smooth(18, 33, streetZoom(city.pin, Math.max(value, pose.zoom)))
    const [x, y] = city.pin.at
    return { ...next, x: next.x + (x - next.x) * lock, y: next.y + (y - next.y) * lock }
  }
  function tick(now: number) {
    const { pose } = read()
    // Keep zoom responsive on slow frames without jumping after tab suspension.
    const dt = clamp(now - last, 1, 250)
    last = now
    const delta = Math.log(target / pose.zoom)
    const speed = pose.zoom < 20 ? 0.0028 : 0.0012
    const step = clamp(delta * (1 - Math.exp(-dt / 105)), -dt * speed, dt * speed)
    const done = Math.abs(delta) < 0.001
    update(advance(done ? target : pose.zoom * Math.exp(step)))
    frame = done ? 0 : requestAnimationFrame(tick)
  }
  function zoom({ factor, at }: Change) {
    const current = read().pose.zoom
    if (!frame || (target - current) * (factor - 1) < 0) target = current
    target = clamp(target * factor, 1, 100)
    anchor = at
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stop()
      update(advance(target))
    } else if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  return { zoom, stop }
}
