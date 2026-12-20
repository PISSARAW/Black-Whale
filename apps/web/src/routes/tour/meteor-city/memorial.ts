import { Vector3, type PerspectiveCamera } from 'three'
import { type Point, type Start } from './walking'

// Local grave (2.56, -0.55), transformed by the cemetery's quarter turn.
const stone = new Vector3(-21.55, 1, -23.56)
export const memorialStart: Start = [-18.74, -23.56, 1]

export function toMemorial(p: Point) {
  const [x, z] = memorialStart
  const stop = { x, z }
  if (Math.abs(p.x - x) < 0.7 && p.z < -21.4) return [stop]
  return [{ x: p.x, z: -21 }, { x, z: -21 }, stop].filter(
    (v) => Math.hypot(v.x - p.x, v.z - p.z) > 0.04,
  )
}

export function marker(camera: PerspectiveCamera) {
  if (camera.position.distanceTo(stone) < 3.6) return
  camera.updateMatrixWorld()
  const projected = stone.clone().project(camera)
  if (Math.abs(projected.z) > 1 || Math.abs(projected.x) > 0.94 || Math.abs(projected.y) > 0.86)
    return
  return { left: 50 + 50 * projected.x, top: 50 - 50 * projected.y }
}

export function faceStone(camera: PerspectiveCamera) {
  camera.lookAt(stone.x, 0.13, stone.z)
}

// Tour-only cameras. The preview catalogue also serves the earlier churchyard.
export const cemeteryViews = [
  { label: 'Ensemble du cimetière', from: [7.6, 5.2, 8.6], target: [1.8, 1.3, -1.7] },
  {
    label: 'Tombe de Salassa',
    from: [2.28, 0.36, 2.88],
    target: [2.56, 0.6, -0.55],
    fieldOfView: 42,
  },
  { label: 'Grand arbre', from: [0.2, 1.62, 4.8], target: [3.77, 3.4, -0.9] },
  { label: 'Les bouquets', from: [1.98, 0.36, 1.49], target: [2.46, 0.176, 0.32], fieldOfView: 44 },
] satisfies import('../../../../demos/sarasa/meteor-city/locations').Shot[]
