import { maxDrawings, maxPins, type Layer, type Drawing, type Pin } from './atlas'
import type { Editor } from './editor.svelte'
import { clamp } from './camera'

export type Item = 'pin' | 'drawing'
type Row = { kind: Item; index: number }
type Drag = { layer: number; row?: Row }
const key = (r: Row) => r.kind + '-' + r.index
const offset = (n: number, max: number) => clamp(n + (n > max - 40 ? -35 : 35), 0, max)
function copyPin(p: Pin) {
  return p.space ? { ...p } : { ...p, x: offset(p.x, 1000), y: offset(p.y, 600) }
}
function copyDrawing(art: Drawing) {
  const dx = Math.min(24, 1000 - Math.max(...art.points.map((p) => p.x)))
  const dy = Math.min(24, 600 - Math.max(...art.points.map((p) => p.y)))
  return { ...art, points: art.points.map((p) => ({ x: p.x + dx, y: p.y + dy })) }
}
function reorder(layers: Layer[], from: number, to: number) {
  const result = layers.slice()
  const [item] = result.splice(from, 1)
  result.splice(to, 0, item)
  return result
}
export class Items {
  rows = $state.raw<Row[]>([])
  multiple = $state(false)
  popup = $state.raw<{ x: number; y: number } | null>(null)
  drag: Drag | null = null
  constructor(private editor: Editor) {}
  clear() {
    this.rows = []
    this.multiple = false
    this.popup = null
    this.drag = null
  }
  has(row: Row) {
    return this.rows.some((r) => key(r) === key(row))
  }
  toggle(row: Row) {
    this.rows = this.has(row) ? this.rows.filter((r) => key(r) !== key(row)) : [...this.rows, row]
  }
  start() {
    this.editor.use('select')
    this.multiple = true
  }
  choose(row: Row, layer: number, extend = false) {
    const e = this.editor
    if (e.draft.length) return
    if (!e.viewing && (extend || this.multiple)) {
      if (layer !== e.active) e.activate(layer)
      if (!this.multiple) this.start()
      this.toggle(row)
    } else if (row.kind === 'pin') e.pick(row.index, layer)
    else e.selectDrawing(row.index, layer)
  }
  menu(row: Row, layer: number, position: { x: number; y: number }) {
    if (this.editor.viewing || this.editor.draft.length) return
    if (layer !== this.editor.active || !this.has(row)) {
      this.editor.activate(layer)
      this.rows = [row]
    }
    this.popup = position
  }
  close() {
    this.popup = null
    if (!this.multiple) this.rows = []
  }
  get chosen() {
    const l = this.editor.layer
    return {
      pins: l.pins.filter((_, index) => this.has({ kind: 'pin', index })),
      drawings: l.drawings.filter((_, index) => this.has({ kind: 'drawing', index })),
    }
  }
  fits(i: number) {
    const target = this.editor.plan.layers[i],
      batch = this.chosen
    return (
      target.pins.length + batch.pins.length <= maxPins &&
      target.drawings.length + batch.drawings.length <= maxDrawings
    )
  }
  private remainder(): Layer {
    const l = this.editor.layer
    return {
      ...l,
      pins: l.pins.filter((_, index) => !this.has({ kind: 'pin', index })),
      drawings: l.drawings.filter((_, index) => !this.has({ kind: 'drawing', index })),
    }
  }
  transfer(to: number | null) {
    const e = this.editor
    if (e.viewing || !this.rows.length || e.draft.length) return
    if (to !== null && !this.fits(to)) return
    this.applyTransfer(to)
  }
  private applyTransfer(to: number | null) {
    const e = this.editor
    const layers = e.plan.layers.slice()
    const { pins, drawings } = this.chosen
    const copy = to === e.active
    if (!copy) layers[e.active] = this.remainder()
    if (to !== null) {
      const target = layers[to]
      layers[to] = {
        ...target,
        visible: true,
        pins: [...target.pins, ...(copy ? pins.map(copyPin) : pins)],
        drawings: [...target.drawings, ...(copy ? drawings.map(copyDrawing) : drawings)],
      }
    }
    e.edit({ layers })
    e.activate(to ?? e.active)
    if (to === null) return
    if (pins.length) e.pick(e.layer.pins.length - pins.length)
    else if (drawings.length) e.selectDrawing(e.layer.drawings.length - drawings.length)
  }
  begin(event: DragEvent, drag: Drag) {
    if (this.editor.viewing || this.editor.draft.length) return event.preventDefault()
    this.drag = drag
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('application/x-hunter-map', 'move')
    }
  }
  drop(event: DragEvent, to: number) {
    const drag = this.drag,
      e = this.editor
    this.drag = null
    if (!drag || drag.layer === to || e.viewing) return
    event.preventDefault()
    if (!drag.row) {
      e.edit({ layers: reorder(e.plan.layers, drag.layer, to) })
      e.activate(to)
      return
    }
    if (!this.has(drag.row)) this.rows = [drag.row]
    if (this.fits(to)) this.transfer(to)
    else this.popup = { x: event.clientX, y: event.clientY }
  }
}

// A long press is cancelled by panning, a second finger or a native drag.
export function contextPress(node: Element, open: (p: { x: number; y: number }) => void) {
  const controller = new AbortController()
  const { signal } = controller
  let timer: ReturnType<typeof setTimeout>,
    x = 0,
    y = 0,
    held = false
  let gesture: AbortController | undefined
  function stop() {
    clearTimeout(timer)
    gesture?.abort()
  }
  function watch() {
    gesture = new AbortController()
    const { signal } = gesture
    window.addEventListener(
      'pointermove',
      (e) => {
        if (Math.hypot(x - e.clientX, y - e.clientY) > 5) stop()
      },
      { signal },
    )
    window.addEventListener(
      'pointerdown',
      (e) => {
        if (!e.isPrimary) stop()
      },
      { signal },
    )
    for (const name of ['pointerup', 'pointercancel', 'dragstart'])
      window.addEventListener(name, stop, { signal })
  }
  node.addEventListener(
    'contextmenu',
    (ev) => {
      ev.preventDefault()
      const e = ev as MouseEvent
      if (!held) open({ x: e.clientX, y: e.clientY })
    },
    { signal },
  )
  node.addEventListener(
    'pointerdown',
    (ev) => {
      const e = ev as PointerEvent
      held = false
      stop()
      if (e.pointerType === 'mouse' || !e.isPrimary) return
      watch()
      x = e.clientX
      y = e.clientY
      timer = setTimeout(() => {
        stop()
        held = true
        open({ x, y })
      }, 550)
    },
    { signal },
  )
  node.addEventListener(
    'click',
    (ev) => {
      if (held) {
        ev.preventDefault()
        ev.stopImmediatePropagation()
        held = false
      }
    },
    { signal, capture: true },
  )
  return {
    destroy() {
      stop()
      controller.abort()
    },
  }
}
