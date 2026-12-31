import type { Mesh } from 'three'
import type { FightProjectile } from './types'
import type { ProjectileSceneOptions } from './projectileScene'

type Sample = { x: number; y: number; age: number }

/** A short trace of observed positions only. Never extrapolate through a wall or out of In. */
export function createProjectileWake(options: ProjectileSceneOptions) {
  const { THREE } = options
  const geometry = new THREE.PlaneGeometry(1, 1)
  const materials = new Map<string, import('three').MeshBasicMaterial>()
  function ink(colour: string) {
    const material =
      materials.get(colour) ??
      new THREE.MeshBasicMaterial({
        color: colour,
        opacity: 0.32,
        transparent: true,
        depthWrite: false,
      })
    materials.set(colour, material)
    return material
  }
  const normal = new THREE.Vector3(0, 0, 1)
  const direction = new THREE.Vector3()
  const history = new WeakMap<Mesh, { points: Sample[]; trace: Mesh }>()
  function build(mesh: Mesh, colour: string) {
    const trace = new THREE.Mesh(geometry, ink(colour))
    trace.name = 'nen-flight-trace'
    mesh.add(trace)
    const entry = { trace, points: [] as Sample[] }
    history.set(mesh, entry)
    return entry
  }
  function sync(mesh: Mesh, shot: FightProjectile) {
    if (shot.matter !== 'nen') return
    const { points, trace } = history.get(mesh) ?? build(mesh, shot.colour)
    trace.visible = false
    if (!mesh.visible || options.comfort?.().flashes === false) {
      points.length = 0
      return
    }
    const { x, y } = mesh.position
    remember(points, { x, y, age: shot.age })
    direction.set(points[0].x - x, points[0].y - y, 0)
    const length = Math.min(direction.length(), 0.85)
    if (length < 0.04) return
    direction.normalize()
    const inverse = mesh.quaternion.clone().invert()
    trace.position
      .copy(direction)
      .multiplyScalar(length / 2)
      .applyQuaternion(inverse)
    trace.quaternion
      .setFromAxisAngle(normal, Math.atan2(direction.y, direction.x))
      .premultiply(inverse)
    trace.scale.set(length, 0.038, 1)
    trace.visible = true
  }
  return {
    sync,
    dispose() {
      geometry.dispose()
      materials.forEach((m) => m.dispose())
      materials.clear()
    },
  }
}

function remember(points: Sample[], sample: Sample) {
  const last = points.at(-1)
  if (last && (sample.age < last.age || sample.age - last.age > 4)) points.length = 0
  if (last?.age === sample.age) points.pop()
  points.push(sample)
  while (sample.age - points[0].age > 4) points.shift()
}
