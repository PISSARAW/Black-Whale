import { bunzenVergeTrees } from '../bunzenApproach'
import type { Point } from '@black-whale/island-kit/geography'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { worldPoint } from './terrainSurface'

const foliage = ['#506c47', '#5b774e', '#687c4e', '#456246']

function vergePlants(kit: ReturnType<typeof atlasKit>, point: Point, index: number) {
  const base = worldPoint(point)
  kit.ovoid('#85755c', [0.39, 0.21, 0.3], { at: [base.x, base.y + 0.045, base.z], angular: true })
  for (const [leaf, direction] of [-1, 0, 1].entries()) {
    const blade = kit.ovoid(
      foliage[(leaf + index) % foliage.length],
      [0.085, 0.23 + leaf * 0.03, 0.09],
      { at: [base.x + direction * 0.145, base.y + 0.17, base.z + 0.31], angular: true },
    )
    blade.rotation.z = direction * -0.56
  }
}

export function buildBunzenTrailScenery() {
  const kit = atlasKit()
  kit.root.name = 'Lisière et seuil des piliers de Bunzen'
  for (const [index, { center, height }] of bunzenVergeTrees.entries()) {
    const base = worldPoint(center)
    kit.tree([base.x, base.y - 0.035, base.z], height, foliage[index])
  }
  const verges = [
    { x: 93.1, y: 246.85 },
    { x: 96.85, y: 245.85 },
    { x: 93.9, y: 242.25 },
    { x: 97.7, y: 240.35 },
    { x: 94.05, y: 238.25 },
    { x: 97.8, y: 237.8 },
  ]
  verges.forEach((point, index) => vergePlants(kit, point, index))
  return kit.root
}
