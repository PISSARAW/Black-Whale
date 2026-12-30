import { Vector2 } from 'three'

type Controls = {
  keys: Set<string>
  refresh: () => void
  click: (e: PointerEvent) => void
  rotate: (x: number, y: number) => void
  scale: (factor: number) => void
}
const directions: Record<string, string> = {
  arrowup: 'up',
  z: 'up',
  w: 'up',
  arrowdown: 'down',
  s: 'down',
  arrowleft: 'left',
  a: 'left',
  q: 'left',
  arrowright: 'right',
  d: 'right',
}
export function controls(canvas: HTMLCanvasElement, input: Controls) {
  const events = new AbortController()
  const opts = { signal: events.signal }
  const pointers = new Map<number, Vector2>()
  let start: Vector2 | null = null
  function down(e: PointerEvent) {
    if (e.button !== 0) return
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, new Vector2(e.clientX, e.clientY))
    start = pointers.size === 1 ? pointers.get(e.pointerId)!.clone() : null
  }
  function move(e: PointerEvent) {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    const next = new Vector2(e.clientX, e.clientY)
    const other = [...pointers.values()].find((p) => p !== prev)
    if (other)
      input.scale(Math.max(1, prev.distanceTo(other)) / Math.max(1, next.distanceTo(other)))
    else {
      if (start && next.distanceTo(start) > 5) start = null
      if (!start) input.rotate(next.x - prev.x, next.y - prev.y)
    }
    prev.copy(next)
  }
  function end(e: PointerEvent) {
    if (start && e.type === 'pointerup' && Math.hypot(start.x - e.clientX, start.y - e.clientY) < 6)
      input.click(e)
    pointers.delete(e.pointerId)
    start = null
  }
  function key(e: KeyboardEvent) {
    const dir = directions[e.key.toLowerCase()]
    if (!dir || e.ctrlKey || e.altKey || e.metaKey) return
    e.preventDefault()
    if (e.type === 'keydown') input.keys.add(dir)
    else input.keys.delete(dir)
    input.refresh()
  }
  function clear() {
    input.keys.clear()
    pointers.clear()
    start = null
    input.refresh()
  }
  canvas.addEventListener('pointerdown', down, opts)
  canvas.addEventListener('pointermove', move, opts)
  canvas.addEventListener('pointerup', end, opts)
  canvas.addEventListener('pointercancel', end, opts)
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      input.scale(Math.exp(e.deltaY * 0.001))
    },
    { ...opts, passive: false },
  )
  canvas.addEventListener('keydown', key, opts)
  canvas.addEventListener('keyup', key, opts)
  canvas.addEventListener('blur', clear, opts)
  window.addEventListener('blur', clear, opts)
  return () => events.abort()
}
