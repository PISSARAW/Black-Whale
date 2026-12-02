import * as THREE from 'three'

export type Marker<Id> = { id: Id; x: number; y: number }
export type PickTarget<Id> = {
  id: Id
  position: THREE.Vector3
  radius?: number
  object?: THREE.Object3D
  halfHeight?: number
}

export function createBayPicking<Id>(canvas: HTMLCanvasElement, camera: THREE.PerspectiveCamera) {
  const ray = new THREE.Raycaster()
  const projected = new THREE.Vector3()
  const point = new THREE.Vector3()
  const pointer = new THREE.Vector2()
  const actorBounds = new THREE.Box3()
  const directHits: THREE.Intersection[] = []
  const sphere = new THREE.Sphere()
  let targets: PickTarget<Id>[] = []

  function update(pickable: PickTarget<Id>[]) {
    targets = pickable
    camera.updateMatrixWorld()
    return targets.flatMap(({ id, position }): Marker<Id>[] => {
      projected.copy(position).project(camera)
      if (
        Math.abs(projected.x) > 0.97 ||
        Math.abs(projected.y) > 0.96 ||
        projected.z > 1 ||
        projected.z < -1
      )
        return []
      return [{ id, x: (projected.x + 1) * 50, y: (1 - projected.y) * 50 }]
    })
  }

  function pick(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect()
    if (!Math.min(rect.width, rect.height)) return undefined
    const x = (clientX - rect.left) / rect.width
    const y = (clientY - rect.top) / rect.height
    if (Math.min(x, y) < 0 || Math.max(x, y) > 1) return undefined
    pointer.set(x * 2 - 1, 1 - y * 2)
    ray.setFromCamera(pointer, camera)
    return closestTarget(rect.height)
  }

  function hitDistance(target: PickTarget<Id>, height: number) {
    const distance = target.position.distanceTo(camera.position)
    const touchRadius =
      (distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 30) / height
    const radius = Math.max(target.radius ?? 0, touchRadius)
    if (target.object) {
      directHits.length = 0
      ray.intersectObject(target.object, true, directHits)
      if (directHits.length) {
        return Math.min(touchRadius / distance, ray.ray.distanceToPoint(target.position) / distance)
      }
    }
    if (target.halfHeight) {
      const centre = target.position
      actorBounds.min.set(centre.x - radius, centre.y - target.halfHeight, centre.z - radius)
      actorBounds.max.set(centre.x + radius, centre.y + target.halfHeight, centre.z + radius)
      if (!ray.ray.intersectBox(actorBounds, point)) return Infinity
    } else {
      sphere.set(target.position, radius)
      if (!ray.ray.intersectSphere(sphere, point)) return Infinity
    }
    return ray.ray.distanceToPoint(target.position) / distance
  }

  function closestTarget(height: number) {
    let id: Id | undefined
    let best = Infinity
    for (const target of targets) {
      const score = hitDistance(target, height)
      if (score >= best) continue
      best = score
      id = target.id
    }
    return id
  }

  return { update, pick }
}
