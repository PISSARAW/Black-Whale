import * as THREE from 'three'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'

type Garment = {
  mesh: THREE.Mesh
  rest: THREE.BufferAttribute
  rings: Map<number, number[]>
  hem: number
  lining: THREE.Plane
}
const garments = new WeakMap<CastModel, Garment>()

function clipLegs(cast: CastModel, plane: THREE.Plane) {
  const localMaterials = new Map<THREE.Material, THREE.Material>()
  const materialFor = (material: THREE.Material) => {
    const cached = localMaterials.get(material)
    if (cached) return cached
    const copy = material.clone()
    copy.clippingPlanes = [plane]
    copy.clipShadows = true
    localMaterials.set(material, copy)
    return copy
  }
  for (const leg of cast.rig.legs) {
    leg.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return
      part.material = Array.isArray(part.material)
        ? part.material.map(materialFor)
        : materialFor(part.material)
    })
  }
}

function skirtFor(cast: CastModel) {
  const cached = garments.get(cast)
  if (cached) return cached
  const mesh = cast.rig.pelvis.getObjectByName('young-paku-pinafore')
  if (!(mesh instanceof THREE.Mesh)) return
  mesh.geometry = mesh.geometry.clone()
  const position = mesh.geometry.getAttribute('position') as THREE.BufferAttribute
  const rings = new Map<number, number[]>()
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i)
    const ring = rings.get(y) ?? []
    ring.push(i)
    rings.set(y, ring)
  }
  const lining = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
  clipLegs(cast, lining)
  const dress = { mesh, rest: position.clone(), rings, hem: Math.min(...rings.keys()), lining }
  garments.set(cast, dress)
  return dress
}

function legAt(samples: THREE.Vector3[], y: number) {
  const [hip, knee, ankle] = samples
  const [top, bottom] = y > knee.y ? [hip, knee] : [knee, ankle]
  const depth = Math.max(0.001, top.y - bottom.y)
  return bottom.clone().lerp(top, THREE.MathUtils.clamp((y - bottom.y) / depth, 0, 1))
}

export function followPakuDress(cast: CastModel) {
  const dress = skirtFor(cast)
  if (!dress) return
  const { mesh, rest, rings, hem, lining } = dress
  // The trouser/skin meshes should only be visible below the moving hem.
  lining.constant = mesh.localToWorld(new THREE.Vector3(0, hem, 0)).y + 0.015
  const feet = cast.model.joints.feet
  const leg = cast.rig.legs.map((hip, side) =>
    [hip, cast.rig.knees[side], feet[side]].map((joint) =>
      mesh.worldToLocal(joint.getWorldPosition(new THREE.Vector3())),
    ),
  )
  const position = mesh.geometry.getAttribute('position') as THREE.BufferAttribute
  for (const [y, indices] of rings) {
    const weight = THREE.MathUtils.smoothstep(-y, 0.065, 0.448)
    const left = legAt(leg[0], y)
    const right = legAt(leg[1], y)
    const center = left.clone().lerp(right, 0.5)
    const spread = right.clone().sub(left).multiplyScalar(0.5)
    for (const i of indices) {
      const x = rest.getX(i)
      const z = rest.getZ(i)
      const direction = Math.hypot(x, z) * Math.max(0.034, Math.hypot(spread.x, spread.z))
      const pull =
        direction < 0.000001 ? 0 : Math.tanh((2.4 * (x * spread.x + z * spread.z)) / direction)
      position.setXYZ(
        i,
        x * (1 + 0.023 * weight) + weight * (0.61 * center.x + 0.33 * spread.x * pull),
        y,
        z * (1 + 0.035 * weight) + weight * (0.61 * center.z + 0.33 * spread.z * pull),
      )
    }
  }
  position.needsUpdate = true
  mesh.geometry.computeVertexNormals()
  mesh.geometry.computeBoundingSphere()
}
