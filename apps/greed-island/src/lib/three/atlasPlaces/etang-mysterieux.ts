import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

const waterY = 0.32
const origin = [0, 0, 0] as const
const outline = Array.from({ length: 60 }, (_, index) => {
  const angle = (index / 60) * Math.PI * 2
  const radius = 1 + 0.12 * Math.sin(3 * angle) + 0.05 * Math.cos(5 * angle + 0.4)
  return new THREE.Vector2(5.3 * radius * Math.cos(angle), -3.8 * radius * Math.sin(angle))
})

function contour(scale: number) {
  return outline.map((point) => point.clone().multiplyScalar(scale))
}

function surface(scale: number) {
  return new THREE.ShapeGeometry(new THREE.Shape(contour(scale))).rotateX(-Math.PI / 2)
}

function bank({
  innerScale,
  innerY,
  outerScale,
  outerY,
}: {
  innerScale: number
  innerY: number
  outerScale: number
  outerY: number
}) {
  const positions = outline.flatMap(({ x, y }) => [
    x * innerScale,
    innerY,
    -y * innerScale,
    x * outerScale,
    outerY,
    -y * outerScale,
  ])
  const indices = outline.flatMap((_, index) => {
    const first = index * 2
    const next = ((index + 1) % outline.length) * 2
    return [first, next, first + 1, first + 1, next, next + 1]
  })
  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function fish({
  color,
  fins,
  length,
  width,
  tailWidth,
  angular,
}: {
  color: string
  fins: string
  length: number
  width: number
  tailWidth: number
  angular: boolean
}) {
  const { root, mesh, ovoid } = atlasKit()
  const tail = new THREE.Shape()
    .moveTo(-0.74, 0)
    .lineTo(-1.36, tailWidth)
    .lineTo(-1.19, 0)
    .lineTo(-1.36, -tailWidth)
    .closePath()
  mesh('nageoire caudale', () => new THREE.ShapeGeometry(tail).rotateX(-Math.PI / 2), {
    color: fins,
    at: origin,
  })
  ovoid(color, [length, 0.14, width], { at: [0.08, 0, 0], angular })
  for (const side of [-1, 1]) {
    const fin = ovoid(fins, [0.34, 0.034, 0.11], { at: [-0.16, 0, side * width], angular })
    fin.rotation.y = side * 0.78
    ovoid('#162929', [0.057, 0.035, 0.047], { at: [length * 0.64, 0.09, side * width * 0.52] })
  }
  return root
}

export function build(): THREE.Group {
  const { root, mesh, ovoid } = atlasKit()
  root.name = 'Étang mystérieux · maquette conceptuelle'

  mesh(
    'socle',
    () =>
      new THREE.ExtrudeGeometry(new THREE.Shape(contour(1.3)), {
        depth: 0.56,
        bevelEnabled: false,
      })
        .rotateX(-Math.PI / 2)
        .translate(0, -0.91, 0),
    { color: '#534b45', at: origin },
  )
  mesh(
    'talus extérieur',
    () => bank({ innerScale: 1.16, innerY: 0.53, outerScale: 1.3, outerY: -0.35 }),
    { color: '#686551', at: origin },
  )
  mesh('rive', () => bank({ innerScale: 1, innerY: waterY, outerScale: 1.16, outerY: 0.53 }), {
    color: '#9c9670',
    at: origin,
  })
  mesh(
    'rive immergée',
    () => bank({ innerScale: 0.82, innerY: -0.34, outerScale: 1, outerY: waterY }),
    { color: '#56958a', at: origin },
  )
  mesh('fond', () => surface(0.82), { color: '#286a75', at: [0, -0.34, 0] })

  const water = mesh('eau', () => surface(1), { color: '#58b6ad', at: [0, waterY, 0] })
  water.material.transparent = true
  water.material.opacity = 0.31
  water.material.depthWrite = false
  water.material.roughness = 0.32

  for (const [x, z, width, height] of [
    [-4.6, -2.35, 0.72, 0.39],
    [-3.9, -2.85, 0.56, 0.27],
    [2.4, -3.74, 0.53, 0.24],
    [4.1, -2.64, 0.47, 0.26],
    [4.99, -1.02, 0.68, 0.33],
    [-4.8, 1.04, 0.46, 0.24],
    [-2.7, 3.34, 0.49, 0.23],
  ]) {
    ovoid('#858373', [width, height, width * 0.65], {
      at: [x, 0.42, z],
      angular: true,
    }).rotation.y = x
  }

  const slender = fish({
    color: '#edb46b',
    fins: '#cc764b',
    length: 0.87,
    width: 0.24,
    tailWidth: 0.32,
    angular: false,
  })
  slender.position.set(-2.35, -0.01, 0.76)
  slender.rotation.y = -0.51
  const wide = fish({
    color: '#d3bddc',
    fins: '#9e76ae',
    length: 0.86,
    width: 0.48,
    tailWidth: 0.34,
    angular: true,
  })
  wide.position.set(1.82, 0.02, -1.3)
  wide.rotation.y = 2.85
  const long = fish({
    color: '#a8d7b6',
    fins: '#6cba93',
    length: 1.1,
    width: 0.3,
    tailWidth: 0.19,
    angular: false,
  })
  long.position.set(0.65, -0.04, 1.77)
  long.rotation.y = 1.57
  root.add(slender, wide, long)

  const rippleMaterial = new THREE.LineBasicMaterial({ color: '#b0e2d5' })
  for (const [x, z, radius, start, end] of [
    [-2.65, -1.7, 0.74, 0.35, 2.68],
    [-2.65, -1.7, 1.02, 0.61, 2.22],
    [2.53, 0.98, 0.64, 3.24, 5.7],
    [2.53, 0.98, 0.91, 3.63, 5.32],
  ]) {
    const arc = new THREE.EllipseCurve(x, z, radius, radius * 0.65, start, end)
    const points = arc.getPoints(12).map(({ x, y }) => new THREE.Vector3(x, waterY + 0.01, y))
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), rippleMaterial))
  }
  return root
}
