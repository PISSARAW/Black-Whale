import { Mesh, Vector3 } from 'three'
import { captureFacePart, type FacePart } from './faceFeatures'

type Point = { x: number; y: number }
type Edge = Point & { clearance: number }
export type ExpressionPupil = FacePart & { aperture: Edge[] }

export function captureExpressionPupil(eye: FacePart): ExpressionPupil[] {
  const pupil = eye.node.getObjectByName('eye-pupil')
  if (!pupil) return []
  const white = eye.node.getObjectByName('eye-sclera')
  const aperture =
    pupil instanceof Mesh && white instanceof Mesh && pupil.parent === white.parent
      ? apertureEdges(white, pupil)
      : []
  return [{ ...captureFacePart(pupil, eye.side), aperture }]
}

function outline(mesh: Mesh) {
  const position = mesh.geometry.getAttribute('position')
  mesh.updateMatrix()
  return Array.from({ length: position.count }, (_, i) =>
    new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrix),
  )
}

function apertureEdges(white: Mesh, iris: Mesh): Edge[] {
  const boundary = outline(white)
  const pupil = outline(iris)
  const area = boundary.reduce((sum, a, i) => {
    const b = boundary[(i + 1) % boundary.length]!
    return sum + a.x * b.y - a.y * b.x
  }, 0)
  // Measure the whole iris in the shared eye coordinates so eyelid scaling carries both.
  return boundary.flatMap((a, i) => {
    const b = boundary[(i + 1) % boundary.length]!
    const distance = Math.hypot(b.x - a.x, b.y - a.y)
    if (distance < 1e-8) return []
    const orientation = Math.sign(area) / distance
    const x = (b.y - a.y) * orientation
    const y = (a.x - b.x) * orientation
    const furthest = Math.max(...pupil.map((point) => point.x * x + point.y * y))
    return [{ x, y, clearance: Math.max(0, a.x * x + a.y * y - furthest) }]
  })
}

export function aimExpressionPupil(part: ExpressionPupil, gaze: Point) {
  let travel = 1
  for (const { x, y, clearance } of part.aperture) {
    const extension = gaze.x * x + gaze.y * y
    if (extension > 0) travel = Math.min(travel, clearance / extension)
  }
  part.node.position.x = part.x + gaze.x * travel
  part.node.position.y = part.y + gaze.y * travel
}
