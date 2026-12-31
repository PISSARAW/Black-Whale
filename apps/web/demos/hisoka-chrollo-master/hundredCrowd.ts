import * as T from 'three'
import { flat } from '../../src/lib/scenery/arena/set'
import { smooth } from './motion'
import type { Point } from '../../src/lib/scenery/arena/types'

const palette = [0x505755, 0x625d56, 0x505c61, 0x615665, 0x45474b, 0x666858, 0x605456]
const flesh = [0xaf8f72, 0xa87e65, 0xc6a188, 0x805f50, 0xc49b75]
const hair = [0x332d28, 0x453a31, 0x2d2a2c, 0x5a432f]
const vertices = new T.Object3D()
const local = new T.Object3D()
const pose = new T.Object3D()
const space = new T.Matrix4()
const paint = new T.Color()
const form = [
  { at: [0, 1.05, 0], size: [0.41, 0.61, 0.29], geometry: new T.CylinderGeometry(0.5, 0.43, 1, 6) },
  { at: [0, 1.52, 0.019], size: [0.25, 0.3, 0.23], geometry: new T.SphereGeometry(0.5, 9, 7) },
  { at: [0, 1.61, -0.02], size: [0.259, 0.185, 0.245], geometry: new T.SphereGeometry(0.5, 9, 6) },
  { at: [-0.247, 1.0, 0], size: [0.115, 0.54, 0.13], geometry: new T.BoxGeometry() },
  { at: [0.247, 1.0, 0], size: [0.115, 0.54, 0.13], geometry: new T.BoxGeometry() },
  { at: [-0.1, 0.37, 0], size: [0.146, 0.68, 0.167], geometry: new T.BoxGeometry() },
  { at: [0.1, 0.37, 0], size: [0.146, 0.68, 0.167], geometry: new T.BoxGeometry() },
  {
    at: [0, 1.27, 0.127],
    size: [0.18, 0.085, 0.09],
    geometry: new T.CylinderGeometry(0.5, 0.34, 1, 5),
  },
]

function coordinate(index: number, frame: number) {
  const row = Math.floor(index / 17)
  const i = index % 17
  const angular = ((i + (row % 2) * 0.4) * Math.PI * 2) / 17 + 0.18 * row
  const dance = Math.sin(index * 7.7) * 0.22
  const progress = smooth((frame - 20 - row * 49 - (i % 5) * 7) / 141)
  const close = 1 - smooth((frame - 425 - (i % 3) * 8) / 90)
  const r = 2.86 + row * 0.83 + dance - (0.71 + row * 0.25) * progress * close
  const surge = 0.058 * Math.cos(frame * 0.058 + index)
  const x = Math.sin(angular + surge) * r + 0.12
  const z = Math.cos(angular + surge) * r * 0.64 - 0.93
  const step = Math.sin(frame * 0.34 + i * 1.33 + row * 2.1)
  return { x, z, step, angular, progress }
}

function dress(index: number, part: number) {
  if (part === 1) return flesh[(index * 7) % flesh.length]
  if (part === 2) return hair[(index * 5) % hair.length]
  if (part === 7) return [0xada59a, 0x797572, 0xc0b9a8][index % 3]
  if (part > 4) return [0x292c30, 0x303334, 0x3c3c3d][index % 3]
  return palette[(index * 13 + Math.floor(index / 3)) % palette.length]
}

export type CrowdMark = ReturnType<typeof coordinate> & { fallen?: boolean }

export function buildCrowd(
  count: number,
  location: (index: number, frame: number) => CrowdMark = coordinate,
) {
  const group = new T.Group()
  const mesh = form.map((part, p) => {
    const item = new T.InstancedMesh(part.geometry, flat(0xffffff), count)
    item.instanceMatrix.setUsage(T.DynamicDrawUsage)
    item.frustumCulled = false
    for (let i = 0; i < count; i++) item.setColorAt(i, paint.setHex(dress(i, p)))
    group.add(item)
    return item
  })

  function update(frame: number, center: Point, view: { camera: T.Vector3; look: T.Vector3 }) {
    const dx = view.look.x - view.camera.x,
      dz = view.look.z - view.camera.z
    const length = Math.hypot(dx, dz)
    for (let index = 0; index < count; index++) {
      const { x, z, step, angular, progress, fallen } = location(index, frame)
      const speed = 0.09 + progress * 0.14
      vertices.position.set(x, Math.abs(step) * speed * 0.075, z)
      vertices.rotation.set(0, Math.atan2(center[0] - x, center[2] - z), 0.013 * step)
      if (fallen) {
        vertices.rotation.x = -Math.PI / 2
        vertices.rotation.y = angular
        vertices.position.y = 0.17
      }
      const height = 0.86 + (index % 9) * 0.032
      vertices.scale.set(0.9 + (index % 6) * 0.047, height, 0.9 + (index % 4) * 0.06)
      const rx = x - view.camera.x,
        rz = z - view.camera.z
      const distance = (rx * dx + rz * dz) / Math.max(length, 0.01)
      const edge = Math.abs(rx * dz - rz * dx) / Math.max(length, 0.01)
      const blocked =
        view.camera.y < 2.65 &&
        distance >= -0.26 &&
        distance < length * 0.85 &&
        edge < 0.52 + distance * 0.32
      if (blocked) vertices.scale.setScalar(0)
      vertices.updateMatrix()
      form.forEach((part, p) => {
        const stride = (p % 2 ? 1 : -1) * step * speed
        pose.position.set(...(part.at as Point))
        pose.rotation.set(
          p > 2 && p < 7 ? stride - 0.09 : 0,
          0,
          p === 0 ? 0.028 * Math.sin(angular + frame * 0.12) : 0,
        )
        pose.scale.set(...(part.size as Point))
        pose.updateMatrix()
        local.matrix.multiplyMatrices(vertices.matrix, pose.matrix)
        mesh[p].setMatrixAt(index, space.copy(local.matrix))
      })
    }
    for (const item of mesh) item.instanceMatrix.needsUpdate = true
  }
  return { group, update }
}
