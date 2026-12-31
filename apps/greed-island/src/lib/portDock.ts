import { aspect, port, type Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { coastDistance } from './terrainField'

function locateDock() {
  const shore = Array.from({ length: 14 }, (_, index) => offset(port, -index, 0))
  const edge = shore.find((point) => coastDistance(point) < 0.5) ?? shore[shore.length - 1]
  return { edge, height: 0.87 }
}

let layout: ReturnType<typeof locateDock> | undefined

export function dock() {
  layout ??= locateDock()
  return layout
}

export function onDock(point: Point) {
  if (Math.abs(point.x - port.x) > 18 || Math.abs(point.y - port.y) > 3) return false
  const { edge } = dock()
  return (
    point.x >= edge.x - 4.12 &&
    point.x <= edge.x + 2.6 &&
    Math.abs(point.y - edge.y) < 1.18 * aspect
  )
}
