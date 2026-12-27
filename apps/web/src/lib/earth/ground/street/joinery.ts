import {
  BoxGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Scene,
} from 'three'
import { profile } from '../neighborhood/profiles'
import { hash } from '../../nature/field'

type Point = [number, number, number]
type Opening = { pose: Matrix4; w: number; h: number; d: number }
type Board = (at: Point, size: Point, paint: number) => void

// Recover the opening in local axes, even for rotated and scaled imported streets.
function nearby(pos: Vector3) {
  return pos.y >= 0.9 && pos.y <= 26 && Math.hypot(pos.x, pos.z) <= 75
}
function opening(m: Matrix4) {
  const pos = new Vector3(),
    rot = new Quaternion(),
    size = new Vector3()
  m.decompose(pos, rot, size)
  const w = Math.max(size.x, size.z),
    d = Math.min(size.x, size.z),
    h = size.y
  if (d > 0.32 || w < 0.62 || w > 8 || h < 1.46 || h > 4.8) return
  if (!nearby(pos)) return
  if (Math.abs(m.elements[5] / h - 1) > 0.001) return
  const pose = new Matrix4().makeRotationFromQuaternion(rot).setPosition(pos)
  if (size.z > size.x) pose.multiply(new Matrix4().makeRotationY(Math.PI / 2))
  return { pose, w, h, d }
}
function glass(tint: Color) {
  return tint.b > tint.r * 1.35 && tint.g > tint.r * 1.1
}
function collect(o: Mesh<BoxGeometry>, color: Color, result: Opening[]) {
  const matrix = new Matrix4(),
    tint = new Color()
  const { width, height, depth } = o.geometry.parameters
  const dimensions = new Vector3(width, height, depth)
  const batch = o instanceof InstancedMesh ? o : undefined
  for (let i = 0; i < (batch?.count ?? 1); i++) {
    tint.copy(color)
    if (batch?.instanceColor) batch.getColorAt(i, tint)
    if (!glass(tint)) continue
    if (batch) batch.getMatrixAt(i, matrix)
    else matrix.identity()
    matrix.scale(dimensions).premultiply(o.matrixWorld)
    const pane = opening(matrix)
    if (pane) result.push(pane)
  }
}
function panes(scene: Scene) {
  const result: Opening[] = []
  scene.updateMatrixWorld(true)
  scene.traverseVisible((o) => {
    if (!(o instanceof Mesh) || !(o.geometry instanceof BoxGeometry)) return
    if (!(o.material instanceof MeshStandardMaterial)) return
    collect(o, o.material.color, result)
  })
  return result.sort((a, b) => a.pose.elements[13] - b.pose.elements[13]).slice(0, 800)
}
function surround(board: Board, p: Opening, trim: number) {
  const { w, h, d } = p
  for (const s of [-1, 1]) {
    board([s * w * 0.5, 0, 0], [0.083, h + 0.1, d + 0.095], trim)
    board([0, s * h * 0.5, 0], [w + 0.08, 0.087, d + 0.093], trim)
    board([s * (w * 0.5 + 0.074), 0, 0], [0.065, h + 0.18, d + 0.043], 0xc2b39c)
  }
  board([0, h * 0.24, 0], [w, 0.046, d + 0.051], trim)
  board([0, h * 0.5 + 0.087, 0], [w + 0.29, 0.079, d + 0.17], 0xd0c3ac)
  const columns = Math.max(2, Math.round(w / 1.26))
  for (let i = 1; i < columns; i++)
    board([w * (i / columns - 0.5), 0, 0], [0.047, h, d + 0.055], trim)
}
function balcony(board: Board, p: Opening, accent: number) {
  const { w, h, d } = p
  const base = -h * 0.5
  board([0, base - 0.11, 0], [w + 0.47, 0.14, d + 1.01], 0x9c9081)

  // Two railings share the same plane of symmetry. The masonry masks the inner side.
  for (const s of [-1, 1]) {
    const z = s * (d * 0.5 + 0.47)
    board([0, base + 0.78, z], [w + 0.39, 0.062, 0.065], accent)
    board([0, base + 0.14, z], [w + 0.36, 0.037, 0.036], 0x313333)
    for (let j = -5; j <= 5; j++)
      board([(j * (w + 0.31)) / 10, base + 0.37, z], [0.026, 0.83, 0.03], 0x323535)
  }
}
function details(board: Board, p: Opening, id: number) {
  const { w, h, d, pose } = p
  const [x, y, z] = pose.elements.slice(12) as Point
  const style = hash(Math.round(x / 7) + id, Math.round(z / 7))
  const trim = style > 0.48 ? 0x393834 : 0x675341
  surround(board, p, trim)
  if (y - h * 0.5 < 2.8 || w > 3.1) return
  board([0, -h * 0.5 - 0.067, 0], [w + 0.31, 0.092, d + 0.4], 0xb3a68e)
  if (style > 0.71 && y < 12 && y > 4.2) balcony(board, p, profile(id)?.accent ?? trim)
  else if (style < 0.36) shutters(board, p, trim)
}
function shutters(board: Board, { w, h, d }: Opening, trim: number) {
  for (const s of [-1, 1]) {
    const u = s * (w / 2 + 0.24)
    board([u, 0, 0], [0.29, h, d + 0.056], trim)
    for (let j = -4; j <= 4; j++) board([u, j * h * 0.099, 0], [0.25, 0.04, d + 0.085], 0x897966)
  }
}
export function joinery(scene: Scene, id: number) {
  const openings = panes(scene)
  if (!openings.length) return
  const boards: { pose: Matrix4; paint: number }[] = []
  for (const p of openings) {
    details(
      (at, size, paint) => {
        const pose = new Matrix4()
          .makeScale(...size)
          .setPosition(...at)
          .premultiply(p.pose)
        boards.push({ pose, paint })
      },
      p,
      id,
    )
  }
  const mesh = new InstancedMesh(
    new BoxGeometry(),
    new MeshStandardMaterial({ roughness: 0.71 }),
    boards.length,
  )
  const color = new Color()
  boards.forEach(({ pose, paint }, i) => {
    mesh.setMatrixAt(i, pose)
    mesh.setColorAt(i, color.set(paint))
  })
  mesh.name = 'street-joinery'
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  return () => {
    mesh.removeFromParent()
    mesh.geometry.dispose()
    mesh.material.dispose()
    mesh.dispose()
  }
}
