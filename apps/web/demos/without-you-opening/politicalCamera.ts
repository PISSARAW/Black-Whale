import type { PerspectiveCamera, Vector3 } from 'three'

type Anchor = [number, number, number]
type Composition = { from: Anchor; at: Anchor | Vector3; fov: number }

export function lockedShot(camera: PerspectiveCamera, { from, at, fov }: Composition) {
  camera.position.set(...from)
  camera.up.set(0, 1, 0)
  if (Array.isArray(at)) camera.lookAt(...at)
  else camera.lookAt(at)
  camera.fov = fov
  camera.updateProjectionMatrix()
}
