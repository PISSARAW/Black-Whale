export type Point = { x: number; y: number }
export type Frame = { width: number; height: number }
export type View = Point & { scale: number }
export const home: View = { x: 0, y: 0, scale: 1 }
export function clamp(n: number, low: number, high: number) {
  return Math.max(low, Math.min(n, high))
}
export function paperWidth(frame: Frame) {
  return Math.min(frame.width * 1.12, frame.height * 1.8)
}
export function pan(frame: Frame, view: View): View {
  const size = paperWidth(frame) * view.scale
  const dx = Math.max(0, (size - frame.width) / 2 + 18)
  const dy = Math.max(0, (size * 0.6 - frame.height) / 2 + 18)
  return { scale: view.scale, x: clamp(view.x, -dx, dx), y: clamp(view.y, -dy, dy) }
}
export function zoom(view: View, scale: number, anchor: Point): View {
  const next = clamp(scale, 1, 6)
  if (next === 1) return home
  const ratio = next / view.scale
  return {
    scale: next,
    x: anchor.x + (view.x - anchor.x) * ratio,
    y: anchor.y + (view.y - anchor.y) * ratio,
  }
}
export function centre(frame: Frame, view: View, point: Point) {
  const size = paperWidth(frame) * view.scale
  const x = ((500 - point.x) * size) / 1000
  const y = ((300 - point.y) * size) / 1000
  // At overview scale only pan for an otherwise clipped edge marker.
  if (
    view.scale === 1 &&
    Math.abs(x) + 20 <= frame.width / 2 &&
    Math.abs(y) + 20 <= frame.height / 2
  )
    return home
  return pan(frame, { scale: view.scale, x, y })
}
export function coordinates(box: DOMRect, point: Point) {
  return {
    x: clamp(Math.round(((point.x - box.left) * 1000) / box.width), 0, 1000),
    y: clamp(Math.round(((point.y - box.top) * 600) / box.height), 0, 600),
  }
}

export type Handle = { index: number; vertex: boolean }
type Actions = {
  offset: (delta: Point) => void
  scale: (factor: number, centre: Point) => void
  preview: (handle: Handle | null, at: Point | null) => void
  drop: (handle: Handle, at: Point) => void
}

// Keep pointer capture on the original button so an ordinary tap still
// behaves like a native click. A drag or a pinch must never add a pin.
export function gestures(node: HTMLElement, actions: Actions) {
  const pointers = new Map<number, Point>()
  let start = { x: 0, y: 0 }
  let handle: Handle | null = null
  let moved = false
  let pinching = false
  function down(e: PointerEvent) {
    if (e.button !== 0 || !(e.target instanceof Element)) return
    const at = { x: e.clientX, y: e.clientY }
    const target = e.target.closest('button')
    if (!target) return
    target.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, at)
    if (pointers.size > 1) {
      moved = pinching = true
      actions.preview(null, null)
      handle = null
      return
    }
    start = at
    moved = pinching = false
    handle =
      target.dataset.index === undefined
        ? null
        : { index: Number(target.dataset.index), vertex: target.hasAttribute('data-vertex') }
  }
  function pinch(previous: Point, current: Point, id: number) {
    const other = [...pointers].find(([key]) => key !== id)?.[1]
    if (!other) return
    const before = Math.hypot(previous.x - other.x, previous.y - other.y)
    const after = Math.hypot(current.x - other.x, current.y - other.y)
    if (before > 4)
      actions.scale(after / before, { x: (current.x + other.x) / 2, y: (current.y + other.y) / 2 })
  }
  function move(e: PointerEvent) {
    const previous = pointers.get(e.pointerId)
    if (!previous) return
    const at = { x: e.clientX, y: e.clientY }
    if (!moved && Math.hypot(at.x - start.x, at.y - start.y) < 5) return
    pointers.set(e.pointerId, at)
    moved = true
    if (pinching) return pinch(previous, at, e.pointerId)
    if (handle) actions.preview(handle, coordinates(node.getBoundingClientRect(), at))
    else actions.offset({ x: at.x - previous.x, y: at.y - previous.y })
  }
  function finish(e: PointerEvent) {
    if (!pointers.delete(e.pointerId)) return
    if (handle && moved && e.type === 'pointerup') {
      actions.drop(
        handle,
        coordinates(node.getBoundingClientRect(), { x: e.clientX, y: e.clientY }),
      )
    }
    actions.preview(null, null)
    if (!pointers.size) handle = null
  }
  function click(e: MouseEvent) {
    if (moved && e.detail !== 0) {
      e.stopImmediatePropagation()
      e.preventDefault()
    }
  }
  const controller = new AbortController()
  const { signal } = controller
  node.addEventListener('pointerdown', down, { signal })
  node.addEventListener('pointermove', move, { signal })
  node.addEventListener('pointerup', finish, { signal })
  node.addEventListener('pointercancel', finish, { signal })
  node.addEventListener('click', click, { capture: true, signal })
  return { destroy: () => controller.abort() }
}
