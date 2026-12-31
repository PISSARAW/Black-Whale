import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

const width = 24
const depth = 30
const floor = -1.65
const up = new THREE.Vector3(0, 1, 0)
const bark = ['#493b34', '#6c5140', '#715c4a']
const crowns = ['#273b32', '#30463a', '#3c5343', '#455942', '#4b634e']
const undergrowth = ['#4c5840', '#69734b', '#546a4c']

// Chapter 146, p. 110 establishes the scale contrasts and the broken ground.
// The green canopy and ochre soil are a palette for the monochrome panels.
export function build(onTerrain = false): THREE.Group {
  const { root, mesh, tube, ovoid } = atlasKit()
  root.name = 'Forêt des loups sur le trajet vers le port'

  let seed = 146110
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function path(z: number) {
    return 1.64 * Math.sin(z * 0.19) + 0.58 * Math.cos(z * 0.34)
  }

  function shelf({
    x,
    z,
    center,
    extent,
    lip,
  }: {
    x: number
    z: number
    center: number
    extent: number
    lip: number
  }) {
    const across = Math.abs(x - center) / extent
    const front = lip + 0.19 * x + 0.27 * Math.sin(x * 1.3)
    const inset = front - z
    return (
      (1 - THREE.MathUtils.smoothstep(across, 0.57, 1)) *
      THREE.MathUtils.smoothstep(inset, 0, 0.5) *
      (1 - THREE.MathUtils.smoothstep(inset, 1.9, 4.2))
    )
  }

  function ground(x: number, z: number) {
    const shoulder = THREE.MathUtils.smoothstep(Math.abs(path(z) - x), 1.05, 4)
    return (
      0.16 * Math.cos(z * 0.65 + x * 0.2) +
      shoulder * (0.18 * Math.sin(x * 0.52 - z * 0.39) - 0.14 * Math.cos(z * 0.9)) +
      0.75 * shelf({ x, z, center: -6.1, extent: 6.5, lip: 10.1 }) +
      0.67 * shelf({ x, z, center: 7.5, extent: 6.4, lip: 4.3 }) +
      0.8 * shelf({ x, z, center: -6.6, extent: 6.6, lip: -2.35 }) +
      0.47 * shelf({ x, z, center: 6.2, extent: 6.1, lip: -6.6 })
    )
  }

  const soil = new THREE.PlaneGeometry(width, depth, 72, 90)
  const points = soil.attributes.position
  const colors: number[] = []
  const openSoil = new THREE.Color('#a29272')
  const leafLitter = new THREE.Color('#55583f')
  const exposedSoil = new THREE.Color('#665042')
  const color = new THREE.Color()
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i)
    const z = -points.getY(i)
    const y = ground(x, z)
    points.setXYZ(i, x, y, z)
    const edge = Math.abs(x - path(z)) + 0.24 * Math.sin(z * 1.8 + x)
    const steepness = Math.abs(ground(x, z + 0.18) - ground(x, z - 0.18))
    const rockFace = THREE.MathUtils.smoothstep(steepness, 0.14, 0.38)
    const striation = Math.cos(y * 20 + x * 0.37) * rockFace * 0.15
    color
      .copy(openSoil)
      .lerp(leafLitter, THREE.MathUtils.smoothstep(edge, 0.85, 3.2))
      .lerp(exposedSoil, rockFace)
      .multiplyScalar(0.9 + random() * 0.2 + striation)
    colors.push(color.r, color.g, color.b)
  }
  soil.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  soil.computeVertexNormals()
  const soilSurface = new THREE.Mesh(
    soil,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  soilSurface.name = 'Passage de terre claire entre les ressauts'
  if (!onTerrain) {
    root.add(soilSurface)

    const cut = new THREE.BoxGeometry(width, 1, depth, 72, 1, 90)
    const sides = cut.attributes.position
    for (let i = 0; i < sides.count; i++) {
      const x = sides.getX(i)
      const z = sides.getZ(i)
      sides.setY(i, sides.getY(i) > 0 ? ground(x, z) - 0.005 : floor)
    }
    cut.computeVertexNormals()
    mesh('coupe-du-sol', () => cut, { color: '#4d4536', at: [0, 0, 0] })
  } else {
    soilSurface.geometry.dispose()
    soilSurface.material.dispose()
  }

  function limb({
    color,
    start,
    end,
    base,
    tip,
  }: {
    color: string
    start: THREE.Vector3
    end: THREE.Vector3
    base: number
    tip: number
  }) {
    const center = start.clone().lerp(end, 0.5)
    const piece = tube({
      color,
      top: tip,
      bottom: base,
      height: start.distanceTo(end),
      at: [center.x, center.y, center.z],
      sides: 6,
    })
    piece.quaternion.setFromUnitVectors(up, end.clone().sub(start).normalize())
  }

  function trunkGeometry() {
    const levels = [
      [0, 1.43, 0],
      [0.085, 1.03, 0],
      [0.23, 0.76, 0.09],
      [0.5, 0.59, 0.26],
      [0.74, 0.47, 0.18],
      [1, 0.23, 0.51],
    ]
    const facets = [1.01, 0.96, 1.16, 0.87, 0.99, 1.09, 0.9, 1.05, 0.95]
    const positions: number[] = []
    const indices: number[] = []
    for (const [y, radius, lean] of levels) {
      for (let side = 0; side < facets.length; side++) {
        const angle = (side * Math.PI * 2) / facets.length
        positions.push(
          Math.sin(angle) * radius * facets[side] + lean,
          y,
          Math.cos(angle) * radius * facets[side] - lean * 0.48,
        )
      }
    }
    for (let row = 0; row < levels.length - 1; row++) {
      for (let side = 0; side < facets.length; side++) {
        const first = row * facets.length + side
        const next = row * facets.length + ((side + 1) % facets.length)
        indices.push(
          first,
          next,
          first + facets.length,
          next,
          next + facets.length,
          first + facets.length,
        )
      }
    }
    const trunk = new THREE.BufferGeometry()
    trunk.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    trunk.setIndex(indices)
    const facetsGeometry = trunk.toNonIndexed()
    facetsGeometry.computeVertexNormals()
    return facetsGeometry
  }

  function tree({
    x,
    z,
    height,
    radius,
    variant,
  }: {
    x: number
    z: number
    height: number
    radius: number
    variant: number
  }) {
    const startIndex = root.children.length
    const y = ground(x, z)
    const barkColor = bark[variant % bark.length]
    const twist = z * 0.48 + x
    const trunk = mesh('tronc', trunkGeometry, { color: barkColor, at: [x, y - 0.12, z] })
    trunk.scale.set(radius, height, radius)
    trunk.rotation.y = twist

    for (let i = 0; i < 5; i++) {
      const bearing = i * 1.2566 + twist + random() * 0.45
      const extension = radius * (1.45 + random() * 1.28)
      const dx = Math.sin(bearing)
      const dz = Math.cos(bearing)
      const bendX = x + dx * extension * 0.57 + dz * radius * 0.16
      const bendZ = z + dz * extension * 0.57 - dx * radius * 0.16
      const endX = THREE.MathUtils.clamp(x + dx * extension, -11.96, 11.96)
      const endZ = THREE.MathUtils.clamp(z + dz * extension, -14.96, 14.96)
      const start = new THREE.Vector3(
        x + dx * radius * 0.54,
        y + radius * 0.56,
        z + dz * radius * 0.54,
      )
      const bend = new THREE.Vector3(bendX, ground(bendX, bendZ) + radius * 0.18, bendZ)
      const tip = new THREE.Vector3(endX, ground(endX, endZ) - 0.045, endZ)
      limb({ color: barkColor, start, end: bend, base: radius * 0.32, tip: radius * 0.16 })
      limb({ color: barkColor, start: bend, end: tip, base: radius * 0.17, tip: radius * 0.028 })
    }

    for (let i = 0; i < 3; i++) {
      const bearing = twist + i * 2.03
      const branchLength = height * (0.15 + random() * 0.085)
      const start = new THREE.Vector3(x, y + height * (0.56 + i * 0.06), z)
      const tip = new THREE.Vector3(
        x + Math.sin(bearing) * branchLength,
        y + height * (0.81 + i * 0.06),
        z + Math.cos(bearing) * branchLength,
      )
      limb({ color: barkColor, start, end: tip, base: radius * 0.31, tip: radius * 0.08 })
      const shade = crowns[(variant + i) % crowns.length]
      const spread = height * (0.19 + random() * 0.045)
      const leaves = ovoid(shade, [spread, height * 0.12, spread * 0.86], {
        at: [tip.x, tip.y, tip.z],
        angular: true,
      })
      leaves.rotation.y = bearing
      ovoid(
        crowns[(variant + i + 1) % crowns.length],
        [spread * 0.6, height * 0.106, spread * 0.68],
        {
          at: [tip.x + Math.cos(bearing) * spread * 0.53, tip.y + height * 0.08, tip.z],
          angular: true,
        },
      ).rotation.y = -bearing
    }
    const vegetation = {}
    for (const part of root.children.slice(startIndex)) part.userData.vegetation = vegetation
  }

  // Set the broadest roots at the edges of the passage and stagger the trunks in depth.
  const trees = [
    [-4.3, 5.2, 10.3, 1.58],
    [5.8, 1.7, 9.7, 1.34],
    [-8.7, 9.5, 7.9, 0.94],
    [-8.9, 1.8, 10.1, 0.85],
    [9.6, 4.0, 7.7, 0.69],
    [-3.6, -2.8, 10.9, 1.3],
    [4.1, -5.3, 10.4, 1.17],
    [-7.6, -5.7, 8.3, 0.92],
    [9.4, -2.8, 9.2, 0.91],
    [-10.2, -8.0, 8.4, 0.72],
    [8.4, -9.0, 9.3, 0.83],
    [-5.7, -9.7, 9.5, 1.05],
    [2.4, -12.9, 8.6, 0.85],
    [-5.3, -13.1, 7.3, 0.66],
    [-9.3, -12.7, 7.8, 0.6],
    [6.8, -13.3, 8.1, 0.69],
    [10.5, -12.2, 7.9, 0.56],
  ]
  for (const [index, [x, z, height, radius]] of trees.entries()) {
    tree({ x, z, height, radius, variant: index })
  }

  const groundDetail = new THREE.IcosahedronGeometry(1, 0)
  const matte = new THREE.MeshStandardMaterial({ roughness: 0.92 })
  const transform = new THREE.Object3D()
  const stones = new THREE.InstancedMesh(groundDetail, matte, 100)
  const grit = ['#86785d', '#a5977a', '#6c624e']
  for (let i = 0; i < stones.count; i++) {
    const z = -14.4 + random() * 28.8
    const side = i % 2 === 0 ? -1 : 1
    const x = path(z) + side * (1.25 + random() * 7.9)
    const y = ground(x, z)
    const size = 0.16 + random() * 0.5
    transform.position.set(x, y, z)
    transform.scale.set(size, size * 0.29, size * 0.52)
    transform.rotation.set(0, random() * Math.PI, 0)
    transform.updateMatrix()
    stones.setMatrixAt(i, transform.matrix)
    stones.setColorAt(i, color.set(grit[i % grit.length]))
  }

  const tuftCount = 66
  const tufts = new THREE.InstancedMesh(groundDetail, matte, tuftCount * 3)

  function scatterUnderbrush() {
    for (let i = 0; i < tuftCount; i++) {
      const z = -14.3 + random() * 28.6
      const side = i % 2 === 0 ? -1 : 1
      const x = path(z) + side * (2.1 + random() * 7.7)
      const size = 0.19 + random() * 0.33
      const y = ground(x, z)
      for (let blade = -1; blade <= 1; blade++) {
        const instance = i * 3 + blade + 1
        transform.position.set(x + blade * size * 0.46, y + size * 0.4, z)
        transform.scale.set(size * 0.3, size * 0.9, size * 0.27)
        transform.rotation.set(0, 0, -blade * 0.48)
        transform.updateMatrix()
        tufts.setMatrixAt(instance, transform.matrix)
        tufts.setColorAt(instance, color.set(undergrowth[i % undergrowth.length]))
      }
    }
  }
  scatterUnderbrush()

  root.add(stones, tufts)
  return root
}
