import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

const waterY = 0.12
const origin = [0, 0, 0] as const
const segments = 48

function contour(scale: number, height: (angle: number) => number) {
  return Array.from({ length: segments }, (_, index) => {
    const angle = (index / segments) * Math.PI * 2
    const outline = 1 + 0.1 * Math.sin(3 * angle + 0.8) + 0.04 * Math.cos(5 * angle)
    return new THREE.Vector3(
      4.65 * scale * outline * Math.cos(angle),
      height(angle),
      3.2 * scale * outline * Math.sin(angle),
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

function shape(points: THREE.Vector3[]) {
  return new THREE.Shape(points.map(({ x, z }) => new THREE.Vector2(x, -z)))
}

function steam() {
  const geometry = new THREE.SphereGeometry(1, 16, 12)
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 viewNormal;
      varying vec3 viewDirection;

      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        viewNormal = normalMatrix * normal;
        viewDirection = -viewPosition.xyz;
        gl_Position = projectionMatrix * viewPosition;
      }
    `,
    fragmentShader: `
      varying vec3 viewNormal;
      varying vec3 viewDirection;

      void main() {
        float facing = dot(normalize(viewNormal), normalize(viewDirection));
        float opacity = smoothstep(0.0, 1.0, facing) * 0.23;
        gl_FragColor = vec4(0.91, 0.96, 0.93, opacity);
      }
    `,
  })
  const group = new THREE.Group()
  for (const [x, z, lean, height] of [
    [-2.4, -0.75, -0.22, 1.85],
    [0.05, -1.05, 0.36, 2.55],
    [2.28, 0.3, 0.22, 1.45],
  ]) {
    for (let layer = 0; layer < 3; layer++) {
      const puff = new THREE.Mesh(geometry, material)
      const spread = 0.27 + layer * 0.16
      puff.scale.set(spread, height * 0.24, spread * 0.72)
      puff.position.set(x + layer * lean, waterY + height * (0.25 + 0.25 * layer), z - 0.14 * layer)
      puff.rotation.z = -lean
      group.add(puff)
    }
  }
  return group
}

export function build(): THREE.Group {
  const { root, mesh, ovoid } = atlasKit()
  root.name = 'Source thermale pour la peau · maquette conceptuelle'

  // La berge s’abaisse à l’avant jusqu’à l’eau peu profonde.
  const waterEdge = contour(1, () => waterY)
  const shallows = contour(0.86, () => waterY)
  const deepWater = contour(0.64, () => waterY)
  const bank = contour(1.25, (angle) => 0.42 - 0.24 * Math.sin(angle))
  const terrain = contour(1.65, (angle) => 0.46 - 0.2 * Math.sin(angle))
  const edge = contour(1.86, () => 0.38)
  const baseEdge = contour(1.86, () => 0.1)
  mesh(
    'socle',
    () =>
      new THREE.ExtrudeGeometry(shape(baseEdge), { depth: 0.85, bevelEnabled: false })
        .rotateX(-Math.PI / 2)
        .translate(0, -0.75, 0),
    { color: '#685c50', at: origin },
  )
  mesh('tranche du relief', () => band(edge, baseEdge), { color: '#817665', at: origin })
  mesh('bord du relief', () => band(terrain, edge), { color: '#817665', at: origin })
  mesh('sol minéral', () => band(bank, terrain), { color: '#9f8c71', at: origin })
  mesh('berge basse', () => band(waterEdge, bank), { color: '#c1ab89', at: origin })
  mesh('liseré immergé', () => band(shallows, waterEdge), { color: '#84c5af', at: origin })
  mesh('eau peu profonde', () => band(deepWater, shallows), { color: '#56aea2', at: origin })
  mesh('eau thermale', () => new THREE.ShapeGeometry(shape(deepWater)).rotateX(-Math.PI / 2), {
    color: '#389a95',
    at: [0, waterY, 0],
  })

  for (const [index, [x, z, width, height, depth]] of [
    [-4.7, -2.35, 1.5, 1.25, 1.1],
    [-3.15, -3.82, 1.7, 1.6, 1.2],
    [-0.95, -4.4, 1.64, 1.25, 0.95],
    [1.32, -4.15, 1.55, 1.05, 0.9],
    [3.3, -3.55, 1.4, 0.88, 1.01],
    [5.02, -1.98, 1.13, 0.73, 0.95],
    [-5.62, 0.57, 0.88, 0.68, 0.8],
    [-4.22, 2.55, 0.63, 0.37, 0.47],
    [5.01, 1.45, 0.73, 0.39, 0.62],
  ].entries()) {
    const stone = ['#847970', '#9c8a7f', '#aa9683'][index % 3]
    ovoid(stone, [width, height, depth], {
      at: [x, 0.27 + height * 0.27, z],
      angular: true,
    }).rotation.y = index * 0.64
  }

  const ripples = [
    [-2.37, -0.6, 0.77],
    [-2.37, -0.6, 1.04],
    [0.2, 0.9, 0.63],
    [2.15, 0.28, 0.94],
    [2.15, 0.28, 1.22],
  ]
  const rippleMaterial = new THREE.LineBasicMaterial({
    color: '#b7e5d6',
    transparent: true,
    opacity: 0.64,
  })
  for (const [x, z, radius] of ripples) {
    const arc = new THREE.EllipseCurve(x, z, radius, radius * 0.55, 0.25, 2.9)
    const points = arc
      .getPoints(12)
      .map((point) => new THREE.Vector3(point.x, waterY + 0.007, point.y))
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), rippleMaterial))
  }
  root.add(steam())
  return root
}
