import { Camera } from '../camera.svelte'
import { bounds, freehand, piece, type Piece, type Frame } from './document'
import type { Point } from '../model'
import { connect, snap } from './connectors'
import { place } from './placement'
import type { Editor } from './editor.svelte'
type Op = 'move' | 'resize' | 'select' | 'draw' | 'pan'
type Drag = { at: Point; id: number; op: Op; start: Piece[]; points: Point[] }
const box = (a: Point, b: Point) => ({
  x: Math.min(a.x, b.x),
  y: Math.min(a.y, b.y),
  w: Math.abs(a.x - b.x),
  h: Math.abs(a.y - b.y),
})
const round = (n: number) => Math.round(n * 10) / 10
function multiple(e: PointerEvent, multi: boolean) {
  return multi || e.shiftKey || e.metaKey || e.ctrlKey
}
export class Gestures {
  edit: Editor
  camera: Camera
  svg?: SVGSVGElement
  busy = $state.raw<Piece[]>()
  region = $state.raw<ReturnType<typeof box>>()
  presenting = $state(false)
  following = $state<number>()
  private drag?: Drag
  constructor(edit: Editor) {
    this.edit = edit
    this.camera = new Camera({ onMove: () => {}, onEnd: () => {}, fit: () => this.fit() })
  }
  get center() {
    return { x: -this.camera.pan.x / this.camera.zoom, y: -this.camera.pan.y / this.camera.zoom }
  }
  viewport(): Frame | undefined {
    if (!this.svg) return
    const { width, height } = this.svg.getBoundingClientRect()
    return { ...this.center, w: width / this.camera.zoom, h: height / this.camera.zoom }
  }
  look(b: Frame) {
    if (!this.svg) return
    const { width, height } = this.svg.getBoundingClientRect()
    const z = Math.max(0.04, Math.min(4, width / b.w, height / b.h))
    this.camera.zoom = z
    this.camera.pan = { x: -b.x * z, y: -b.y * z }
  }
  fit() {
    if (!this.svg || !this.edit.items.length) {
      this.camera.centre(1)
      return
    }
    const { width, height } = this.svg.getBoundingClientRect()
    const b = bounds(this.edit.items)
    const compact = width < 780
    const z = Math.min(
      1.35,
      (width - 48) / (b.w + 24),
      (height - (compact ? 202 : 144)) / (b.h + 24),
    )
    this.camera.centre(Math.max(0.04, z))
    this.camera.pan = {
      x: -(b.x + b.w / 2) * this.camera.zoom,
      y: -(b.y + b.h / 2) * this.camera.zoom - (compact ? 28 : 0),
    }
  }
  add(item: Piece) {
    if (!this.svg) return
    const { width, height } = this.svg.getBoundingClientRect()
    const z = this.camera.zoom
    const w = (width - 36) / z
    const h = (height - (width < 780 ? 204 : 146)) / z
    const x = this.center.x - w / 2
    const y = this.center.y - h / 2 - (width < 780 ? 28 / z : 0)
    this.edit.add([place(item, this.edit.items, { x, y, w, h })])
  }
  position(e: PointerEvent) {
    const r = this.svg!.getBoundingClientRect()
    return {
      x: round((e.clientX - r.left - r.width / 2 - this.camera.pan.x) / this.camera.zoom),
      y: round((e.clientY - r.top - r.height / 2 - this.camera.pan.y) / this.camera.zoom),
    }
  }
  private operation(e: PointerEvent, target: string): Op {
    const { edit } = this
    if (edit.readOnly || this.presenting) return 'pan'
    if ((e.target as Element).closest('[data-resize]')) return 'resize'
    if (edit.tool !== 'move' && edit.tool !== 'select') return 'draw'
    if (!target) return edit.tool === 'select' ? 'select' : 'pan'
    const add = multiple(e, edit.multi)
    if (add || !edit.selected.includes(target)) edit.select(target, add)
    return 'move'
  }
  down(e: PointerEvent) {
    if (e.button !== 0 || this.drag) return
    this.following = undefined
    const at = this.position(e)
    const target = (e.target as Element).closest('[data-object]')?.getAttribute('data-object') ?? ''
    const op = this.operation(e, target)
    if (op === 'pan') {
      if (!target) this.edit.selected = []
      else if (this.edit.readOnly) this.edit.select(target)
      this.camera.down(e)
      return
    }
    this.svg!.setPointerCapture(e.pointerId)
    this.drag = { op, at, id: e.pointerId, start: this.edit.items, points: [at] }
    this.edit.dragging = true
  }
  private draw(d: Drag, p: Point) {
    const tool = this.edit.tool,
      color = this.edit.color
    if (tool === 'pen') {
      if (d.points.length < 2000) d.points.push(p)
      return freehand(d.points, color)
    }
    if (tool === 'arrow') return piece('arrow', d.at, { w: p.x - d.at.x, h: p.y - d.at.y, color })
    const b = box(d.at, p)
    return piece(tool === 'box' ? 'box' : 'ellipse', b, { ...b, color })
  }
  move(e: PointerEvent) {
    if (this.edit.shared && !this.edit.readOnly) this.edit.live.track(this.position(e))
    const d = this.drag
    if (!d) return this.camera.move(e)
    if (e.pointerId !== d.id) return
    const p = this.position(e)
    if (d.op === 'select') {
      this.region = box(d.at, p)
      return
    }
    if (d.op === 'draw') {
      this.busy = [...d.start, this.draw(d, p)]
      return
    }
    const dx = p.x - d.at.x,
      dy = p.y - d.at.y
    if (!this.busy && Math.hypot(dx, dy) * this.camera.zoom < 3) return
    this.busy = connect(
      d.start.map((i) => {
        if (i.locked || !this.edit.selected.includes(i.id)) return i
        if (d.op === 'resize') return { ...i, w: Math.max(32, i.w + dx), h: Math.max(30, i.h + dy) }
        return { ...i, x: i.x + dx, y: i.y + dy }
      }),
    )
  }
  private finish(d: Drag) {
    const r = this.region
    if (d.op === 'select' && r) {
      const ids = d.start.filter((i) => {
        const b = bounds([i])
        return b.x + b.w >= r.x && b.x <= r.x + r.w && b.y + b.h >= r.y && b.y <= r.y + r.h
      })
      this.edit.selected = ids.map((i) => i.id)
      this.edit.tool = 'move'
      return
    }
    if (d.op === 'draw') {
      const i = this.busy?.at(-1)
      if (i && Math.hypot(i.w, i.h) > 6) {
        this.edit.add([i.kind === 'arrow' ? snap(i, d.start) : i])
        return
      }
      const kind = this.edit.tool
      if (['box', 'ellipse', 'arrow'].includes(kind))
        this.edit.insert(kind as Piece['kind'], d.at, { color: this.edit.color })
    } else if (this.busy) this.edit.commit(this.busy)
  }
  up(e: PointerEvent) {
    if (!this.drag) return this.camera.up(e)
    if (this.drag.id !== e.pointerId) return
    if (e.type === 'pointerup') this.finish(this.drag)
    this.busy = undefined
    this.region = undefined
    this.drag = undefined
    this.edit.dragging = false
    this.edit.flushChanges()
  }
}
