import * as THREE from 'three'
import { shisoMarketGate } from '@black-whale/island-kit/geography'
import { shisoMarketPier, shisoMarketPosts } from '../shisoTrailEntry'
import { offset } from '@black-whale/island-kit/placeLayout'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { groundPaving } from './pavedApproach'
import { groundHeight, seededRandom, worldPoint } from './terrainSurface'

type Kit = ReturnType<typeof atlasKit>

function marketBanner(kit: Kit, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 144
  const lettering = canvas.getContext('2d')
  if (!lettering) return
  lettering.fillStyle = '#e0c397'
  lettering.fillRect(0, 0, canvas.width, canvas.height)
  lettering.fillStyle = '#935747'
  lettering.fillRect(0, 10, 512, 8)
  lettering.fillRect(0, 125, 512, 8)
  lettering.fillStyle = '#543e34'
  lettering.font = 'bold 65px Georgia, serif'
  lettering.textAlign = 'center'
  lettering.textBaseline = 'middle'
  lettering.fillText('ANTOKIBA', 256, 72)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(2.02, 0.57, 14, 3),
    new THREE.MeshStandardMaterial({ map: texture, side: THREE.DoubleSide, roughness: 0.95 }),
  )
  const vertices = cloth.geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    vertices.setZ(i, Math.cos(x * 7.8) * 0.034)
    vertices.setY(i, vertices.getY(i) + x * x * 0.085)
  }
  cloth.geometry.computeVertexNormals()
  cloth.position.y = height
  kit.root.add(cloth)
}

function marketGate(kit: Kit, base: number) {
  const { width, depth } = shisoMarketPier
  const levels = shisoMarketPosts.map((point) => groundHeight(point) - base)
  const top = Math.max(...levels) + shisoMarketPier.height
  for (const [index, point] of shisoMarketPosts.entries()) {
    const x = point.x - shisoMarketGate.x
    const y = levels[index]
    for (let row = 0; row < 3; row++) {
      const color = ['#9b8a76', '#b4a189', '#ab967d'][row]
      kit.box(color, [width, 0.21, depth], [x, y + 0.04 + row * 0.222, 0])
    }
    const length = top - y - 0.56
    kit.box('#664c3d', [0.23, length, 0.24], [x, top - length / 2, 0])
    kit.box('#45382e', [0.28, 0.095, 0.29], [x, top, 0])
  }
  kit.box('#694d3f', [2.67, 0.17, 0.22], [0, top - 0.015, 0])
  marketBanner(kit, top - 0.41)
}

function prairieEdges(kit: Kit, base: number) {
  const random = seededRandom(12961)
  for (const [x, z] of [
    [8.9, 6.65],
    [6.8, 8.67],
    [4.5, 6.2],
    [3.1, 8.7],
    [1.4, 5.2],
  ]) {
    for (let tuft = 0; tuft < 5; tuft++) {
      const px = x + (random() - 0.5) * 0.85
      const pz = z + (random() - 0.5) * 0.98
      const y = groundHeight(offset(shisoMarketGate, px, pz)) - base
      const height = 0.16 + random() * 0.28
      kit.tube({
        color: '#657749',
        top: 0.005,
        bottom: 0.023,
        height,
        at: [px, y + height * 0.43, pz],
        sides: 4,
      }).rotation.z = (random() - 0.5) * 0.29
      kit.ovoid(tuft % 2 ? '#f0d7a2' : '#cda888', [0.038, 0.022, 0.036], {
        at: [px, y + height, pz],
      })
    }
  }
}

export function buildShisoTrailArrival() {
  const kit = atlasKit()
  const base = groundHeight(shisoMarketGate)
  kit.root.position.copy(worldPoint(shisoMarketGate, base))
  kit.root.name = 'Arrivée de la prairie dans les rues d’Antokiba'
  marketGate(kit, base)
  prairieEdges(kit, base)
  const street = new THREE.CubicBezierCurve(
    new THREE.Vector2(-0.74, 0.94),
    new THREE.Vector2(-0.18, 0.18),
    new THREE.Vector2(0.82, -2.95),
    new THREE.Vector2(1.15, -4.7),
  )
  kit.root.add(groundPaving({ center: shisoMarketGate, base }, street))
  return kit.root
}
