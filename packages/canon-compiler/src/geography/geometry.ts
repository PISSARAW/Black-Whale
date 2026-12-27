import { checkPoint, type Frame, type Point } from './coordinates.js'
export type Shape =
  | { kind: 'point'; point: Point }
  | { kind: 'line' | 'polygon'; points: Point[] }
  | { kind: 'volume'; points: Point[]; bottom: number; top: number }
function ring(points: Point[]) {
  const start = points[0],
    end = points.at(-1)
  if (points.length < 4 || start?.[0] !== end?.[0] || start?.[1] !== end?.[1])
    throw Error('Open ring')
  const area = points
    .slice(1)
    .reduce((a, [x, y], i) => a + points[i]![0] * y - points[i]![1] * x, 0)
  if (!Number.isFinite(area) || !area) throw Error('Degenerate ring')
}
export function validateShape(frame: Frame, shape: Shape) {
  if (shape.kind === 'point') return checkPoint(frame, shape.point)
  shape.points.forEach((p) => checkPoint(frame, p))
  if (shape.kind === 'line') {
    if (new Set(shape.points.map((p) => p.join(','))).size < 2) throw Error('Degenerate line')
    return
  }
  ring(shape.points)
  if (shape.kind === 'volume') validateHeight(frame, shape)
}
function validateHeight(frame: Frame, { bottom, top }: { bottom: number; top: number }) {
  if (frame.kind !== 'local' || ![bottom, top].every(Number.isFinite) || bottom >= top)
    throw Error('Invalid extrusion')
}
