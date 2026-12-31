import * as THREE from 'three'
import type { Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import type { Building } from '../worldBuildings'
import { buildingFoundationHeight, groundHeight } from './terrainSurface'

const pavingMaterial = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.96,
  side: THREE.DoubleSide,
})
const pavingColors = ['#b2a898', '#b9ae9e', '#aba497'].map((color) => new THREE.Color(color))

export function pavedApproach(
  site: Building,
  road: THREE.Curve<THREE.Vector2>,
  palette = pavingColors,
) {
  return groundPaving({ center: site.center, base: buildingFoundationHeight(site) }, road, palette)
}

export function groundPaving(
  { center, base }: { center: Point; base: number },
  road: THREE.Curve<THREE.Vector2>,
  palette = pavingColors,
) {
  const count = Math.ceil(road.getLength() / 0.48)
  const positions: number[] = []
  const indices: number[] = []
  const colors: number[] = []
  const geometry = new THREE.BufferGeometry()
  for (let row = 0; row < count; row++) {
    for (const column of [-1, 0, 1]) {
      const first = positions.length / 3
      const color = palette[(row + column + 1) % palette.length]
      for (const [edge, end] of [
        [-1, 0.01],
        [1, 0.01],
        [1, 0.985],
        [-1, 0.985],
      ]) {
        const t = (row + end) / count
        const { x, y } = road.getPointAt(t)
        const tangent = road.getTangentAt(t)
        const side = column * 0.49 + edge * 0.235
        const px = x + tangent.y * side
        const pz = y - tangent.x * side
        const height = groundHeight(offset(center, px, pz)) - base
        positions.push(px, height + 0.028, pz)
        colors.push(color.r, color.g, color.b)
      }
      indices.push(first, first + 2, first + 1, first, first + 3, first + 2)
    }
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const paving = new THREE.Mesh(geometry, pavingMaterial)
  paving.receiveShadow = true
  return paving
}
