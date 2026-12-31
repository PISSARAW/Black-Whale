import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

const origin = [0, 0, 0] as const
const waterY = 0.13
const waterCenter = [-0.32, 0, -0.18] as const
const segments = 48

function contour(width: number, depth: number, height: (angle: number) => number) {
  return Array.from({ length: segments }, (_, index) => {
    const angle = (index * Math.PI * 2) / segments
    const irregularity = 1 + 0.09 * Math.sin(3 * angle) + 0.04 * Math.cos(5 * angle + 0.6)
    return new THREE.Vector3(
      waterCenter[0] + width * irregularity * Math.cos(angle),
      height(angle),
      waterCenter[2] + depth * irregularity * Math.sin(angle),
    )
  })
}

function band(inner: THREE.Vector3[], outer: THREE.Vector3[]) {
  const positions = inner.flatMap(({ x, y, z }, index) => [
    x,
    y,
    z,
    outer[index].x,
    outer[index].y,
    outer[index].z,
  ])
  const indices = inner.flatMap((_, index) => {
    const a = index * 2
    const b = ((index + 1) % inner.length) * 2
    return [a, b, a + 1, a + 1, b, b + 1]
  })
  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function outline(points: THREE.Vector3[]) {
  return new THREE.Shape(points.map(({ x, z }) => new THREE.Vector2(x, -z)))
}

export function build(): THREE.Group {
  const { root, mesh, ovoid, tube } = atlasKit()
  root.name = 'Source qui produit de l’alcool · maquette conceptuelle'

  const innerWater = contour(1.95, 1.15, () => waterY)
  const waterEdge = contour(2.62, 1.67, () => waterY)
  const bank = contour(3.13, 2.13, (angle) => 0.4 - 0.13 * Math.sin(angle))
  const meadow = contour(4.5, 3.19, (angle) => 0.42 - 0.08 * Math.sin(angle))
  const edge = contour(4.9, 3.5, () => 0.04)

  mesh(
    'socle',
    () =>
      new THREE.ExtrudeGeometry(outline(edge), {
        depth: 0.61,
        bevelEnabled: false,
      })
        .rotateX(-Math.PI / 2)
        .translate(0, -0.57, 0),
    { color: '#514a3e', at: origin },
  )
  mesh('bord du terrain', () => band(meadow, edge), { color: '#6a6b4c', at: origin })
  mesh('prairie', () => band(bank, meadow), { color: '#7d865b', at: origin })
  mesh('rive humide', () => band(waterEdge, bank), { color: '#9c9076', at: origin })
  mesh('eau peu profonde', () => band(innerWater, waterEdge), { color: '#59a9a0', at: origin })
  mesh(
    'eau de la source',
    () => new THREE.ShapeGeometry(outline(innerWater)).rotateX(-Math.PI / 2),
    { color: '#347f81', at: [0, waterY, 0] },
  )

  for (const [index, [x, z, width, height, depth]] of [
    [-1.46, -1.68, 0.94, 0.67, 0.65],
    [-2.46, -1.13, 0.72, 0.44, 0.68],
    [-0.58, -1.99, 0.65, 0.51, 0.63],
    [-2.78, -0.03, 0.56, 0.32, 0.52],
    [1.84, -1.38, 0.66, 0.39, 0.44],
    [2.41, -0.44, 0.53, 0.34, 0.35],
    [-2.17, 1.05, 0.46, 0.22, 0.44],
    [-1.07, 1.6, 0.43, 0.17, 0.26],
  ].entries()) {
    const stone = ['#7d7569', '#8e8578', '#aaa090'][index % 3]
    ovoid(stone, [width, height, depth], {
      at: [x, 0.25 + height * 0.36, z],
      angular: true,
    }).rotation.y = index * 0.59
  }

  for (const [radius, thickness] of [
    [0.35, 0.024],
    [0.56, 0.018],
    [0.8, 0.014],
  ]) {
    const ripple = mesh(
      `ride-${radius}`,
      () => new THREE.TorusGeometry(radius, thickness, 5, 32, Math.PI * 1.26),
      { color: '#a2d4c6', at: [-1.3, waterY + 0.008, -0.91] },
    )
    ripple.rotation.x = -Math.PI / 2
    ripple.scale.y = 0.66
  }

  // Corolles volontairement grises. La couleur et l’espèce restent inconnues.
  for (const [cx, cy, cz] of [
    [-3.02, 0.25, 0.82],
    [-1.88, 0.18, 1.73],
    [-0.52, 0.16, 1.99],
    [2.36, 0.29, 0.78],
    [2.55, 0.37, -1.12],
    [0.7, 0.41, -1.95],
  ]) {
    for (let stem = 0; stem < 4; stem++) {
      const angle = stem * 2.4 + cx
      const x = cx + Math.cos(angle) * (0.12 + stem * 0.04)
      const z = cz + Math.sin(angle) * (0.12 + stem * 0.04)
      const height = 0.35 + stem * 0.11
      tube({
        color: '#546445',
        top: 0.022,
        bottom: 0.024,
        height,
        at: [x, cy + height / 2, z],
        sides: 6,
      })
      const leaf = ovoid('#64784e', [0.12, 0.034, 0.063], { at: [x + 0.08, cy + height * 0.47, z] })
      leaf.rotation.z = 0.41
      leaf.rotation.y = angle
      const bloomY = cy + height
      for (let petal = 0; petal < 5; petal++) {
        const turn = angle + (petal * Math.PI * 2) / 5
        const bloom = ovoid('#c6c6c6', [0.092, 0.033, 0.052], {
          at: [x + Math.cos(turn) * 0.083, bloomY, z + Math.sin(turn) * 0.083],
        })
        bloom.rotation.y = -turn
      }
      ovoid('#929292', [0.049, 0.033, 0.049], { at: [x, bloomY + 0.025, z] })
    }
  }

  // Une petite coupe ouverte marque le prélèvement au bord de l’eau.
  ovoid('#867d6e', [0.49, 0.14, 0.34], { at: [0.97, 0.25, 1.39], angular: true })
  mesh(
    'coupe de prélèvement',
    () =>
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(0.13, 0),
          new THREE.Vector2(0.17, 0.06),
          new THREE.Vector2(0.21, 0.22),
          new THREE.Vector2(0.18, 0.22),
          new THREE.Vector2(0.14, 0.07),
          new THREE.Vector2(0, 0.045),
        ],
        20,
      ),
    { color: '#b99876', at: [1, 0.36, 1.39] },
  )

  return root
}
