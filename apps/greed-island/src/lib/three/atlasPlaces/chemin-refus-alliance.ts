import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]
type Tree = readonly [x: number, z: number, height: number, radius: number]

const width = 28
const depth = 18
const base = -0.75
const sun = [-7.8, 2.3, -8.65] as const
const trees: readonly Tree[] = [
  [-10.7, 1.65, 6.05, 0.49],
  [-6.4, -2.6, 6.9, 0.65],
  [-4.7, 2.6, 7.55, 0.73],
  [-1.4, -1.65, 7.1, 0.59],
  [2.4, -0.35, 7.7, 0.64],
  [5.4, 5.3, 6.15, 0.52],
  [8.6, -0.1, 7.15, 0.71],
  [11.6, 5.85, 6.45, 0.58],
  [-12.25, -5.2, 4.65, 0.21],
  [-10.1, -6.05, 5.95, 0.26],
  [-8.85, -4.65, 5.1, 0.2],
  [-3.6, -6, 4.85, 0.21],
  [0.8, -5.7, 5.9, 0.25],
  [2.55, -6.75, 4.65, 0.19],
  [7.6, -4.75, 5.6, 0.27],
  [10, -5.9, 4.9, 0.2],
  [12.5, -4.2, 5.65, 0.24],
]
const bark = ['#493428', '#634535', '#503a2e', '#72513c']
const crowns = ['#4e4b2a', '#646032', '#776239', '#8e713f', '#596039']

function ground(x: number, z: number) {
  const ridge = THREE.MathUtils.smoothstep(-z, 3.2, 8.8)
  const hills = 0.68 + 0.3 * Math.sin(x * 0.46) + 0.28 * Math.cos(x * 0.28 + z * 0.64)
  return 0.065 * Math.sin(x * 0.74 + z * 0.37) + 0.09 * Math.cos(z * 0.69) + ridge * hills
}

function path(x: number) {
  return 1.1 + x * 0.16 + 0.65 * Math.sin(x * 0.24)
}

function verge(x: number, z: number) {
  const halfWidth = 1.72 + 0.15 * Math.sin(x * 1.05) + 0.18 * Math.sin(x * 0.53)
  return Math.abs(z - path(x)) - halfWidth
}

function shadow(x: number, z: number) {
  let shade = 0
  for (const [treeX, treeZ, height, radius] of trees) {
    const dx = x - treeX
    const dz = z - treeZ
    const along = dx * 0.67 + dz * 0.74
    const across = Math.abs(dx * 0.74 - dz * 0.67)
    const spread = radius * 2.3 + Math.max(0, along) * 0.065
    shade = Math.max(
      shade,
      (1 - THREE.MathUtils.smoothstep(across, spread * 0.3, spread)) *
        THREE.MathUtils.smoothstep(along, -radius, 0) *
        (1 - THREE.MathUtils.smoothstep(along, height, height * 1.85)),
    )
  }
  return shade
}

function terrain(kit: Kit) {
  const geometry = new THREE.PlaneGeometry(width, depth, 112, 72).rotateX(-Math.PI / 2)
  const positions = geometry.attributes.position
  const soil = new THREE.Color('#a66936')
  const grass = new THREE.Color('#707044')
  const straw = new THREE.Color('#a08a50')
  const purple = new THREE.Color('#67434c')
  const color = new THREE.Color()
  const colors: number[] = []

  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index)
    const z = positions.getZ(index)
    const mottling = Math.sin(x * 1.8 + z * 2.2) * Math.cos(z * 1.4 - x * 0.9)
    const green = THREE.MathUtils.smoothstep(verge(x, z) + mottling * 0.34, -0.24, 0.45)
    const distance = THREE.MathUtils.smoothstep(-z, 5.4, 9)
    positions.setY(index, ground(x, z))
    color
      .copy(soil)
      .lerp(grass, green)
      .lerp(straw, 0.12 + mottling * 0.1)
    color.lerp(purple, 0.29 * shadow(x, z) + 0.16 * distance)
    color.multiplyScalar(0.94 + Math.sin(x * 6.3 + z * 5.8) * 0.05)
    colors.push(color.r, color.g, color.b)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  kit.root.add(
    new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })),
  )

  const corners = [
    [-width / 2, -depth / 2],
    [width / 2, -depth / 2],
    [width / 2, depth / 2],
    [-width / 2, depth / 2],
  ]
  const walls: number[] = []
  for (const [index, [x, z]] of corners.entries()) {
    const [nextX, nextZ] = corners[(index + 1) % corners.length]
    const segments = Math.hypot(nextX - x, nextZ - z) * 4
    for (let step = 0; step < segments; step += 1) {
      const top = (at: number) => {
        const px = THREE.MathUtils.lerp(x, nextX, at / segments)
        const pz = THREE.MathUtils.lerp(z, nextZ, at / segments)
        return [px, ground(px, pz), pz] as const
      }
      const a = top(step)
      const b = top(step + 1)
      walls.push(...a, ...b, a[0], base, a[2], ...b, b[0], base, b[2], a[0], base, a[2])
    }
  }
  const edges = new THREE.BufferGeometry()
  edges.setAttribute('position', new THREE.Float32BufferAttribute(walls, 3))
  edges.computeVertexNormals()
  kit.root.add(
    new THREE.Mesh(
      edges,
      new THREE.MeshStandardMaterial({ color: '#674831', side: THREE.DoubleSide }),
    ),
  )
  kit.box('#594232', [width, 0.22, depth], [0, base - 0.11, 0])
}

function limb(
  kit: Kit,
  [from, to]: readonly [Point, Point],
  [color, radius]: readonly [string, number],
) {
  const direction = new THREE.Vector3().fromArray(to).sub(new THREE.Vector3().fromArray(from))
  const center = new THREE.Vector3().fromArray(from).addScaledVector(direction, 0.5)
  const wood = kit.tube({
    color,
    top: radius * 0.34,
    bottom: radius,
    height: direction.length(),
    at: [center.x, center.y, center.z],
    sides: 7,
  })
  wood.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
}

function plantTree(kit: Kit, [x, z, height, radius]: Tree, index: number) {
  const y = ground(x, z) - 0.02
  const lean = 0.35 * Math.sin(index * 2.3)
  const color = bark[index % bark.length]
  limb(
    kit,
    [
      [x, y, z],
      [x + lean, y + height * 0.9, z + 0.12],
    ],
    [color, radius],
  )
  kit.tube({
    color,
    top: radius * 0.89,
    bottom: radius * 1.36,
    height: radius * 0.96,
    at: [x, y + radius * 0.43, z],
    sides: 8,
  })

  for (let root = 0; root < 4; root += 1) {
    const angle = root * Math.PI * 0.5 + index * 0.66
    const reach = radius * (1.65 + 0.5 * Math.sin(root * 7.1 + index))
    const tipX = x + Math.sin(angle) * reach
    const tipZ = z + Math.cos(angle) * reach
    limb(
      kit,
      [
        [x, y + radius * 0.25, z],
        [tipX, ground(tipX, tipZ) + 0.025, tipZ],
      ],
      [color, radius * 0.34],
    )
  }

  const spread = 0.8 + radius * 1.5
  const count = index < 8 ? 5 : 3
  for (let branch = 0; branch < count; branch += 1) {
    const angle = (branch * Math.PI * 2) / count + index * 1.42
    const cx = x + lean + spread * 0.64 * Math.cos(angle)
    const cz = z + spread * 0.64 * Math.sin(angle)
    const cy = y + height * (0.78 + 0.035 * Math.sin(index + branch * 3.5))
    limb(
      kit,
      [
        [x + lean * 0.75, y + height * 0.58, z + 0.08],
        [cx, cy, cz],
      ],
      [color, radius * 0.43],
    )
    const crown = kit.ovoid(
      crowns[(index + branch) % crowns.length],
      [spread * 0.76, height * 0.15, spread * 0.68],
      { at: [cx, cy + height * 0.075, cz], angular: true },
    )
    crown.rotation.y = angle
  }
  kit.ovoid(crowns[(index + 3) % crowns.length], [spread * 0.79, height * 0.17, spread * 0.65], {
    at: [x + lean, y + height * 0.92, z],
    angular: true,
  })
}

function grassTufts(kit: Kit) {
  const blades: number[] = []
  for (let tuft = 0; tuft < 84; tuft += 1) {
    const x = (((tuft * 0.618034) % 1) - 0.5) * 26.8
    const z = path(x) + (tuft % 2 ? -1 : 1) * (1.6 + ((tuft * 0.414214) % 1) * 2.8)
    const y = ground(x, z)
    for (let blade = 0; blade < 5; blade += 1) {
      const angle = tuft + (blade * Math.PI * 2) / 5
      const dx = Math.cos(angle)
      const dz = Math.sin(angle)
      const height = 0.13 + 0.12 * (1 + Math.cos(tuft * 1.4 + blade))
      blades.push(
        x + dx * 0.12 - dz * 0.035,
        y,
        z + dz * 0.12 + dx * 0.035,
        x + dx * 0.12 + dz * 0.035,
        y,
        z + dz * 0.12 - dx * 0.035,
        x + dx * 0.29,
        y + height,
        z + dz * 0.29,
      )
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3))
  geometry.computeVertexNormals()
  kit.root.add(
    new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: '#8a783f', side: THREE.DoubleSide, roughness: 1 }),
    ),
  )
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Chemin bordé d’arbres du refus de l’alliance'
  terrain(kit)
  // The low sun follows OVA 75. Both ends of the path continue beyond the cutaway.
  const sunset = new THREE.Mesh(
    new THREE.SphereGeometry(1.58, 28, 16),
    new THREE.MeshBasicMaterial({ color: '#ffb561', toneMapped: false }),
  )
  sunset.position.set(...sun)
  kit.root.add(sunset)
  trees.forEach((tree, index) => plantTree(kit, tree, index))
  grassTufts(kit)
  return kit.root
}
