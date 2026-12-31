import * as THREE from 'three'
import {
  atlasDistricts,
  districtPoint,
  type AtlasDistrict,
} from '@black-whale/island-kit/atlasDistricts'
import { groundPoint } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { worldSites } from '@black-whale/island-kit/worldPassages'
import { atlasDistrictSources } from './atlasDistrictSources'
import { markAtlasModel } from './atlasPlacement'
import { districtFoundation, groundHeight, worldPoint } from './terrainSurface'

const pathMaterial = new THREE.MeshStandardMaterial({ color: '#bca67b', side: THREE.DoubleSide })

function accessPath(district: AtlasDistrict) {
  const town = worldSites.get(district.entry)!
  const nodes = [
    town,
    ...(district.approach ?? []).map(([x, z]) => offset(town, x, z)),
    districtPoint(district, district.stops[0]),
  ]
  const vertices = []
  const indices = []
  let previous: THREE.Vector3 | undefined
  for (const [index, node] of nodes.entries()) {
    const next = worldPoint(node, 0)
    if (previous) {
      const dx = next.x - previous.x
      const dz = next.z - previous.z
      const length = Math.hypot(dx, dz)
      const steps = Math.ceil(length * 4)
      for (let step = 0; step < steps; step++) {
        const t = step / steps
        const hasNext = index + 1 < nodes.length || step + 1 < steps
        const a = vertices.length / 3
        for (const width of [-0.46, 0.46]) {
          const x = previous.x + dx * t - (dz / length) * width
          const z = previous.z + dz * t + (dx / length) * width
          vertices.push(x, groundHeight(groundPoint(x, z)) + 0.055, z)
        }
        if (hasNext) indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    }
    previous = next
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, pathMaterial)
  mesh.receiveShadow = true
  return mesh
}

export function addAtlasDistricts(group: THREE.Group) {
  for (const district of atlasDistricts) {
    const source = atlasDistrictSources[district.entry](true)
    source.scale.setScalar(district.scale)
    source.rotation.y = district.turn ?? 0
    source.position.copy(worldPoint(district.center, districtFoundation(district) + 0.035))
    source.userData.completeAtlasDistrict = district.entry
    const entries = district.entry === '23' ? ['23', '72'] : [district.entry]
    group.add(markAtlasModel(source, ...entries), accessPath(district))
  }
}
