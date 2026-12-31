import type { Point } from '@black-whale/island-kit/geography'
import { limeiroTrailCart } from '../limeiroApproach'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { worldPoint } from './terrainSurface'

function cart(point: Point) {
  const kit = atlasKit()
  kit.root.position.copy(worldPoint(point))
  kit.root.rotation.y = -0.19
  const wood = '#85664c'
  for (const side of [-1, 1]) {
    kit.tube({
      color: '#504331',
      top: 0.31,
      bottom: 0.31,
      height: 0.075,
      at: [side * 0.59, 0.29, -0.15],
      sides: 12,
    }).rotation.z = Math.PI / 2
    kit.tube({
      color: '#ac8760',
      top: 0.23,
      bottom: 0.23,
      height: 0.081,
      at: [side * 0.6, 0.29, -0.15],
      sides: 12,
    }).rotation.z = Math.PI / 2
    kit.box(wood, [0.09, 0.22, 1.33], [side * 0.51, 0.52, 0])
    kit.box(wood, [0.08, 0.07, 0.95], [side * 0.34, 0.31, 1.04]).rotation.x = 0.15
  }
  kit.box('#735844', [1.01, 0.11, 1.36], [0, 0.42, 0])
  kit.box(wood, [1.01, 0.21, 0.08], [0, 0.54, -0.64])
  kit.ovoid('#b79e75', [0.29, 0.19, 0.37], { at: [-0.16, 0.6, -0.11] })
  kit.ovoid('#9c8868', [0.24, 0.16, 0.23], { at: [0.2, 0.57, -0.39] })
  return kit.root
}

export function buildLimeiroTrailScenery() {
  const kit = atlasKit()
  kit.root.name = 'Pieux et chariot de la ville basse de Limeiro'
  kit.root.add(cart(limeiroTrailCart.center))
  const verge = [
    { x: 186.6, y: 203.25 },
    { x: 187.25, y: 201 },
    { x: 187.1, y: 198.35 },
    { x: 185.5, y: 194.7 },
    { x: 183, y: 191.3 },
    { x: 182.3, y: 188.85 },
    { x: 182.35, y: 186.2 },
  ]
  for (const [index, point] of verge.entries()) {
    const base = worldPoint(point)
    const height = 0.53 + 0.11 * Math.sin(index * 1.9)
    kit.box(
      '#736047',
      [0.16, height, 0.16],
      [base.x, base.y + height / 2 - 0.045, base.z],
    ).rotation.z = 0.09 * Math.cos(index)
    kit.ovoid('#a69c83', [0.27, 0.15, 0.22], {
      at: [base.x - 0.23, base.y + 0.03, base.z + 0.18],
      angular: true,
    })
  }
  return kit.root
}

export function buildLimeiroWestTrailScenery() {
  const kit = atlasKit()
  kit.root.name = 'Muret du chemin ouest de Limeiro'
  const shades = ['#b2a28a', '#bda88e', '#9d8b72']
  for (let index = 0; index < 12; index++) {
    const base = worldPoint({ x: 173.8 + index * 0.41, y: 188.45 + 0.21 * Math.sin(index * 0.56) })
    const height = 0.29 + 0.065 * Math.cos(index * 1.6)
    kit.box(
      shades[index % shades.length],
      [0.43, height, 0.55],
      [base.x, base.y + height * 0.34, base.z],
    ).rotation.y = 0.11 * Math.sin(index * 0.7)
    kit.box('#c3b39b', [0.42, 0.092, 0.61], [base.x, base.y + height * 0.87, base.z])
  }
  for (const [index, point] of [
    { x: 171.35, y: 187.7 },
    { x: 177.7, y: 189.4 },
    { x: 182.3, y: 186.15 },
  ].entries()) {
    const base = worldPoint(point)
    kit.ovoid(shades[index], [0.36, 0.18, 0.23], {
      at: [base.x, base.y + 0.04, base.z],
      angular: true,
    })
    kit.ovoid('#697353', [0.3, 0.18, 0.24], {
      at: [base.x + 0.29, base.y + 0.09, base.z - 0.21],
      angular: true,
    })
  }
  return kit.root
}
