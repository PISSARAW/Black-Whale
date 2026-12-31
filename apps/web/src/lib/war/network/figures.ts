import * as T from 'three'
import {
  humanAnimationRig,
  humanJointSlots,
  type AnimatedHuman,
} from '@black-whale/scene-kit/tour/humanAnimation'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'

function stance(id: string, rig: AnimatedHuman) {
  rig.head.rotation.x -= 0.19
  const { arms, legs } = rig
  const { elbows } = humanJointSlots(rig)
  if (id === 'kurapika') {
    rig.head.rotation.y = -0.09
    arms[0].rotation.set(-0.21, -0.05, -0.21)
    elbows[0].rotation.x = -0.19
    arms[1].rotation.set(-0.54, -0.27, 0.39)
    elbows[1].rotation.set(-1.48, 0.05, -0.72)
    legs[0].rotation.set(-0.08, 0.1, -0.078)
    legs[1].rotation.set(0.08, -0.08, 0.09)
  } else if (id === 'queen-oito' || id === 'prince-zhanglei') {
    arms.forEach((arm, i) => {
      const side = i === 0 ? -1 : 1
      arm.rotation.set(-0.31, -0.23 * side, 0.11 * side)
      elbows[i].rotation.set(-0.55, 0, -0.96 * side)
    })
  } else {
    arms[0].rotation.z -= 0.125
    arms[1].rotation.z += 0.11
    legs[0].rotation.z -= 0.055
    legs[1].rotation.z += 0.065
    if (id === 'prince-tubeppa' || id === 'mizaistom-nana') {
      arms[0].rotation.x = -0.27
      elbows[0].rotation.set(-1.25, 0, 0.92)
    }
  }
}

// Freeze the tour rig in its own authored pose. Each playing piece needs one
// draw call, however many hand, costume and facial details the original has.
type Direction = (rig: AnimatedHuman) => void
function figure(id: string, direct?: Direction) {
  const pose =
    id === 'prince-woble' || id === 'oito-nephew-fake-woble'
      ? 'held'
      : id === 'melody'
        ? 'flute'
        : 'idle'
  const seen: HumanLook = {
    id,
    kind: 'avatar',
    spaceId: 'table',
    tierId: 'network',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xffffff,
    stage: 0,
    hidden: false,
    human: { identity: id, role: 'witness', pose, aura: 'none' },
  }
  const glow = (color: number, opacity: number) =>
    new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })
  const model = buildHumanFigure({ THREE: T, seen, glow })
  model.animate(0, pose)
  const rig = humanAnimationRig(model.turns)
  if (pose === 'held') model.turns.rotation.set(-1.06, -0.08, 1.24)
  else if (rig && pose === 'idle') {
    stance(id, rig)
    direct?.(rig)
  }
  model.root.updateMatrixWorld(true)
  return model.lod.near
}
type Part = { mesh: T.Mesh; paint: T.Color }
function parts(id: string, direct?: Direction) {
  const items: Part[] = []
  figure(id, direct).traverseVisible((obj) => {
    if (!(obj instanceof T.Mesh)) return
    const mat = obj.material
    if (!mat.color || mat.side === T.BackSide || mat.opacity < 0.65 || !mat.visible) return
    if (obj.geometry.attributes.position) items.push({ mesh: obj, paint: mat.color })
  })
  return items
}
function writePart(
  target: T.BufferGeometry,
  part: Part,
  offset: { vertex: number; index: number },
) {
  const { mesh, paint } = part
  const { position, normal } = mesh.geometry.attributes
  const out = target.attributes
  const matrix = mesh.matrixWorld
  const light = new T.Matrix3().getNormalMatrix(matrix)
  const v = new T.Vector3()
  for (let i = 0; i < position.count; i++) {
    const at = i + offset.vertex
    v.fromBufferAttribute(position, i).applyMatrix4(matrix)
    out.position.setXYZ(at, v.x, v.y, v.z)
    if (normal) v.fromBufferAttribute(normal, i).applyNormalMatrix(light)
    else v.set(0, 1, 0)
    out.normal.setXYZ(at, v.x, v.y, v.z)
    out.color.setXYZ(at, paint.r, paint.g, paint.b)
  }
  const mirrored = matrix.determinant() < 0
  const indices = mesh.geometry.index
  const length = indices?.count ?? position.count
  for (let i = 0; i < length; i++) {
    const at = mirrored ? i + 2 - 2 * (i % 3) : i
    target.index!.setX(offset.index + i, offset.vertex + (indices ? indices.getX(at) : at))
  }
  offset.index += length
  offset.vertex += position.count
}
export function statuette(id: string, direct?: Direction) {
  const items = parts(id, direct)
  const n = items.reduce((sum, p) => sum + p.mesh.geometry.attributes.position.count, 0)
  const k = items.reduce(
    (sum, { mesh: { geometry: g } }) => sum + (g.index?.count ?? g.attributes.position.count),
    0,
  )
  const geometry = new T.BufferGeometry()
  for (const name of ['position', 'normal', 'color'])
    geometry.setAttribute(name, new T.BufferAttribute(new Float32Array(3 * n), 3))
  geometry.setIndex(new T.BufferAttribute(new Uint32Array(k), 1))
  const offset = { vertex: 0, index: 0 }
  items.forEach((item) => writePart(geometry, item, offset))
  geometry.computeBoundingBox()
  const bounds = geometry.boundingBox!
  const center = bounds.getCenter(new T.Vector3())
  geometry.translate(-center.x, -bounds.min.y, -center.z)
  const unit = 1 / Math.max(0.01, bounds.max.y - bounds.min.y)
  geometry.scale(unit, unit, unit)
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.72,
    metalness: 0.035,
    side: T.DoubleSide,
  })
  const body = new T.Mesh(geometry, material)
  return id === 'prince-woble' || id === 'oito-nephew-fake-woble' ? cradle(body) : body
}

function cradle(body: T.Mesh) {
  const cot = new T.Group()
  const wood = new T.MeshStandardMaterial({ color: 0x603322, roughness: 0.5 })
  const brass = new T.MeshStandardMaterial({ color: 0xe9bd78, roughness: 0.28, metalness: 0.45 })
  const layers = [
    [0.34, 0.265, 0.32, 0.16, wood],
    [0.35, 0.35, 0.033, 0.32, brass],
    [0.296, 0.29, 0.04, 0.04, brass],
  ] as const
  for (const [top, bottom, h, y, mat] of layers) {
    const piece = new T.Mesh(new T.CylinderGeometry(top, bottom, h, 36), mat)
    piece.scale.x = 1.65
    piece.position.y = y
    cot.add(piece)
  }
  const cover = new T.Mesh(
    new T.SphereGeometry(0.33, 32, 12),
    new T.MeshStandardMaterial({ color: 0xc9a986 }),
  )
  cover.position.y = 0.32
  cover.scale.set(1.65, 0.28, 1)
  const bounds = new T.Box3().setFromObject(body)
  body.scale.setScalar(0.955 / (bounds.max.x - bounds.min.x))
  body.position.y = 0.36
  const headrest = new T.Mesh(new T.SphereGeometry(0.31, 26, 12), cover.material)
  headrest.position.set(-0.316, 0.385, -0.062)
  headrest.scale.set(0.73, 0.4, 0.8)
  cot.add(headrest)
  cot.add(cover, body)
  return cot
}
