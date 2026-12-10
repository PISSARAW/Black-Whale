import * as THREE from 'three'
import type { Ground } from './space'

export type Footing = Ground & { y: number }

const head = 1.48
const step = 0.37
const radius = 0.23

export function modelGround(model: THREE.Group, bounds: THREE.Box3) {
  const surfaces: { mesh: THREE.Mesh; bounds: THREE.Box3 }[] = []
  model.updateMatrixWorld(true)
  model.traverseVisible((object) => {
    if (!(object instanceof THREE.Mesh)) return
    const material = Array.isArray(object.material) ? object.material : [object.material]
    if (material.every((part) => part.transparent && part.opacity < 0.9)) return
    const limits = new THREE.Box3().setFromObject(object)
    if (!limits.isEmpty()) surfaces.push({ mesh: object, bounds: limits })
  })

  const ray = new THREE.Raycaster()
  const direction = new THREE.Vector3()
  const origin = new THREE.Vector3()
  const down = new THREE.Vector3(0, -1, 0)
  const normal = new THREE.Vector3()
  const normalMatrix = new THREE.Matrix3()
  const transform = new THREE.Matrix4()
  const instance = new THREE.Matrix4()
  const extent = 5

  function inside({ x, z }: Ground) {
    return (
      x >= bounds.min.x - extent &&
      x <= bounds.max.x + extent &&
      z >= bounds.min.z - extent &&
      z <= bounds.max.z + extent
    )
  }

  function nearby(x: number, z: number, margin = 0) {
    return surfaces.filter(
      ({ bounds: box }) =>
        x >= box.min.x - margin &&
        x <= box.max.x + margin &&
        z >= box.min.z - margin &&
        z <= box.max.z + margin,
    )
  }

  function floor({ x, z }: Ground, y: number) {
    origin.set(x, y + head, z)
    ray.set(origin, down)
    ray.far = head + 0.68
    const hits = ray.intersectObjects(
      nearby(x, z).map(({ mesh }) => mesh),
      false,
    )
    for (const hit of hits) {
      if (!hit.face) continue
      normalMatrix.getNormalMatrix(hit.object.matrixWorld)
      if (hit.object instanceof THREE.InstancedMesh && hit.instanceId !== undefined) {
        hit.object.getMatrixAt(hit.instanceId, instance)
        normalMatrix.getNormalMatrix(transform.multiplyMatrices(hit.object.matrixWorld, instance))
      }
      if (normal.copy(hit.face.normal).applyNormalMatrix(normalMatrix).y < 0.5) continue
      if (hit.point.y > y + step) return undefined
      return hit.point.y
    }
    return y >= -step && y <= 0.68 ? -0.04 : undefined
  }

  function move(from: Footing, target: Ground): Footing {
    if (!inside(target)) return from
    const length = Math.hypot(target.x - from.x, target.z - from.z)
    if (length < 0.0001) return from
    const y = floor(target, from.y)
    if (y === undefined) return from
    direction.set((target.x - from.x) / length, 0, (target.z - from.z) / length)
    ray.far = length + radius
    const candidates = nearby(target.x, target.z, 0.7).map(({ mesh }) => mesh)
    for (const elevation of [0.48, 1.18]) {
      for (const side of [-radius * 0.72, 0, radius * 0.72]) {
        origin.set(
          from.x + direction.z * side,
          Math.min(from.y, y) + elevation,
          from.z - direction.x * side,
        )
        ray.set(origin, direction)
        if (ray.intersectObjects(candidates, false).length) return from
      }
    }
    return { ...target, y }
  }

  function cameraRange(pivot: THREE.Vector3, offset: THREE.Vector3, range: number) {
    ray.set(pivot, offset)
    ray.far = range
    const candidates = nearby(pivot.x, pivot.z, range).map(({ mesh }) => mesh)
    const hit = ray.intersectObjects(candidates, false).find(({ distance }) => distance > 0.23)
    return hit ? Math.max(0.35, hit.distance - 0.24) : range
  }

  return { move, cameraRange }
}
