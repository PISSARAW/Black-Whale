import * as THREE from 'three'

type Point = readonly [number, number, number]
type Vantage = { at: THREE.Vector3 | Point; look: THREE.Vector3 | Point; fov: number }
const vector = (point: THREE.Vector3 | Point) =>
  point instanceof THREE.Vector3 ? point : new THREE.Vector3(...point)

export const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

export function frame(camera: THREE.PerspectiveCamera, { at, look, fov }: Vantage) {
  camera.up.set(0, 1, 0)
  camera.position.copy(vector(at))
  camera.lookAt(vector(look))
  camera.fov = fov
  camera.updateProjectionMatrix()
}

export type Coverage = (time: number, camera: THREE.PerspectiveCamera) => THREE.Scene
