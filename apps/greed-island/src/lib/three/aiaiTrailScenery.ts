import * as THREE from 'three'
import { aiaiTrailTrees } from '../aiaiPromenade'
import { aiaiPromenadeGate, aspect } from '@black-whale/island-kit/geography'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { worldPoint } from './terrainSurface'

const foliage = ['#586c43', '#6f7a4c', '#687e54', '#536749']
const stone = ['#c5a58e', '#d2ad98', '#b48f7d', '#dbb59e'].map((color) => new THREE.Color(color))

function paving() {
  const { x, y } = aiaiPromenadeGate
  const vertices: number[] = []
  const colors: number[] = []
  for (let row = 0; row < 12; row++) {
    const z = y + row * 0.43
    const width = 0.74 - Math.max(0, row - 6) * 0.043
    for (let column = -2; column < 2; column++) {
      if (row > 8 && (column === -2 || column === 1)) continue
      const left = x + column * width + (row % 2 ? 0.05 : -0.05)
      const corners = [
        [0.015, 0],
        [0.015, 0.396],
        [width - 0.015, 0.396],
        [width - 0.015, 0],
      ]
      const color = stone[(row + column + 2) % stone.length]
      for (const index of [0, 1, 2, 0, 2, 3]) {
        const [dx, dz] = corners[index]
        const vertex = worldPoint({ x: left + dx, y: z + dz })
        vertices.push(vertex.x, vertex.y + 0.038, vertex.z)
        colors.push(color.r, color.g, color.b)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const slabs = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
  )
  slabs.receiveShadow = true
  return slabs
}

export function buildAiaiTrailScenery() {
  const kit = atlasKit()
  kit.root.name = 'Talus et dalles de la promenade d’Aiai'
  kit.root.add(paving())
  for (const [index, { center, height }] of aiaiTrailTrees.entries()) {
    const base = worldPoint(center)
    kit.tree([base.x, base.y - 0.025, base.z], height, foliage[index % foliage.length])
    kit.ovoid('#92816a', [0.34, 0.19, 0.26], {
      at: [base.x + 0.38, base.y + 0.03, base.z - 0.27],
      angular: true,
    })
  }
  for (const side of [-1, 1]) {
    for (let index = 0; index < 3; index++) {
      const p = worldPoint({
        x: aiaiPromenadeGate.x + side * 1.65,
        y: 501.9 + index * 0.53 * aspect,
      })
      kit.ovoid('#967d73', [0.24, 0.17, 0.29], { at: [p.x, p.y + 0.05, p.z], angular: true })
    }
  }
  return kit.root
}
