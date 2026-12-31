import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { box, marker } from './chart'
import type { Stage } from './journeyReader'

export type Point = { x: number; y: number }
export type Area = { width: number; height: number }
export type Projection = Area & { k: number; tx: number; ty: number }

export function project(view: Projection, at: Vec2) {
  return { x: view.tx + at[0] * view.k, y: view.ty + at[1] * view.k }
}

type Frame = Area & { overview: boolean; extra: Point[] }
export function fitScene(stage: Stage, actors: Vec2[], frame: Frame) {
  const { layer, at } = marker(stage, frame.overview)
  const { width, height, overview } = frame
  const extent = overview
    ? box([...layer.drawing.hull, ...layer.shape])
    : box([at, ...actors, ...frame.extra.map((p): Vec2 => [p.x, p.y])])
  // Keep the focus clear of the layer switcher, zoom controls and legend.
  const room = box(layer.shape)
  const usableWidth = Math.max(100, width - 100)
  const usableHeight = Math.max(88, height - 130)
  // Show the walls when possible, while keeping neighbouring delegates
  // about a finger's width apart at the default zoom.
  const roomScale = Math.min(usableWidth / room.w, usableHeight / room.h)
  const scale = Math.min(
    usableWidth / Math.max(extent.w, 1),
    usableHeight / Math.max(extent.h, 1),
    overview ? Infinity : Math.min(48, Math.max(actors.length > 1 ? 24 : 15, roomScale)),
  )
  return { x: extent.x + 14 / scale, y: extent.z, scale }
}

// Prefer short leader lines. Search further out for a gap when the actor
// stands inside a crowd, without moving the underlying map coordinate.
const offsets = [40, 56, 72, 88, 104, 120, 144, 168].flatMap((radius) =>
  Array.from({ length: 16 }, (_, i) => ({
    x: radius * Math.sin((i * Math.PI) / 8),
    y: -radius * Math.cos((i * Math.PI) / 8),
  })),
)

function onMap(p: Point, area: Area) {
  return p.x >= 0 && p.x <= area.width && p.y >= 0 && p.y <= area.height
}

function freeSpot(at: Point, others: Point[], area: Area) {
  for (const delta of offsets) {
    const x = at.x + delta.x
    const y = at.y + delta.y
    if (x < 24 || x > area.width - 70 || y < 70 || y > area.height - 70) continue
    if (others.every((o) => Math.hypot(x - o.x, y - o.y) > 31)) return { x, y }
  }
}

export function markerLabel(at: Point, others: Point[], area: Area) {
  if (onMap(at, area)) return freeSpot(at, others, area)
}

export function spacedPins<T extends Point>(pins: T[], obstacles: Point[], area: Area) {
  const used = [...obstacles]
  const labels: (T & { anchor: Point })[] = []
  for (const pin of pins) {
    if (!onMap(pin, area)) continue
    const open = pin.x > 18 && pin.x < area.width - 65 && pin.y > 64 && pin.y < area.height - 62
    const clear = open && used.every((o) => Math.hypot(o.x - pin.x, o.y - pin.y) >= 38)
    const spot = clear ? pin : freeSpot(pin, used, area)
    if (!spot) continue
    labels.push({ ...pin, ...spot, anchor: pin })
    used.push(spot)
  }
  return labels
}
