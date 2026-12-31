import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]
type Station = readonly [center: Point, breadth: number, depth: number]
type Root = readonly [angle: number, reach: number, height: number, bend: number]

const turn = Math.PI * 2
const up = new THREE.Vector3(0, 1, 0)
const front = new THREE.Vector3(0, 0, 1)
const bark = new THREE.Color('#644d48')
const seam = new THREE.Color('#372f32')
const moss = new THREE.Color('#526147')
const meadow = new THREE.Color('#829751')
const shade = new THREE.Color('#4c613f')
const forestFloor = new THREE.Color('#596b43')
const crownColors = ['#465b39', '#51683a', '#5b763e', '#667f43', '#758c4c', '#839752']
const edgeColors = ['#435e48', '#4c694d', '#57724b', '#60764c']

function noise(seed: number) {
  const value = Math.sin(seed * 127.1 + 43.17) * 43758.5453
  return value - Math.floor(value)
}

function ground(x: number, z: number) {
  return Math.sin(x * 0.67 + 0.3) * Math.cos(z * 0.58) * 0.12 + Math.cos(z * 1.16) * 0.043
}

function contour(angle: number, radius: number): Point {
  const irregularity = 1 + Math.cos(angle * 3 + 0.48) * 0.035 + Math.sin(angle * 5) * 0.027
  const x = Math.cos(angle) * radius * 9.9 * irregularity
  const z = Math.sin(angle) * radius * 8.15 * irregularity
  return [x, ground(x, z), z]
}

function geometry(positions: number[], indices: number[], colors?: number[]) {
  const result = new THREE.BufferGeometry()
  result.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  result.setIndex(indices)
  if (colors) result.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  result.computeVertexNormals()
  return result
}

function coloredMesh(kit: Kit, name: string, shape: THREE.BufferGeometry) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })
  const object = new THREE.Mesh(shape, material)
  object.name = name
  kit.root.add(object)
}

function terrain(kit: Kit) {
  const sides = 72
  const rings = 23
  const vertices = [0, ground(0, 0), 0]
  const colors = [shade.r, shade.g, shade.b]
  const indices: number[] = []
  const tint = new THREE.Color()
  for (let ring = 1; ring <= rings; ring++) {
    for (let side = 0; side < sides; side++) {
      const angle = (side * turn) / sides
      const [x, y, z] = contour(angle, ring / rings)
      const shadow =
        1 - THREE.MathUtils.smoothstep(Math.hypot(x / 6.2, (z + 0.65) / 5.2), 0.54, 1.08)
      const fringe =
        THREE.MathUtils.smoothstep(ring / rings, 0.66, 0.94) * (1 - Math.max(0, Math.sin(angle)))
      const fleck = Math.sin(x * 6.2 - z * 2.8) * Math.cos(z * 5.5 + x * 1.8)
      tint
        .copy(meadow)
        .lerp(forestFloor, fringe * 0.85)
        .lerp(shade, shadow * (0.92 - Math.max(0, fleck) ** 3 * 0.33))
        .multiplyScalar(0.94 + fleck * 0.08 + noise(ring * sides + side) * 0.17)
      vertices.push(x, y, z)
      colors.push(tint.r, tint.g, tint.b)

      const a = 1 + (ring - 1) * sides + side
      const b = 1 + (ring - 1) * sides + ((side + 1) % sides)
      if (ring === 1) indices.push(0, b, a)
      else indices.push(a - sides, b - sides, a, b - sides, b, a)
    }
  }
  coloredMesh(kit, 'Herbe éclairée et ombre de la couronne', geometry(vertices, indices, colors))

  const cutVertices: number[] = []
  const cutIndices: number[] = []
  for (let side = 0; side < sides; side++) {
    const [x, y, z] = contour((side * turn) / sides, 1)
    const current = side * 2
    const next = ((side + 1) % sides) * 2
    cutVertices.push(x, y, z, x, -0.63, z)
    cutIndices.push(current, next, current + 1, next, next + 1, current + 1)
  }
  kit.mesh('coupe de la clairière', () => geometry(cutVertices, cutIndices), {
    color: '#594f3b',
    at: [0, 0, 0],
  })
}

function groovedWood(
  kit: Kit,
  stations: readonly Station[],
  options: { name: string; seed: number; sides: number; moss: number; reference?: THREE.Vector3 },
) {
  const vertices: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const tint = new THREE.Color()
  const { sides, seed } = options
  for (const [ring, [center, breadth, depth]] of stations.entries()) {
    const previous = stations[Math.max(0, ring - 1)][0]
    const next = stations[Math.min(stations.length - 1, ring + 1)][0]
    const axis = new THREE.Vector3(...next).sub(new THREE.Vector3(...previous)).normalize()
    const right = new THREE.Vector3().crossVectors(options.reference ?? front, axis).normalize()
    const outward = right.clone().cross(axis)
    for (let side = 0; side < sides; side++) {
      const angle = (side * turn) / sides + Math.sin(ring * 0.68 + side * 0.56) * 0.042
      const groove = noise(seed + side * 0.76)
      const grain = noise(seed + ring * 3.17 + side)
      const variation = 0.88 + groove * 0.21 + Math.sin(angle * 5 + ring * 0.23) * 0.055
      const point = new THREE.Vector3(...center)
        .addScaledVector(right, Math.cos(angle) * breadth * variation)
        .addScaledVector(outward, Math.sin(angle) * depth * variation)
      vertices.push(point.x, point.y, point.z)
      const mossCoverage =
        options.moss * Math.max(0, 1 - point.y / 2.6) * noise(side * 1.3 + ring * 0.55 + seed)
      tint
        .copy(bark)
        .lerp(seam, (1 - groove) ** 2 * 0.77)
        .lerp(moss, mossCoverage)
        .multiplyScalar(0.81 + grain * 0.34 + Math.max(0, groove - 0.64) * 0.25)
      colors.push(tint.r, tint.g, tint.b)

      const a = ring * sides + side
      const b = ring * sides + ((side + 1) % sides)
      if (ring > 0) indices.push(a - sides, a, b - sides, b - sides, a, b)
    }
  }
  coloredMesh(kit, options.name, geometry(vertices, indices, colors))
}

function roots(kit: Kit) {
  const buttresses: readonly Root[] = [
    [0.09, 4.65, 1.85, 0.37],
    [0.79, 5.02, 2.38, -0.28],
    [1.73, 4.72, 1.7, 0.62],
    [2.4, 4.95, 2.15, -0.54],
    [3.18, 4.42, 1.65, 0.75],
    [3.91, 4.58, 2.0, -0.54],
    [4.67, 3.69, 1.59, 0.58],
    [5.45, 4.68, 2.08, -0.46],
  ]
  for (const [index, [angle, reach, height, bend]] of buttresses.entries()) {
    const dx = Math.cos(angle)
    const dz = Math.sin(angle)
    const stations: Station[] = []
    for (const [distance, level, width, thickness] of [
      [0.18, 1, 0.5, 0.62],
      [0.32, 0.68, 0.73, 0.86],
      [0.45, 0.4, 0.6, 0.61],
      [0.62, 0.21, 0.48, 0.39],
      [0.8, 0.073, 0.25, 0.24],
      [1, -0.043, 0.035, 0.055],
    ]) {
      const drift = Math.sin(distance * 1.85) * bend
      const x = dx * distance * reach - dz * drift
      const z = dz * distance * reach + dx * drift
      stations.push([[x, ground(x, z) + level * height, z], width, thickness])
    }
    groovedWood(kit, stations, {
      name: 'Contrefort du tronc',
      seed: 3 + index * 6,
      sides: 12,
      moss: 0.8,
      reference: up,
    })
    const [split] = stations[3]
    const spread = bend > 0 ? 1 : -1
    const x = split[0] + dx * 1.32 - dz * spread * 0.83
    const z = split[2] + dz * 1.32 + dx * spread * 0.83
    groovedWood(
      kit,
      [
        [split, 0.34, 0.28],
        [[(split[0] + x) / 2, ground(x, z) + 0.12, (split[2] + z) / 2], 0.21, 0.19],
        [[x, ground(x, z) - 0.04, z], 0.035, 0.045],
      ],
      { name: 'Racine secondaire', seed: index + 47, sides: 8, moss: 0.86, reference: up },
    )
  }
}

function limb(
  kit: Kit,
  [from, to]: readonly [Point, Point],
  [start, end]: readonly [number, number],
) {
  const origin = new THREE.Vector3(...from)
  const target = new THREE.Vector3(...to)
  const offset = target.clone().sub(origin)
  const middle = origin.lerp(target, 0.5)
  const mesh = kit.tube({
    color: '#64504a',
    top: end,
    bottom: start,
    height: offset.length(),
    at: [middle.x, middle.y, middle.z],
    sides: 9,
  })
  mesh.quaternion.setFromUnitVectors(up, offset.normalize())
  mesh.name = 'Fourche sous le couvert'
}

function trunk(kit: Kit) {
  groovedWood(
    kit,
    [
      [[0.02, -0.35, 0], 2.14, 1.96],
      [[0.03, 0.12, 0], 2.01, 1.84],
      [[-0.02, 0.72, 0], 1.61, 1.49],
      [[-0.11, 1.51, 0.04], 1.36, 1.28],
      [[-0.2, 2.44, 0.01], 1.23, 1.15],
      [[-0.15, 3.32, -0.05], 1.19, 1.12],
      [[-0.25, 4.36, -0.08], 1.1, 1.0],
      [[-0.32, 5.27, -0.18], 0.94, 0.88],
      [[-0.11, 6.12, -0.17], 0.8, 0.75],
      [[0.17, 7.08, -0.35], 0.62, 0.61],
      [[0.16, 8.01, -0.38], 0.37, 0.39],
      [[-0.02, 9.23, -0.65], 0.035, 0.04],
    ],
    { name: 'Fût brun violacé et sillons', seed: 12, sides: 44, moss: 0.52 },
  )

  for (const [start, elbow, tip, base, joint] of [
    [[-0.29, 4.03, -0.1], [-1.77, 5.63, 0.8], [-3.75, 7.16, 1.68], 0.69, 0.39],
    [[0.21, 4.1, 0.45], [1.71, 5.95, 1.45], [3.52, 7.62, 2.42], 0.64, 0.32],
    [[-0.42, 4.71, -0.6], [-2.15, 6.47, -1.6], [-4.02, 8.02, -2.45], 0.62, 0.33],
    [[0.2, 4.72, -0.63], [1.62, 6.13, -2.3], [3.42, 7.86, -3.58], 0.7, 0.32],
    [[-0.06, 5.05, 0.38], [-0.31, 6.82, 2.24], [-0.78, 8.2, 3.43], 0.48, 0.26],
    [[0.05, 5.12, -0.42], [0.32, 6.54, -2.72], [0.63, 8.22, -4.1], 0.51, 0.24],
  ] as const) {
    limb(kit, [start, elbow], [base, joint * 1.11])
    limb(kit, [elbow, tip], [joint, 0.075])
    const fork: Point = [tip[0] * 0.86 + 0.6, tip[1] + 0.38, tip[2] * 0.67 - 0.58]
    limb(kit, [elbow, fork], [joint * 0.73, 0.05])
  }
}

function leafMass() {
  const shape = new THREE.IcosahedronGeometry(1, 2)
  const positions = shape.attributes.position
  const colors: number[] = []
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const y = positions.getY(i)
    const z = positions.getZ(i)
    const grain = Math.sin(x * 15 + y * 18) * Math.cos(y * 10 + z * 22)
    const radius = 1 + grain * 0.073 + Math.cos(z * 18 - x * 15) * 0.046
    positions.setXYZ(i, x * radius, y * radius, z * radius)
    const light = 0.78 + (y + 1) * 0.11 + grain * 0.042
    colors.push(light, light, light * (0.95 + (y + 1) * 0.031))
  }
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  shape.computeVertexNormals()
  return shape
}

function canopy(kit: Kit) {
  const clusters = [
    [
      [-4.1, 7.61, 1.48],
      [2.04, 1.16, 1.8],
    ],
    [
      [-4.35, 8.05, -1.14],
      [1.88, 1.25, 1.92],
    ],
    [
      [-3.23, 8.61, -2.68],
      [2.16, 1.47, 1.81],
    ],
    [
      [-3.03, 8.88, 1.49],
      [1.98, 1.54, 2.04],
    ],
    [
      [-1.91, 8.11, 3.08],
      [1.96, 1.32, 1.73],
    ],
    [
      [-0.01, 8.31, 3.5],
      [2.08, 1.34, 1.49],
    ],
    [
      [1.89, 8.04, 3.08],
      [1.91, 1.2, 1.73],
    ],
    [
      [3.86, 7.9, 2.33],
      [2.18, 1.2, 1.73],
    ],
    [
      [4.31, 7.94, 0.17],
      [2.13, 1.33, 2.24],
    ],
    [
      [3.52, 8.43, -2.6],
      [2.12, 1.34, 2.13],
    ],
    [
      [1.65, 8.58, -3.55],
      [2.12, 1.32, 1.64],
    ],
    [
      [-0.55, 8.65, -3.61],
      [2.23, 1.42, 1.78],
    ],
    [
      [-0.91, 9.55, -1.82],
      [2.04, 1.56, 1.92],
    ],
    [
      [-1.03, 9.4, 0.82],
      [2.18, 1.36, 2.1],
    ],
    [
      [1.19, 9.63, 0.35],
      [2.22, 1.73, 2.02],
    ],
    [
      [2.69, 8.99, -0.74],
      [2.14, 1.48, 1.9],
    ],
    [
      [1.04, 9.42, -1.91],
      [1.92, 1.51, 1.98],
    ],
  ] as const
  const shape = leafMass()
  const leaf = new THREE.Object3D()
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 })
  const masses = new THREE.InstancedMesh(shape, material, clusters.length * 7)
  const color = new THREE.Color()
  for (const [index, [[x, y, z], [width, height, depth]]] of clusters.entries()) {
    for (let part = 0; part < 7; part++) {
      const seed = index * 17 + part * 31
      const angle = part * 2.399963 + index * 0.81
      const scale = part ? 0.38 + noise(seed) * 0.2 : 1
      const drift = part ? 1 - scale * 0.53 : 0
      leaf.position.set(
        x + Math.cos(angle) * width * drift,
        y + (noise(seed + 11) - 0.29) * height * drift,
        z + Math.sin(angle) * depth * drift,
      )
      leaf.scale.set(width * scale, height * scale, depth * scale)
      leaf.rotation.set((noise(seed + 9) - 0.5) * 0.37, angle, (noise(seed + 2) - 0.5) * 0.4)
      leaf.updateMatrix()
      const light = (leaf.position.y - 7) * 0.64 + noise(seed + 4) * 2.55
      color.set(crownColors[Math.floor(THREE.MathUtils.clamp(light, 0, crownColors.length - 1))])
      const offset = index * 7 + part
      masses.setMatrixAt(offset, leaf.matrix)
      masses.setColorAt(offset, color)
    }
  }
  masses.name = 'Couronne bombée et ramifications feuillues'
  kit.root.add(masses)
}

function forestEdge(kit: Kit) {
  for (let index = 0; index < 24; index++) {
    const angle = Math.PI * 0.88 + index * 0.139 + (noise(index + 12) - 0.5) * 0.1
    const [x, y, z] = contour(angle, 0.7 + noise(index + 27) * 0.18)
    const height = 0.99 + noise(index + 14) * 1.57
    kit.tree([x, y, z], height, edgeColors[index % edgeColors.length])
    kit.ovoid(
      edgeColors[(index + 2) % edgeColors.length],
      [height * 0.27, height * 0.24, height * 0.26],
      {
        at: [x - Math.cos(angle) * 0.35, y + height * 0.69, z - Math.sin(angle) * 0.43],
        angular: true,
      },
    ).rotation.y = angle
    const [sx, sy, sz] = contour(angle + 0.05, 0.66 + noise(index + 44) * 0.13)
    kit.ovoid(
      edgeColors[index % edgeColors.length],
      [0.47 + noise(index + 36) * 0.34, 0.33, 0.48],
      { at: [sx, sy + 0.19, sz], angular: true },
    ).rotation.y = angle
  }
  kit.tree([-6.15, ground(-6.15, 2.2), 2.2], 1.29, '#6d824e')
  kit.tree([6.56, ground(6.56, 2.64), 2.64], 1.51, '#657d4b')
}

function grass(kit: Kit) {
  const blades = ['#6c834b', '#889854', '#a0a963']
  const count = 108
  const blade = new THREE.Object3D()
  const material = new THREE.MeshStandardMaterial({ roughness: 0.9 })
  const grass = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1), material, count * 2)
  const tint = new THREE.Color()
  for (let index = 0; index < count; index++) {
    const angle = index * 2.399963
    const [x, y, z] = contour(angle, 0.48 + noise(index + 73) * 0.46)
    const height = 0.067 + noise(index + 42) * 0.13
    for (const side of [-1, 1]) {
      blade.scale.set(0.032, height, 0.019)
      blade.position.set(x + side * 0.033, y + height * 0.47, z)
      blade.rotation.set(0.19, angle, -side * 0.43)
      blade.updateMatrix()
      const offset = index * 2 + (side + 1) / 2
      grass.setMatrixAt(offset, blade.matrix)
      grass.setColorAt(offset, tint.set(blades[(index + side + 1) % blades.length]))
    }
  }
  grass.name = 'Touffes d’herbe dans la clairière'
  kit.root.add(grass)
}

function stagBeetle(kit: Kit) {
  const ray = new THREE.Raycaster()
  const down = new THREE.Vector3(0, -1, 0)
  const base = kit.root.children.filter((object) => object.name === 'Contrefort du tronc')
  function onRoot(x: number, z: number, offset: number): Point {
    ray.set(new THREE.Vector3(x, 3, z), down)
    const hit = ray.intersectObjects(base, false)[0]
    return [x, (hit?.point.y ?? ground(x, z)) + offset, z]
  }
  const yaw = 0.83
  const shell = kit.ovoid('#e8e0ca', [0.085, 0.043, 0.127], { at: onRoot(2.31, 2.12, 0.027) })
  shell.rotation.y = yaw
  shell.name = 'Lucane blanc sur une racine'
  const head = kit.ovoid('#cfcab3', [0.064, 0.039, 0.062], { at: onRoot(2.4, 2.2, 0.027) })
  head.rotation.y = yaw
  for (const side of [-1, 1]) {
    const jaw = kit.ovoid('#c8c5ac', [0.017, 0.019, 0.057], {
      at: onRoot(2.45 + side * 0.029, 2.25 - side * 0.029, 0.026),
    })
    jaw.rotation.y = yaw - side * 0.34
  }
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Grand arbre du lucane blanc'
  terrain(kit)
  forestEdge(kit)
  grass(kit)
  roots(kit)
  trunk(kit)
  canopy(kit)
  stagBeetle(kit)
  return kit.root
}
