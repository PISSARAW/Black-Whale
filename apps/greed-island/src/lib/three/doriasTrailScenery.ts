import * as THREE from 'three'
import { doriasTrailTrees } from '../doriasTrailDetails'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { worldPoint } from './terrainSurface'

const foliage = ['#495337', '#5b653d', '#63633c', '#505e41']

export function buildDoriasTrailScenery() {
  const group = new THREE.Group()
  group.name = 'Lisière du chemin des tourelles'
  for (const [index, { center, height }] of doriasTrailTrees.entries()) {
    const kit = atlasKit()
    kit.root.position.copy(worldPoint(center))
    kit.tree([0, -0.02, 0], height, foliage[index % foliage.length])
    for (let root = 0; root < 3; root++) {
      const angle = (root * Math.PI * 2) / 3 + index
      const length = height * (0.13 + root * 0.014)
      const exposed = kit.ovoid('#5a4433', [length, 0.093, 0.128], {
        at: [length * 0.52 * Math.cos(angle), 0.016, -length * 0.52 * Math.sin(angle)],
        angular: true,
      })
      exposed.rotation.y = angle
    }
    kit.ovoid('#857363', [0.26, 0.18, 0.21], { at: [0.42, 0.07, 0.27], angular: true })
    group.add(kit.root)
  }
  return group
}
