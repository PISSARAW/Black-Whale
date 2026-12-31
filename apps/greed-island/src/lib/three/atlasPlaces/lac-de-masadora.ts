import * as THREE from 'three'
import { lake } from '@black-whale/island-kit/geography'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

// Manga, ch. 134 p. 117. Les points suivent le contour utilisé par geography.ts.
const shore = lake.map(([x, y]) => new THREE.Vector2((x - 369) * 0.72, (y - 539) * 0.72))

const underlay = [
  [-25, -24],
  [17, -23],
  [24, -16],
  [25, 16],
  [19, 24],
  [-20, 25],
  [-26, 19],
  [-27, -16],
].map(([x, z]) => new THREE.Vector2(x, z))

function horizontal(points: THREE.Vector2[], hole?: THREE.Vector2[]) {
  const shape = new THREE.Shape(points.map(({ x, y }) => new THREE.Vector2(x, -y)))
  if (hole) shape.holes.push(new THREE.Path(hole.map(({ x, y }) => new THREE.Vector2(x, -y))))
  return new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2)
}

function ring({
  inner,
  outer,
  innerY,
  outerY,
}: {
  inner: THREE.Vector2[]
  outer: THREE.Vector2[]
  innerY: number
  outerY: number
}) {
  const positions = inner.flatMap(({ x, y }, index) => [
    x,
    innerY,
    y,
    outer[index].x,
    outerY,
    outer[index].y,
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

export function build(onTerrain = false): THREE.Group {
  const { root, mesh, ovoid } = atlasKit()
  root.name = 'Lac de Masadora · contour du chapitre 134'
  const bank = shore.map((point) => point.clone().multiplyScalar(1.11))
  const shallows = shore.map((point) => point.clone().multiplyScalar(0.9))
  const deepWater = shore.map((point) => point.clone().multiplyScalar(0.73))
  const origin = [0, 0, 0] as const
  const grass = '#748950'
  if (!onTerrain) {
    mesh(
      'talus',
      () => {
        const shape = new THREE.Shape(underlay.map(({ x, y }) => new THREE.Vector2(x, -y)))
        return new THREE.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: false })
          .rotateX(-Math.PI / 2)
          .translate(0, -1.7, 0)
      },
      { color: '#716449', at: origin },
    )
    mesh('pré', () => horizontal(underlay, bank), { color: grass, at: origin })
    mesh('berge', () => ring({ inner: shore, outer: bank, innerY: -0.24, outerY: 0 }), {
      color: '#d2bc85',
      at: origin,
    })
    mesh('liseré', () => horizontal(shore, shallows), { color: '#81cdb9', at: [0, -0.24, 0] })
    mesh('eau peu profonde', () => horizontal(shallows, deepWater), {
      color: '#51b8b2',
      at: [0, -0.24, 0],
    })
    mesh('eau intérieure', () => horizontal(deepWater), { color: '#31979f', at: [0, -0.24, 0] })
  }

  // Le passage nord-ouest est attesté. La sinuosité et les cotes sont interprétées.
  const path = new THREE.CatmullRomCurve3(
    [
      [-16, 24],
      [-18, 12],
      [-19, 3],
      [-19.5, -8],
      [-15.5, -17],
      [-20, -20],
      [-25, -19],
    ].map(([x, z]) => new THREE.Vector3(x, 0.025, z)),
  )
  const trail = path.getPoints(32)
  const pathShape = trail.map((point, index) => {
    const direction = path.getTangent(index / (trail.length - 1))
    return new THREE.Vector2(point.x - direction.z * 0.92, point.z + direction.x * 0.92)
  })
  for (let index = trail.length - 1; index >= 0; index--) {
    const direction = path.getTangent(index / (trail.length - 1))
    pathShape.push(
      new THREE.Vector2(trail[index].x + direction.z * 0.92, trail[index].z - direction.x * 0.92),
    )
  }
  mesh('sentier nord-ouest', () => horizontal(pathShape), { color: '#c9ae76', at: [0, 0.025, 0] })
  for (const [index, [x, z]] of [
    [-22, 14],
    [-21, 8],
    [-23, 1],
    [-22, -9],
    [-24, -13],
    [-11, -18],
    [3, -18],
    [16, -14],
    [19, -6],
    [21, 4],
    [19, 15],
    [12, 20],
    [3, 21],
    [-10, 20],
  ].entries()) {
    ovoid(index % 3 ? '#5d784a' : '#8c9f63', [1.32, 0.46, 0.85], {
      at: [x, 0.16, z],
      angular: true,
    })
    ovoid('#a99d7e', [0.63, 0.21, 0.38], { at: [x + 0.9, 0.08, z - 0.7], angular: true })
  }

  const ripples = [-7, -4, 0, 3, 6, 9].flatMap((z, index) => {
    const x = -6 + 2.15 * index
    return [
      x,
      -0.22,
      z,
      x + 3.2,
      -0.22,
      z - 0.14,
      x - 1.8,
      -0.22,
      z + 0.75,
      x - 0.35,
      -0.22,
      z + 0.71,
    ]
  })
  root.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute(
        'position',
        new THREE.Float32BufferAttribute(ripples, 3),
      ),
      new THREE.LineBasicMaterial({ color: '#b2ded3', transparent: true, opacity: 0.6 }),
    ),
  )
  return root
}
