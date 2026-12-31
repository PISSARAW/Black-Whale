import { inverse } from './nature/render'
import { radius, span, vertical } from './sphere'
import type { Pose, Size, XY } from './types'
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
export const period = (2 * Math.PI) / span
export function normalize(p: Pose): Pose {
  const x = p.flat ? clamp(p.x, 0, 1) : p.x - period * Math.round((p.x - 0.5) / period)
  return { ...p, x, y: clamp(p.y, 0, 1), zoom: clamp(p.zoom, 1, 100) }
}
export function pan(p: Pose, size: Size, [dx, dy]: XY) {
  const r = radius(size, p)
  if (!(r > 0)) return p
  const horizontal = p.flat ? 2 : span * Math.cos((0.5 - p.y) * vertical)
  return normalize({
    ...p,
    x: p.x - dx / (r * horizontal),
    y: p.y - dy / (r * (p.flat ? 1.2 : vertical)),
  })
}
export function zoomAt(pose: Pose, size: Size, change: { at: XY; factor: number }) {
  const { at, factor } = change
  if (!(radius(size, pose) > 0) || !Number.isFinite(factor) || factor <= 0) return pose
  const focus = inverse(size, pose)(...at)
  let next = normalize({ ...pose, zoom: pose.zoom * factor })
  if (!focus) return next
  let best = next,
    error = Infinity
  for (let i = 0; i < 10; i++) {
    const after = inverse(size, next)(...at)
    if (!after) break
    const dx = focus[0] - after[0],
      dy = focus[1] - after[1]
    const residual = Math.hypot(dx, dy)
    if (residual >= error) break
    best = next
    error = residual
    if (error < 1e-12) break
    next = normalize({ ...next, x: next.x + dx, y: next.y + dy })
  }
  return best
}
type Controls = {
  zoom: (change: { factor: number; at?: XY }) => void
  turn: (delta: XY) => boolean
  local: () => boolean
  read: () => Pose
  move: (p: Pose) => void
  select: (p: XY) => void
  reset: () => void
}
const dist = ([a, b]: XY, [x, y]: XY) => Math.hypot(x - a, y - b)
function reserved(e: KeyboardEvent) {
  return e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.defaultPrevented
}
function keyboard(e: KeyboardEvent, c: Controls, size: Size) {
  if (reserved(e)) return
  const delta: Record<string, XY> = {
    ArrowLeft: [50, 0],
    ArrowRight: [-50, 0],
    ArrowDown: [0, -50],
    ArrowUp: [0, 50],
  }
  const d = delta[e.key],
    p = c.read()
  if (d && c.local()) return
  if (d) c.move(pan(p, size, d))
  else if (['+', '=', '-'].includes(e.key)) c.zoom({ factor: e.key === '-' ? 0.75 : 1.333 })
  else if (e.key === 'Home') c.reset()
  else return
  e.preventDefault()
}
export function controls(el: HTMLCanvasElement, c: Controls) {
  const points = new Map<number, XY>()
  const abort = new AbortController(),
    signal = abort.signal
  let travel = 0
  el.addEventListener('keydown', (e) => keyboard(e, c, el.getBoundingClientRect()), { signal })
  el.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey || !e.deltaY) return
      e.preventDefault()
      // Browsers can merge several pixel deltas into one event during a heavy frame.
      const step = e.deltaMode ? clamp(e.deltaY * 16, -222, 222) : e.deltaY
      const rect = el.getBoundingClientRect()
      c.zoom({
        at: [e.clientX - rect.left, e.clientY - rect.top],
        factor: Math.exp(clamp(-step * 0.0018, -1.8, 1.8)),
      })
    },
    { signal, passive: false },
  )
  el.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || points.size >= 2) return
      el.setPointerCapture(e.pointerId)
      points.set(e.pointerId, [e.clientX, e.clientY])
      travel = points.size > 1 ? 10 : 0
    },
    { signal },
  )
  el.addEventListener(
    'pointermove',
    (e) => {
      const before = points.get(e.pointerId)
      if (!before) return
      const after: XY = [e.clientX, e.clientY]
      const other = [...points].find(([id]) => id !== e.pointerId)?.[1]
      points.set(e.pointerId, after)
      travel += dist(before, after)
      const p = c.read()
      if (other) {
        const rect = el.getBoundingClientRect()
        const at: XY = [(other[0] + after[0]) / 2 - rect.left, (other[1] + after[1]) / 2 - rect.top]
        const a = dist(before, other),
          b = dist(after, other)
        if (a >= 2 && b >= 2) c.zoom({ at, factor: clamp(b / a, 0.5, 2) })
      } else {
        const delta: XY = [after[0] - before[0], after[1] - before[1]]
        if (!c.turn(delta)) c.move(pan(p, el.getBoundingClientRect(), delta))
      }
    },
    { signal },
  )
  el.addEventListener(
    'pointerup',
    (e) => {
      if (points.delete(e.pointerId) && travel < 6) {
        const rect = el.getBoundingClientRect()
        c.select([e.clientX - rect.left, e.clientY - rect.top])
      }
    },
    { signal },
  )
  el.addEventListener('lostpointercapture', (e) => points.delete(e.pointerId), { signal })
  el.addEventListener('pointercancel', (e) => points.delete(e.pointerId), { signal })
  return () => abort.abort()
}
