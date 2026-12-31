import * as THREE from 'three'
import { masadoraTrailTrees } from '../masadoraApproach'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { worldPoint } from './terrainSurface'

const foliage = ['#546944', '#4d6244', '#718355']
const stone = ['#c5b29d', '#a28f87', '#d2bb9c', '#aa958a'].map((color) => new THREE.Color(color))

function vergePaving() {
  const vertices: number[] = []
  const colors: number[] = []
  for (let row = 0; row < 11; row++) {
    const x = 125.75 + row * 0.39
    const y = 325.46 - 0.075 * row
    for (let side = 0; side < 3; side++) {
      if (row < 3 && side !== 1) continue
      const z = y + (side - 1) * 0.41
      const corners = [
        [0, 0],
        [0, 0.38],
        [0.365, 0.38],
        [0.365, 0],
      ]
      const color = stone[(row + side * 2) % stone.length]
      for (const index of [0, 1, 2, 0, 2, 3]) {
        const [dx, dz] = corners[index]
        const vertex = worldPoint({ x: x + dx, y: z + dz })
        vertices.push(vertex.x, vertex.y + 0.037, vertex.z)
        colors.push(color.r, color.g, color.b)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const paving = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }),
  )
  paving.receiveShadow = true
  return paving
}

export function buildMasadoraTrailScenery() {
  const kit = atlasKit()
  kit.root.name = 'Lisière et premières dalles de Masadora'
  kit.root.add(vergePaving())
  for (const [index, { center, height }] of masadoraTrailTrees.entries()) {
    const base = worldPoint(center)
    kit.tree([base.x, base.y - 0.03, base.z], height, foliage[index])
    kit.ovoid('#746c51', [0.44, 0.23, 0.31], {
      at: [base.x + 0.5, base.y - 0.02, base.z + 0.18],
      angular: true,
    })
  }
  return kit.root
}
