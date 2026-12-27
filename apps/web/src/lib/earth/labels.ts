import type { Atlas, Pin, Pose, Size, XY } from './types'
import type { Project } from './sphere'
export type Label = { pin: Pin; x: number; y: number; w: number }
export function overlaps(a: Label, b: Label) {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 8 && Math.abs(a.y - b.y) < 31
}
export function selectLabel(labels: Label[], [x, y]: XY) {
  return labels.find((l) => Math.abs(x - l.x) <= l.w / 2 + 4 && Math.abs(y - l.y) < 16)?.pin
}
function eligible(pin: Pin, zoom: number) {
  if (pin.island) return zoom >= pin.zoom * 0.78
  if (pin.estimated && !['he-060', 'he-063'].includes(pin.id)) return zoom >= 12
  if (pin.group === 'world') return zoom <= pin.zoom * 2
  if (pin.group === 'continent') return zoom >= pin.zoom * 0.25 && zoom <= pin.zoom
  if (pin.group === 'country') return zoom >= pin.zoom * 0.36
  return zoom >= pin.zoom * 0.22
}
type Layout = {
  size: Size
  project: Project
  pose: Pose
  selected?: string
  measure: (s: string) => number
}
export function layout(atlas: Atlas, v: Layout) {
  const keep: Label[] = []
  const pins = [...atlas.pins].sort(
    (a, b) => Number(b.id === v.selected) - Number(a.id === v.selected),
  )
  for (const pin of pins) {
    if (pin.id !== v.selected && !eligible(pin, v.pose.zoom)) continue
    const { x, y, z } = v.project(pin.at)
    const w = v.measure(pin.label) + 24
    if (z < 0.08 || x < w / 2 || x > v.size.width - w / 2) continue
    if (y < 16 || y > v.size.height - 16) continue
    const label = { x, y, w, pin }
    if (!keep.some((other) => overlaps(label, other))) keep.push(label)
  }
  return keep
}
export function drawLabels(ctx: CanvasRenderingContext2D, labels: Label[], selected?: string) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const { pin, x, y, w } of labels) {
    const active = pin.id === selected
    ctx.fillStyle = active ? '#e2c979' : 'rgba(7,19,24,.88)'
    ctx.beginPath()
    ctx.roundRect(x - w / 2, y - 12, w, 24, 12)
    ctx.fill()
    ctx.strokeStyle = active ? '#fff5cd' : '#557877'
    ctx.stroke()
    ctx.fillStyle = active ? '#0b1417' : '#f2eddb'
    ctx.fillText(pin.label, x, y + 1)
  }
}
