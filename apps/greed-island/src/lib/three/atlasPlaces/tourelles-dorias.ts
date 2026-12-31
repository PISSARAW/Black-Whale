import { storeAtlasHouse } from '@black-whale/island-kit/three/atlasHouseRegistry'
import { doriasTurretHall } from '../../doriasTrailDetails'
import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>

const stone = '#ccb48f'
const ashlar = '#9b8b7b'
const coping = '#e0cba6'
const roof = '#54536e'
const shade = '#473b46'

function trailCenter(z: number) {
  return 0.9 * Math.sin(z * 0.3) - 0.1 * z
}

function trailEdge(z: number) {
  return 1.28 + 0.047 * (z + 1) + 0.14 * Math.sin(z * 1.3)
}

function terrainHeight(x: number, z: number) {
  const edge = Math.min(13 - Math.abs(x), 14 - Math.abs(z))
  const slope = 0.21 + 0.1 * Math.sin(x * 0.53 + z * 0.36)
  const hummocks = Math.sin(x * 0.62 - z * 0.49) * 0.14 + 0.14
  const verge = THREE.MathUtils.smoothstep(Math.abs(x - trailCenter(z)) - trailEdge(z), 0, 3)
  return (slope + hummocks * verge) * THREE.MathUtils.smoothstep(edge, 0, 1)
}

function terrain(kit: Kit) {
  kit.box('#74604a', [26, 0.75, 28], [0, -0.375, 0])
  const geometry = new THREE.PlaneGeometry(26, 28, 72, 76).rotateX(-Math.PI / 2)
  const positions = geometry.attributes.position
  const loam = new THREE.Color('#736348')
  const woods = new THREE.Color('#4b593b')
  const dirt = new THREE.Color('#c7a579')
  const color = new THREE.Color()
  const colors: number[] = []
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index)
    const z = positions.getZ(index)
    const grain = Math.sin(x * 6.7 + z * 4.3) * Math.sin(z * 3.2 - x * 5.1)
    const verge = Math.abs(x - trailCenter(z)) - trailEdge(z) + grain * 0.13
    const path =
      (1 - THREE.MathUtils.smoothstep(verge, -0.18, 0.35)) * THREE.MathUtils.smoothstep(z, -1.5, 0)
    const clearing = THREE.MathUtils.smoothstep(z, -2.6, 3.2)
    positions.setY(index, Math.max(0.01, terrainHeight(x, z)))
    color
      .copy(loam)
      .lerp(woods, 0.2 + clearing * 0.74)
      .lerp(dirt, path * 0.99)
    color.multiplyScalar(0.96 + 0.07 * grain)
    colors.push(color.r, color.g, color.b)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  kit.root.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true })))
}

function windows({
  kit,
  x,
  z,
  radius,
  y,
  count,
}: {
  kit: Kit
  x: number
  z: number
  radius: number
  y: number
  count: number
}) {
  for (let step = 0; step < count; step += 1) {
    const angle = (step * Math.PI * 2) / count
    const window = kit.mesh(
      'arched window',
      () => {
        const arched = new THREE.Shape()
          .moveTo(-0.15, 0)
          .lineTo(0.15, 0)
          .lineTo(0.15, 0.29)
          .quadraticCurveTo(0.15, 0.43, 0, 0.51)
          .quadraticCurveTo(-0.15, 0.43, -0.15, 0.29)
          .closePath()
        return new THREE.ShapeGeometry(arched, 4)
      },
      { color: shade, at: [x + radius * Math.sin(angle), y, z + radius * Math.cos(angle)] },
    )
    window.rotation.y = angle
    const sill = kit.box(
      coping,
      [0.39, 0.065, 0.13],
      [window.position.x, y - 0.04, window.position.z],
    )
    sill.rotation.y = angle
  }
}

function turret({
  kit,
  x,
  z,
  base,
  top,
  radius,
}: {
  kit: Kit
  x: number
  z: number
  base: number
  top: number
  radius: number
}) {
  const height = top - base
  kit.tube({
    color: stone,
    top: radius,
    bottom: radius,
    height,
    at: [x, base + height / 2, z],
    sides: 16,
  })
  kit.tube({
    color: ashlar,
    top: radius * 1.06,
    bottom: radius * 1.06,
    height: 0.45,
    at: [x, top - 0.43, z],
    sides: 16,
  })
  kit.tube({
    color: coping,
    top: radius * 1.13,
    bottom: radius * 1.13,
    height: 0.13,
    at: [x, top - 0.08, z],
    sides: 16,
  })
  windows({ kit, x, z, radius: radius + 0.014, y: base + height * 0.49, count: radius > 1 ? 8 : 5 })

  const eaves = radius * 1.24
  kit.tube({
    color: roof,
    top: radius * 0.77,
    bottom: eaves,
    height: radius * 0.57,
    at: [x, top + radius * 0.285, z],
    sides: 16,
  })
  kit.tube({
    color: '#62566c',
    top: 0,
    bottom: radius * 0.77,
    height: radius * 2.45,
    at: [x, top + radius * 1.795, z],
    sides: 16,
  })
  const tip = top + radius * 3.02
  kit.tube({
    color: '#6f5b4c',
    top: 0.022,
    bottom: 0.022,
    height: 0.55,
    at: [x, tip + 0.23, z],
    sides: 6,
  })
  return tip
}

function banner({ kit, x, y, z }: { kit: Kit; x: number; y: number; z: number }) {
  const flag = kit.mesh(
    'pennant',
    () => {
      const pennant = new THREE.Shape().moveTo(0, 0).lineTo(0, 0.33).lineTo(0.64, 0.13).closePath()
      return new THREE.ShapeGeometry(pennant)
    },
    { color: '#b66b4e', at: [x, y + 0.12, z] },
  )
  flag.material.side = THREE.DoubleSide
  flag.rotation.y = -0.47
}

function monument(kit: Kit) {
  const x = -0.8
  const z = -6.9
  kit.tube({ color: ashlar, top: 4.52, bottom: 4.64, height: 0.35, at: [x, 0.43, z], sides: 32 })
  kit.tube({ color: stone, top: 4.25, bottom: 4.25, height: 4.8, at: [x, 2.95, z], sides: 32 })
  for (const y of [0.66, 2.08, 3.53, 5.21]) {
    kit.tube({ color: coping, top: 4.33, bottom: 4.33, height: 0.12, at: [x, y, z], sides: 32 })
  }
  for (const y of [1.01, 2.53, 4.06]) {
    windows({ kit, x, z, radius: 4.265, y, count: 24 })
  }
  kit.tube({ color: '#847d79', top: 4.38, bottom: 4.38, height: 0.31, at: [x, 5.43, z], sides: 32 })
  for (let step = 0; step < 32; step += 1) {
    const angle = (step * Math.PI) / 16
    const merlon = kit.box(
      stone,
      [0.37, 0.47, 0.31],
      [x + 4.21 * Math.sin(angle), 5.76, z + 4.21 * Math.cos(angle)],
    )
    merlon.rotation.y = angle
  }

  kit.tube({ color: coping, top: 2.33, bottom: 2.46, height: 1.23, at: [x, 5.85, z], sides: 24 })
  kit.tube({ color: ashlar, top: 2.4, bottom: 2.4, height: 0.18, at: [x, 6.48, z], sides: 24 })
  windows({ kit, x, z, radius: 2.4, y: 5.7, count: 12 })
  const mainTip = turret({ kit, x, z, base: 6.47, top: 10.1, radius: 1.19 })
  banner({ kit, x, y: mainTip, z })
  for (const [tx, tz, top, radius] of [
    [-3.61, -8.13, 7.72, 0.68],
    [-2.46, -9.83, 8.44, 0.62],
    [0.91, -9.53, 8.1, 0.65],
    [1.92, -6.01, 7.35, 0.71],
    [-3.22, -4.98, 7.16, 0.63],
  ]) {
    turret({ kit, x: tx, z: tz, base: 5.23, top, radius })
  }
  const sideTip = turret({ kit, x: 4.02, z: -7.3, base: 0.25, top: 7.11, radius: 0.83 })
  banner({ kit, x: 4.02, y: sideTip, z: -7.3 })
}

function town(kit: Kit, onTerrain: boolean) {
  for (const [index, [x, z, width, height]] of [
    [-10.2, -8.8, 3.1, 2.8],
    [-8, -5.3, 2.6, 2.24],
    [-7.8, -10.6, 2.3, 2.9],
    [6.8, -10.7, 3.2, 2.7],
    [6.2, -5.1, 2.3, 1.98],
    [9.4, -7.4, 3.15, 2.65],
  ].entries()) {
    const depth = 2.26
    if (
      onTerrain &&
      storeAtlasHouse(kit.root, {
        at: [x, z],
        size: [width, height, depth],
        wall: ['#d0b38b', '#bda68b'][index % 2],
        roof: ['#62677a', '#925b50', '#6b5266'][index % 3],
        floors: 1,
        use: 'home',
      })
    )
      continue
    kit.box(['#d0b38b', '#bda68b'][index % 2], [width, height, depth], [x, 0.16 + height / 2, z])
    kit.gable(
      ['#62677a', '#925b50', '#6b5266'][index % 3],
      [width + 0.29, 1, depth + 0.27],
      [x, height + 0.16, z],
    )
    for (const dx of [-width * 0.25, width * 0.25]) {
      for (const dy of [0.79, 1.65]) {
        kit.box(shade, [0.29, 0.36, 0.055], [x + dx, dy, z + depth / 2])
      }
    }
  }
}

function woods(kit: Kit) {
  const trees = [
    [-5.7, 10.9, 6.6],
    [4.1, 10.9, 5.9],
    [-8.1, 6.5, 5.6],
    [7, 8.8, 5.1],
    [-4.25, 6.5, 5.15],
    [2.4, 6.1, 4.7],
    [-8.8, 2.3, 4.5],
    [6.9, 3.6, 4.3],
    [-4.25, 1.65, 4.22],
    [2.9, 2.7, 3.95],
    [-10.1, 9.5, 4.8],
    [9.6, 7.1, 4.5],
  ]
  const folia = ['#495337', '#5b653d', '#63633c', '#505e41']
  for (const [index, [x, z, height]] of trees.entries()) {
    const y = terrainHeight(x, z)
    kit.tree([x, y, z], height, folia[index % folia.length])
    kit.ovoid(folia[(index + 2) % folia.length], [height * 0.21, height * 0.19, height * 0.24], {
      at: [x + 0.63, y + height * 0.72, z],
      angular: true,
    })
    for (let root = 0; root < 3; root += 1) {
      const angle = (root * Math.PI * 2) / 3 + index
      const surfaceRoot = kit.ovoid('#5a4433', [height * 0.15, 0.12, 0.13], {
        at: [x + 0.28 * Math.cos(angle), y + 0.04, z - 0.28 * Math.sin(angle)],
      })
      surfaceRoot.rotation.y = angle
    }
    kit.ovoid('#4b5233', [0.7, 0.37, 0.64], { at: [x + 0.64, y + 0.21, z + 0.44], angular: true })
  }
  for (let index = 0; index < 38; index += 1) {
    const z = 0.3 + ((index * 0.618) % 1) * 13.35
    const edge = trailEdge(z) + 0.25 + 2 * ((index * 0.721) % 1)
    const x = trailCenter(z) + (index % 2 === 0 ? edge : -edge)
    kit.ovoid(folia[index % folia.length], [0.23, 0.14 + 0.1 * (index % 3), 0.29], {
      at: [x, terrainHeight(x, z) + 0.07, z],
      angular: true,
    })
  }
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Édifice à tourelles et chemin boisé de Dorias'
  if (!onTerrain) {
    terrain(kit)
  }
  kit.ovoid('#8c6e5c', [5.4, 1.25, 2.05], { at: [-6.25, 0.35, -11.85], angular: true })
  kit.ovoid('#a07f65', [5.1, 1.12, 2.25], { at: [5.7, 0.2, -11.7], angular: true })
  town(kit, onTerrain)
  if (onTerrain)
    storeAtlasHouse(kit.root, {
      at: [-0.8, -6.9],
      size: [8.8, 10.1, 8.8],
      wall: stone,
      roof,
      floors: 3,
      use: 'hall',
      shell: 'hip',
      name: doriasTurretHall,
    })
  else monument(kit)
  woods(kit)
  return kit.root
}

export function buildDoriasRoofTowers(width: number, depth: number) {
  const kit = atlasKit()
  const proportion = Math.min(width, depth)
  turret({
    kit,
    x: 0,
    z: -depth * 0.14,
    base: 0,
    top: proportion * 0.72,
    radius: proportion * 0.171,
  })
  turret({
    kit,
    x: -width * 0.36,
    z: depth * 0.27,
    base: 0,
    top: proportion * 0.39,
    radius: proportion * 0.105,
  })
  turret({
    kit,
    x: width * 0.29,
    z: depth * 0.31,
    base: 0,
    top: proportion * 0.53,
    radius: proportion * 0.112,
  })
  kit.root.name = 'Tourelles et flèches du chemin boisé'
  return kit.root
}
