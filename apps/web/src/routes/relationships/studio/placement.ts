import { bounds, type Piece } from './document'
import type { Point } from '../model'

type Box = { x: number; y: number; w: number; h: number }
const inside = (p: Box, b: Box) =>
  p.x >= b.x && p.y >= b.y && p.x + p.w <= b.x + b.w && p.y + p.h <= b.y + b.h
const separate = (p: Box, b: Box) =>
  p.x >= b.x + b.w + 10 || p.y >= b.y + b.h + 10 || p.x + p.w + 10 <= b.x || p.y + p.h + 10 <= b.y
function neighbors(b: Box, p: Piece) {
  const x = b.x + (b.w - p.w) / 2
  const y = b.y + (b.h - p.h) / 2
  return [
    { x: b.x + b.w + 18, y },
    { x: b.x - p.w - 18, y },
    { x, y: b.y + b.h + 18 },
    { x, y: b.y - p.h - 18 },
  ]
}
function candidates(view: Box, all: Box[], item: Piece) {
  const center = { x: view.x + (view.w - item.w) / 2, y: view.y + (view.h - item.h) / 2 }
  const distance = (p: Point) => Math.hypot(p.x - center.x, p.y - center.y)
  const around = all.flatMap((b) => neighbors(b, item))
  return [center, ...around.sort((a, b) => distance(a) - distance(b))]
}
// Keep imported objects on screen, clear of the toolbars and existing evidence.
export function place(item: Piece, existing: Piece[], view: Box) {
  const boxes = existing.map((p) => bounds([p])).filter((b) => !separate(view, b))
  const options = candidates(view, boxes, item)
  for (const point of options) {
    const next = { ...item, ...point }
    if (inside(next, view) && boxes.every((b) => separate(next, b))) return next
  }
  const offset = (boxes.length % 6) * 12
  return { ...item, x: options[0].x + offset, y: options[0].y + offset }
}
