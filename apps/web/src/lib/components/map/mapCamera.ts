import type panzoom from 'panzoom'
import type { ShipSession, Bounds } from '../ship/shipSession.svelte'
import { fittedMapTransform } from './mapViewport'

type Pan = ReturnType<typeof panzoom>
type View = { x: number; y: number; scale: number }
function dimensions(node: HTMLElement, svg: SVGSVGElement) {
  const viewBox = svg.viewBox.baseVal
  const viewport = { width: node.clientWidth, height: node.clientHeight }
  const ink = Math.min(viewport.width / viewBox.width, viewport.height / viewBox.height)
  return { viewport, viewBox, ink }
}

function labelVisibility(svg: SVGSVGElement, ratio: number) {
  for (const label of svg.querySelectorAll<SVGTextElement>('text')) {
    const height = Number.parseFloat(getComputedStyle(label).fontSize) * ratio
    const major = label.classList.contains('level-title')
    label.style.visibility = major || height >= 8.5 ? '' : 'hidden'
  }
}

function drawingBounds(node: HTMLElement, svg: SVGSVGElement) {
  if (node.classList.contains('overview')) {
    return svg.querySelector<SVGGraphicsElement>('.hull')?.getBBox() ?? svg.getBBox()
  }
  return svg.getBBox()
}
type Options = { key: string; reset?: boolean; deck: string | null; box?: Bounds }
function targetBounds(options: Options, focus: ShipSession['focus']) {
  if (options.box) return options.box
  if (focus && focus.deck === options.deck && options.key === options.deck) return focus.box
  return null
}

export function mapCamera(session: ShipSession) {
  const memory = new Map<string, View>()
  let key = ''
  let fitted: View = { x: 0, y: 0, scale: 1 }
  let fittedViewport = { width: 0, height: 0 }
  let measuring = false
  let frame = 0
  let previousDetail = -1
  function record(node: HTMLElement, pan: Pan) {
    if (!key || measuring) return
    const svg = node.querySelector<SVGSVGElement>(':scope > svg')
    if (!svg) return
    const { viewport, viewBox, ink } = dimensions(node, svg)
    // A transform event can arrive between reflow and the ResizeObserver callback.
    // Mixing the old pan with the new size moves the saved centre off the hull.
    if (viewport.width !== fittedViewport.width || viewport.height !== fittedViewport.height) return
    const { x, y, scale } = pan.getTransform()
    const factor = scale * ink
    if (!factor) return
    const dx = ((viewport.width / 2 - x) / scale - viewport.width / 2) / ink
    const dy = ((viewport.height / 2 - y) / scale - viewport.height / 2) / ink
    const width = viewport.width / factor,
      height = viewport.height / factor
    session.bounds = {
      x: dx + viewBox.x + (viewBox.width - width) / 2,
      y: dy + viewBox.y + (viewBox.height - height) / 2,
      width,
      height,
    }
    if (!session.focus) memory.set(key, { x: dx, y: dy, scale: scale / fitted.scale })
    if (previousDetail === factor) return
    previousDetail = factor
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => labelVisibility(svg, factor))
  }
  function fit(node: HTMLElement, pan: Pan, options: Options) {
    const svg = node.querySelector<SVGSVGElement>(':scope > svg')
    if (!svg || !node.clientWidth || !node.clientHeight) return 1
    measuring = true
    key = options.key
    previousDetail = -1
    const { viewBox, viewport, ink } = dimensions(node, svg)
    fittedViewport = viewport
    const drawing = drawingBounds(node, svg)
    fitted = fittedMapTransform({ viewport, viewBox, drawing })
    const saved = memory.get(key)
    let target = fitted
    const box = targetBounds(options, session.focus)
    if (!options.reset && box) target = fittedMapTransform({ viewport, viewBox, drawing: box })
    else if (!options.reset && saved) {
      const scale = Math.min(9, Math.max(0.5, saved.scale * fitted.scale))
      target = {
        scale,
        x: viewport.width / 2 - (viewport.width / 2 + saved.x * ink) * scale,
        y: viewport.height / 2 - (viewport.height / 2 + saved.y * ink) * scale,
      }
    }
    pan.zoomTo(0, 0, target.scale / pan.getTransform().scale)
    pan.moveTo(target.x, target.y)
    measuring = false
    record(node, pan)
    return fitted.scale
  }
  return { fit, record, stop: () => cancelAnimationFrame(frame) }
}
