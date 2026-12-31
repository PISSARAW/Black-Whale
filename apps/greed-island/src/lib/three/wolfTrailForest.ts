import * as THREE from 'three'
import { offset } from '@black-whale/island-kit/placeLayout'
import { wolfTrailTrees } from '../wolfTrailTrees'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { worldPoint } from './terrainSurface'

type Kit = ReturnType<typeof atlasKit>
type Tree = (typeof wolfTrailTrees)[number]

const up = new THREE.Vector3(0, 1, 0)
const bark = '#514537'
const leaves = ['#344b38', '#3c533d', '#445942', '#4b6348']

function addRoots(kit: Kit, { center, radius }: Tree, index: number) {
  const foot = worldPoint(center)
  for (let side = 0; side < 4; side++) {
    const angle = (side * Math.PI) / 2 + index * 0.78
    const spread = radius * (2.43 + (side % 2) * 0.65)
    const x = Math.sin(angle) * spread
    const z = Math.cos(angle) * spread
    const start = new THREE.Vector3(x * 0.15, radius * 0.78, z * 0.15)
    const tip = worldPoint(offset(center, x, z)).sub(foot)
    tip.y -= 0.025
    const mid = start.clone().lerp(tip, 0.52)
    kit
      .tube({
        color: bark,
        top: radius * 0.28,
        bottom: 0.023,
        height: start.distanceTo(tip),
        at: mid.toArray(),
        sides: 6,
      })
      .quaternion.setFromUnitVectors(up, start.sub(tip).normalize())
  }
}

function forestTree(tree: Tree, index: number) {
  const kit = atlasKit()
  const { center, radius, height } = tree
  kit.root.position.copy(worldPoint(center))
  kit.tube({
    color: bark,
    top: radius * 0.73,
    bottom: radius * 1.36,
    height: height * 0.18,
    at: [0, height * 0.075, 0],
    sides: 8,
  })
  const trunk = kit.tube({
    color: bark,
    top: radius * 0.44,
    bottom: radius * 0.82,
    height: height * 0.7,
    at: [0, height * 0.47, 0],
    sides: 8,
  })
  trunk.rotation.z = Math.sin(index * 2.45) * 0.048
  trunk.castShadow = true
  addRoots(kit, tree, index)
  for (let tier = 0; tier < 3; tier++) {
    const angle = index * 1.72 + tier * 2.07
    const span = height * (0.28 - tier * 0.035)
    const crown = kit.ovoid(
      leaves[(index + tier) % leaves.length],
      [span, height * 0.145, span * 0.84],
      {
        at: [Math.sin(angle) * 0.76, height * (0.68 + tier * 0.11), Math.cos(angle) * 0.72],
        angular: true,
      },
    )
    crown.rotation.y = angle
    crown.castShadow = true
  }
  return kit.root
}

export function buildWolfTrailForest() {
  const woods = new THREE.Group()
  woods.name = 'Sous-bois du sentier de Masadora au port'
  for (const [index, tree] of wolfTrailTrees.entries()) woods.add(forestTree(tree, index))
  return woods
}
