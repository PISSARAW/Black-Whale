import { Vector2, Vector3 } from 'three'
import { floorSurface, type WalkFrame } from './visitWalk.svelte'
import type { primaryDirection } from './visitDirections'

type Direction = ReturnType<typeof primaryDirection>[number]
export interface Viewport {
  width: number
  height: number
}
interface Ground {
  frame: WalkFrame
  size: Viewport
  point: Vector3
}
export interface Mark {
  x: number
  y: number
  ring: string
}
export interface Guide extends Mark {
  arrow: string
  item: Direction
}

const circle = Array.from({ length: 28 }, (_, i) => {
  const t = (i * Math.PI) / 14
  return [Math.sin(t), Math.cos(t)]
})
const tip = [
  [0, 0.86],
  [0.7, -0.63],
  [0, -0.26],
  [-0.7, -0.63],
]
function project(ground: Ground, point: Vector3) {
  const { frame, size } = ground
  const p = point.clone().project(frame.camera)
  return { x: ((1 + p.x) * size.width) / 2, y: ((1 - p.y) * size.height) / 2 }
}

// Lay both shapes flat on the actual surface. Scale the footprint with depth
// so a distant guide still has a useful hit target on a phone.
function footprint(ground: Ground, radius: number, direction?: Direction) {
  const { frame, point, size } = ground
  const { camera } = frame
  const centre = project(ground, point)
  const depth = -point.clone().applyMatrix4(camera.matrixWorldInverse).z
  const scale = (radius * 2 * depth) / (size.height * camera.projectionMatrix.elements[5])
  const bearing = direction?.bearing ?? 0
  const forward = new Vector3(Math.sin(bearing), 0, -Math.cos(bearing))
  const right = new Vector3(-forward.z, 0, forward.x)
  function path(vertices: number[][]) {
    return (
      'M' +
      vertices
        .map(([side, ahead]) => {
          const v = point
            .clone()
            .addScaledVector(right, scale * side)
            .addScaledVector(forward, scale * ahead)
          const p = project(ground, v)
          return (p.x - centre.x).toFixed(1) + ' ' + (p.y - centre.y).toFixed(1)
        })
        .join('L') +
      'Z'
    )
  }
  return { ...centre, ring: path(circle), arrow: direction ? path(tip) : '' }
}

export function preview(frame: WalkFrame, size: Viewport, aim: Vector2): Mark | null {
  const point = floorSurface(frame, aim)
  if (!point) return null
  return footprint({ frame, size, point }, 24)
}

function placements(item: Direction, size: Viewport) {
  const side = Math.sin(item.angle)
  // Reserve the near corners for the stick and action buttons in landscape.
  const margin = size.height < 500 ? Math.max(0.08, 0.5 - 171 / size.width) : 0.27
  const left = 0.5 + Math.min(margin, 0.27, 155 / size.width) * side
  const top = 0.755 - 0.056 * Math.cos(item.angle)
  return [
    [left, top],
    [0.5 + (left - 0.5) * 0.62, top + 0.035],
    [left, 0.66],
    [0.5, 0.76],
    [0.5, 0.84],
  ]
}

export function projectGuides(frame: WalkFrame, size: Viewport, items: Direction[]): Guide[] {
  const guides: Guide[] = []
  for (const item of items) {
    for (const [x, y] of placements(item, size)) {
      if (guides.some((g) => Math.hypot(g.x - x * size.width, g.y - y * size.height) < 72)) continue
      const point = floorSurface(frame, new Vector2(x * 2 - 1, 1 - y * 2))
      if (!point) continue
      const shape = footprint({ frame, size, point }, size.width < 520 ? 32 : 40, item)
      guides.push({ ...shape, item })
      break
    }
  }
  return guides
}
