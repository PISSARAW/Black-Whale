import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { buildTower } from './shiso'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

function groundHeight(x: number, z: number) {
  const meadow = 0.28 + 0.23 * Math.sin(x * 0.32 - z * 0.39) + 0.15 * Math.cos(z * 0.64)
  const ridge = THREE.MathUtils.smoothstep(-z, 6, 14)
  return meadow + ridge * (1.13 + 0.58 * Math.cos(x * 0.31) + 0.43 * Math.sin(x * 0.53))
}

function field() {
  const segments = 56
  const rings = 15
  const positions = [0, groundHeight(0, 0), 0]
  const lightGrass = new THREE.Color('#a5a36d')
  const darkGrass = new THREE.Color('#5b754b')
  const distantGrass = new THREE.Color('#676f89')
  const earth = new THREE.Color('#656154')
  const tint = new THREE.Color()
  const colors = darkGrass.clone().lerp(lightGrass, 0.56).toArray()
  const indices: number[] = []

  for (let ring = 1; ring <= rings + 1; ring++) {
    const radius = Math.min(ring, rings) / rings
    const skirt = ring > rings
    for (let step = 0; step < segments; step++) {
      const bearing = (step / segments) * Math.PI * 2
      const edge = 1 + 0.025 * Math.sin(bearing * 5 + 0.6) + 0.013 * Math.cos(bearing * 9)
      const x = Math.cos(bearing) * radius * edge * 17
      const z = Math.sin(bearing) * radius * edge * 14
      const patch = 0.56 + 0.22 * Math.sin(z * 0.94 + x * 0.28) + 0.13 * Math.cos(x * 1.38 - z)
      tint.copy(darkGrass).lerp(lightGrass, patch)
      tint.lerp(distantGrass, THREE.MathUtils.smoothstep(-z, 7, 13) * 0.8)
      positions.push(x, skirt ? -0.5 : groundHeight(x, z), z)
      colors.push(...(skirt ? earth : tint).toArray())

      const outer = 1 + (ring - 1) * segments
      const next = (step + 1) % segments
      if (ring === 1) {
        indices.push(0, outer + next, outer + step)
      } else {
        const inner = outer - segments
        indices.push(inner + step, inner + next, outer + step)
        indices.push(inner + next, outer + next, outer + step)
      }
    }
  }

  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    .setIndex(indices)
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  mesh.name = 'Prairie et crêtes lointaines'
  mesh.receiveShadow = true
  return mesh
}

const ledgeCenter = [4.1, 4.31, 5.2] as const
const ledgeRim: Point[] = [
  [9.18, 4.21, 5.6],
  [8.52, 4.42, 7.24],
  [6.41, 4.46, 8.19],
  [4.54, 4.6, 8.67],
  [2.83, 4.41, 8.21],
  [1.32, 4.32, 8.34],
  [-0.28, 4.34, 7.22],
  [-0.98, 4.19, 5.86],
  [-0.68, 4.28, 4.23],
  [0.42, 4.37, 3.19],
  [1.45, 4.31, 3.39],
  [2.21, 4.48, 2.48],
  [4.34, 4.39, 2.31],
  [5.26, 4.47, 2.75],
  [7.6, 4.5, 2.98],
  [8.43, 4.29, 4.27],
]

function ledge() {
  const positions: number[] = []
  const colors: number[] = []
  const palette = ['#d4b298', '#c4a391', '#866e79', '#9d8286', '#635966'].map(
    (color) => new THREE.Color(color),
  )
  const moss = new THREE.Color('#6e765b')
  const rings: Point[][] = [
    ledgeRim.map(([x, y, z], index) => [
      THREE.MathUtils.lerp(ledgeCenter[0], x, 0.53),
      (y + ledgeCenter[1]) / 2 + Math.sin(index * 2.65) * 0.13,
      THREE.MathUtils.lerp(ledgeCenter[2], z, 0.5),
    ]),
    ledgeRim,
    ledgeRim.map(([x, y, z], index) => [
      x + Math.sin(index * 1.61) * 0.44,
      y - 0.62 - (index % 4) * 0.26,
      z + Math.cos(index * 2.32) * 0.26,
    ]),
    ledgeRim.map(([x, , z], index) => [
      ledgeCenter[0] + (x - ledgeCenter[0]) * (1.14 + (index % 3) * 0.09),
      0.46 + Math.sin(index * 2.07) * 0.34,
      ledgeCenter[2] + (z - ledgeCenter[2]) * 1.22,
    ]),
    ledgeRim.map(([x, , z]) => [
      ledgeCenter[0] + (x - ledgeCenter[0]) * 1.29,
      -0.27,
      ledgeCenter[2] + (z - ledgeCenter[2]) * 1.29,
    ]),
  ]

  function face(points: readonly Point[], color: THREE.Color, brightness: number) {
    for (const point of points) {
      positions.push(...point)
      colors.push(color.r * brightness, color.g * brightness, color.b * brightness)
    }
  }

  for (let index = 0; index < ledgeRim.length; index++) {
    const next = (index + 1) % ledgeRim.length
    face([ledgeCenter, rings[0][next], rings[0][index]], palette[0], 0.94 + (index % 5) * 0.027)
    for (let layer = 0; layer < rings.length - 1; layer++) {
      const inner = rings[layer]
      const outer = rings[layer + 1]
      const tone = palette[layer + 1]
      const brightness = 0.85 + ((index * 7 + layer) % 9) * 0.043
      face([inner[index], inner[next], outer[index]], tone, brightness)
      face([inner[next], outer[next], outer[index]], layer === 3 ? moss : tone, brightness + 0.06)
    }
  }

  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  mesh.name = 'Replat de roche nue'
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function trees({ tube, ovoid }: Kit) {
  for (const [x, z, height] of [
    [-11.2, 1.2, 1.48],
    [-6.6, 6.7, 1.76],
    [6.1, -6.9, 1.21],
    [10.5, -2.6, 1.57],
    [-4.6, -8.7, 0.92],
  ]) {
    const y = groundHeight(x, z)
    tube({
      color: '#5d5847',
      top: 0.031,
      bottom: 0.093,
      height: height * 0.79,
      at: [x, y + height * 0.39, z],
      sides: 7,
    })
    for (const [offset, rise, color] of [
      [-0.29, 0.75, '#61734b'],
      [0.03, 0.91, '#7b8957'],
      [0.35, 0.73, '#687a4e'],
    ] as const) {
      ovoid(color, [height * 0.34, height * 0.23, height * 0.29], {
        at: [x + offset, y + height * rise, z],
        angular: true,
      })
    }
    ovoid('#a6988c', [0.43, 0.22, 0.29], { at: [x - 0.48, y + 0.08, z + 0.22], angular: true })
    ovoid('#8a827d', [0.24, 0.12, 0.24], { at: [x - 0.89, y + 0.01, z + 0.28], angular: true })
  }
}

function ging({ tube, ovoid, box }: Kit) {
  const x = 2.97
  const y = 4.33
  const z = 3.73
  const coal = '#33313d'
  for (const side of [-1, 1]) {
    box('#332b30', [0.24, 0.2, 0.38], [x + side * 0.19, y + 0.09, z - 0.11])
    tube({
      color: coal,
      top: 0.14,
      bottom: 0.105,
      height: 0.65,
      at: [x + side * 0.17, y + 0.43, z],
      sides: 7,
    }).rotation.z = side * 0.1
  }
  ovoid('#454051', [0.37, 0.48, 0.23], { at: [x, y + 0.99, z], angular: true })
  ovoid('#a98775', [0.16, 0.19, 0.15], { at: [x - 0.045, y + 1.49, z - 0.05], angular: true })
  ovoid('#3b3442', [0.19, 0.16, 0.17], { at: [x - 0.02, y + 1.56, z - 0.027], angular: true })
  ovoid('#555263', [0.14, 0.31, 0.13], {
    at: [x - 0.27, y + 1.11, z - 0.17],
    angular: true,
  }).rotation.x = 0.78
  ovoid('#c6b5a2', [0.14, 0.26, 0.15], {
    at: [x - 0.17, y + 1.16, z - 0.29],
    angular: true,
  }).rotation.z = -0.53
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  const { root, ovoid } = kit
  root.name = 'Promontoire du souvenir de Ging'
  if (!onTerrain) root.add(field())
  root.add(ledge())
  trees(kit)

  ovoid('#b69b8c', [0.91, 0.23, 0.54], { at: [5.6, 4.37, 6.38], angular: true }).rotation.y = 0.61
  ovoid('#aa8c84', [0.6, 0.16, 0.45], { at: [1.42, 4.35, 6.42], angular: true }).rotation.y = 2.21
  ovoid('#cfae98', [0.38, 0.15, 0.33], { at: [7.23, 4.39, 4.12], angular: true })
  ging(kit)
  if (onTerrain) return root

  // Le souvenir établit la ligne de vue, sans fixer le cap ni le raccord au terrain.
  const shiso = buildTower()
  shiso.name = 'Silhouette de Shiso en contrebas'
  shiso.position.set(-9.8, groundHeight(-9.8, -4.65) - 0.17, -4.65)
  shiso.rotation.y = 0.19
  shiso.scale.setScalar(0.255)
  root.add(shiso)

  return root
}
