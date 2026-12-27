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
  const k = p.flat ? 1.3 : 1
  return normalize({ ...p, x: p.x - (dx * k) / (r * span), y: p.y - (dy * k) / (r * vertical) })
}
type Controls = {
  read: () => Pose
  move: (p: Pose) => void
  select: (p: XY) => void
  reset: () => void
}
const dist = ([a, b]: XY, [x, y]: XY) => Math.hypot(x - a, y - b)
function keyboard(e: KeyboardEvent, c: Controls, size: Size) {
  const delta: Record<string, XY> = {
    ArrowLeft: [50, 0],
    ArrowRight: [-50, 0],
    ArrowDown: [0, -50],
    ArrowUp: [0, 50],
  }
  const d = delta[e.key],
    p = c.read()
  if (d) c.move(pan(p, size, d))
  else if (['+', '=', '-'].includes(e.key))
    c.move(normalize({ ...p, zoom: p.zoom * (e.key === '-' ? 0.75 : 1.333) }))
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
      e.preventDefault()
      const p = c.read()
      const step = e.deltaY * (e.deltaMode ? 16 : 1)
      c.move(normalize({ ...p, zoom: p.zoom * Math.exp(clamp(-step * 0.0018, -0.4, 0.4)) }))
    },
    { signal, passive: false },
  )
  el.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return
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
      if (other)
        c.move(
          normalize({
            ...p,
            zoom: (p.zoom * dist(after, other)) / Math.max(1, dist(before, other)),
          }),
        )
      else c.move(pan(p, el.getBoundingClientRect(), [after[0] - before[0], after[1] - before[1]]))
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
