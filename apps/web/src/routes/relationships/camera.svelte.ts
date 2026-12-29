import type { Point } from './model'

type Options = {
  onMove: (id: string, delta: Point) => void
  onEnd: () => void
  fit: () => void
}
const origin = () => ({ x: 0, y: 0 })
const position = (event: PointerEvent) => ({ x: event.clientX, y: event.clientY })
const distance = ([a, b]: Point[]) => Math.hypot(a.x - b.x, a.y - b.y)
const midpoint = ([a, b]: Point[]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

export class Camera {
  zoom = $state(1)
  pan = $state(origin())
  moving = $state(false)
  private pointers = new Map<number, Point>()
  private drag = ''
  private click = false
  private options: Options
  constructor(opts: Options) {
    this.options = opts
  }

  centre(zoom: number, y = 0) {
    this.zoom = zoom
    this.pan = { x: 0, y }
  }

  scale(factor: number, anchor = origin()) {
    const next = Math.min(3, Math.max(0.22, this.zoom * factor))
    const ratio = next / this.zoom
    this.pan = {
      x: anchor.x + (this.pan.x - anchor.x) * ratio,
      y: anchor.y + (this.pan.y - anchor.y) * ratio,
    }
    this.zoom = next
  }

  private anchor(el: HTMLElement, at: Point) {
    const bounds = el.getBoundingClientRect()
    return { x: at.x - bounds.left - bounds.width / 2, y: at.y - bounds.top - bounds.height / 2 }
  }

  wheel(event: WheelEvent) {
    event.preventDefault()
    const anchor = this.anchor(event.currentTarget as HTMLElement, {
      x: event.clientX,
      y: event.clientY,
    })
    this.scale(
      Math.exp(Math.min(1, Math.max(-1, -event.deltaY * (event.ctrlKey ? 0.009 : 0.002)))),
      anchor,
    )
  }

  down(event: PointerEvent) {
    if (event.button !== 0) return
    const target = event.target as Element
    this.pointers.set(event.pointerId, position(event))
    this.drag = target.closest<HTMLElement>('[data-move]')?.dataset.move ?? ''
    this.click = this.pointers.size === 1
    if (!this.click) this.drag = ''
    const el = target.closest('button, [data-connection]') ?? (event.currentTarget as HTMLElement)
    el.setPointerCapture(event.pointerId)
  }

  move(event: PointerEvent) {
    const previous = this.pointers.get(event.pointerId)
    if (!previous) return
    const dx = event.clientX - previous.x,
      dy = event.clientY - previous.y
    if (this.click && Math.hypot(dx, dy) < 5) return
    const before = [...this.pointers.values()]
    this.pointers.set(event.pointerId, position(event))
    this.click = false
    this.moving = true
    if (before.length >= 2) this.pinch(event.currentTarget as HTMLElement, before)
    else if (this.drag) this.options.onMove(this.drag, { x: dx / this.zoom, y: dy / this.zoom })
    else this.pan = { x: this.pan.x + dx, y: this.pan.y + dy }
  }

  private pinch(el: HTMLElement, before: Point[]) {
    const after = [...this.pointers.values()]
    const start = midpoint(before),
      end = midpoint(after)
    this.scale(distance(after) / Math.max(1, distance(before)), this.anchor(el, start))
    this.pan = { x: this.pan.x + end.x - start.x, y: this.pan.y + end.y - start.y }
  }

  up(event: PointerEvent) {
    if (!this.pointers.delete(event.pointerId)) return
    if (this.pointers.size) return
    if (this.moving) this.options.onEnd()
    this.moving = false
    this.drag = ''
  }

  capture(event: MouseEvent) {
    if (event.detail && !this.click) {
      event.stopPropagation()
      event.preventDefault()
    }
  }

  key(event: KeyboardEvent) {
    const actions: Record<string, () => void> = {
      ArrowUp: () => (this.pan.y += 50),
      ArrowDown: () => (this.pan.y -= 50),
      ArrowLeft: () => (this.pan.x += 50),
      ArrowRight: () => (this.pan.x -= 50),
      '+': () => this.scale(1.2),
      '=': () => this.scale(1.2),
      '-': () => this.scale(1 / 1.2),
      '0': this.options.fit,
    }
    const action = actions[event.key]
    if (!action || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    action()
  }
}
