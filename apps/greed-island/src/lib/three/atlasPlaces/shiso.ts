import * as THREE from 'three'
import { box } from '@black-whale/island-kit/three/props'

const turn = Math.PI * 2

function variation(x: number, z: number) {
  const sample = Math.sin(x * 37.19 + z * 91.73) * 16787.39
  return sample - Math.floor(sample)
}

function surface(color: string) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.94 })
}

function round(
  root: THREE.Group,
  dimensions: [top: number, bottom: number, height: number, floor: number, segments?: number],
  material: THREE.Material,
) {
  const [top, bottom, height, floor, segments = 48] = dimensions
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), material)
  mesh.position.y = floor + height / 2
  mesh.castShadow = true
  mesh.receiveShadow = true
  root.add(mesh)
  return mesh
}

function patternedBand(
  root: THREE.Group,
  {
    radius,
    lower,
    upper,
    second,
    open,
  }: { radius: number; lower: number; upper: number; second: boolean; open: boolean },
) {
  const positions: number[] = []
  const colors: number[] = []
  const palette = ['#cab85d', '#a28c3d', '#8e9445', '#637542', '#d2a452', '#c4a26c'].map(
    (color) => new THREE.Color(color),
  )

  function point(angle: number, y: number) {
    return [Math.sin(angle) * radius, y, Math.cos(angle) * radius]
  }

  for (let index = 0; index < 24; index += 1) {
    const start = (index / 24) * turn
    const end = ((index + 1) / 24) * turn
    const midpoint = point((start + end) / 2, (lower + upper) / 2)
    const corners = [point(start, lower), point(end, lower), point(end, upper), point(start, upper)]
    for (let side = 0; side < corners.length; side += 1) {
      positions.push(...corners[side], ...corners[(side + 1) % corners.length], ...midpoint)
      const variant = (index + (second ? 2 : 0)) % 3
      const color = palette[side % 2 === 0 ? variant : (variant + 3) % palette.length]
      for (let vertex = 0; vertex < 3; vertex += 1) colors.push(color.r, color.g, color.b)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      roughness: 0.92,
      vertexColors: true,
    }),
  )
  mesh.receiveShadow = true
  if (open) mesh.userData.etaPassage = true
  root.add(mesh)
}

function shingleRoof(root: THREE.Group, profile: [floor: number, radius: number, height: number]) {
  const [y, radius, height] = profile
  round(root, [0.055, radius, height, y], surface('#55505e'))
  round(root, [radius + 0.035, radius * 0.985, 0.19, y - 0.12], surface('#4c4046'))

  const courses = Array.from({ length: 14 }, (_, course) => {
    const fraction = (course + 0.27) / 14
    const ring = radius * (1 - fraction)
    return {
      course,
      ring,
      y: y + fraction * height,
      count: Math.max(5, Math.round((turn * ring) / 0.58)),
    }
  })
  const tiles = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    surface('#ffffff'),
    courses.reduce((total, { count }) => total + count, 0),
  )
  const transform = new THREE.Object3D()
  const slope = Math.atan2(height, radius)
  const tileLength = Math.hypot(radius, height) / 14
  const palette = ['#716b78', '#8a818d', '#655e6a', '#827785', '#91868c', '#786e79'].map(
    (color) => new THREE.Color(color),
  )
  let slot = 0
  for (const course of courses) {
    for (let tile = 0; tile < course.count; tile += 1) {
      const angle = ((tile + (course.course % 2) / 2) / course.count) * turn
      const ring = course.ring + 0.045 + 0.035 * variation(course.course, tile)
      transform.position.set(Math.sin(angle) * ring, course.y, Math.cos(angle) * ring)
      transform.rotation.set(slope, angle, 0, 'YXZ')
      transform.scale.set(((turn * course.ring) / course.count) * 0.94, 0.075, tileLength * 1.12)
      transform.updateMatrix()
      tiles.setMatrixAt(slot, transform.matrix)
      tiles.setColorAt(
        slot,
        palette[Math.floor(variation(tile, course.course + 9) * palette.length)],
      )
      slot += 1
    }
  }
  tiles.receiveShadow = true
  root.add(tiles)
  round(root, [0.065, 0.27, 0.5, y + height - 0.16, 10], surface('#4f4854'))
}

function tower(shell: THREE.Group, open = false) {
  const darkTrim = surface('#594a38')
  const lightTrim = surface('#ae9b57')
  const plaster = surface('#8e884e')
  const rivet = surface('#432e35')
  const red = surface('#97534c')
  const redAccent = surface('#b56a5b')

  const cladding = (size: [number, number, number, number], material: THREE.Material) => {
    const mesh = round(shell, size, material)
    if (open) exposeChamberBehind(mesh)
  }
  cladding([3.08, 3.07, 4.15, 0], plaster)
  patternedBand(shell, { radius: 3.125, lower: 0.25, upper: 1.98, second: true, open })
  patternedBand(shell, { radius: 3.125, lower: 2.19, upper: 3.97, second: false, open })
  for (const floor of [0.07, 2.05, 4.03]) {
    cladding([3.18, 3.18, 0.12, floor], darkTrim)
    cladding([3.2, 3.15, 0.075, floor + 0.12], lightTrim)
  }

  const profile = [
    new THREE.Vector2(3.12, 4.16),
    new THREE.Vector2(3.37, 4.39),
    new THREE.Vector2(3.83, 4.97),
    new THREE.Vector2(4.08, 5.57),
    new THREE.Vector2(4.19, 6.22),
    new THREE.Vector2(4.2, 6.5),
  ]
  const frieze = new THREE.Mesh(new THREE.LatheGeometry(profile, 56), red)
  frieze.castShadow = true
  frieze.receiveShadow = true
  shell.add(frieze)

  const sphere = new THREE.SphereGeometry(0.13, 9, 7)
  for (let index = 0; index < 28; index += 1) {
    const angle = (index / 28) * turn
    const dot = new THREE.Mesh(sphere, rivet)
    dot.position.set(Math.sin(angle) * 4.176, 6.06, Math.cos(angle) * 4.176)
    shell.add(dot)
    if (index % 2 === 0) {
      const details = box([0.11, 1.33, 0.12], redAccent, [
        Math.sin(angle) * 3.91,
        5.34,
        Math.cos(angle) * 3.91,
      ])
      details.rotation.set(0.33, angle, 0, 'YXZ')
      shell.add(details)
    }
  }
  shingleRoof(shell, [6.46, 4.63, 6.58])
}

function entrance(root: THREE.Group, open: boolean) {
  const stone = surface('#868779')
  const mortar = surface('#65675d')
  const darkStone = surface('#686a61')
  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(), surface('#ffffff'), 6 * 5 * 4)
  const transform = new THREE.Object3D()
  const palette = ['#99988c', '#807e71', '#aba99b', '#8c8c80', '#969588'].map(
    (color) => new THREE.Color(color),
  )
  let slot = 0
  // The number and rear spacing of the supports are approximate.
  for (const [index, [x, z]] of [
    [-2.35, 1.38],
    [2.35, 1.38],
    [-2.49, -0.5],
    [2.49, -0.5],
    [-1.57, -1.99],
    [1.57, -1.99],
  ].entries()) {
    root.add(box([0.74, 2.81, 0.74], mortar, [x, 1.37, z]))
    for (let row = 0; row < 5; row += 1) {
      for (let face = 0; face < 4; face += 1) {
        const angle = (face * Math.PI) / 2
        transform.position.set(
          x + Math.sin(angle) * 0.37,
          0.19 + row * 0.37,
          z + Math.cos(angle) * 0.37,
        )
        transform.rotation.set(0, angle, 0)
        transform.scale.set(0.69, 0.3 + 0.04 * variation(row, face + index), 0.11)
        transform.updateMatrix()
        blocks.setMatrixAt(slot, transform.matrix)
        blocks.setColorAt(slot, palette[Math.floor(variation(slot, row) * palette.length)])
        slot += 1
      }
    }
  }
  blocks.castShadow = true
  blocks.receiveShadow = true
  root.add(blocks)
  const ring = round(root, [3.13, 3.02, 0.21, 2.69], darkStone)
  if (open) exposeChamberBehind(ring)

  for (let step = 0; step < 13; step += 1) {
    const height = 0.215 * (step + 1)
    root.add(
      box([1.37, height, 0.24], step % 4 === 0 ? darkStone : stone, [
        0,
        height / 2,
        3.07 - step * 0.24,
      ]),
    )
  }
}

function groundHeight(x: number, z: number) {
  const distance = Math.hypot(x, z)
  const outskirts = THREE.MathUtils.smoothstep(distance, 3.4, 17)
  return outskirts * (0.25 + 0.26 * Math.cos(x * 0.38 + z * 0.24) + 0.31 * Math.sin(z * 0.25))
}

function meadow(root: THREE.Group) {
  const geometry = new THREE.CircleGeometry(18, 64)
  const field = new THREE.PlaneGeometry(39, 39, 60, 60)
  field.rotateX(-Math.PI / 2)
  const positions = field.getAttribute('position')
  const colors: number[] = []
  const deepGrass = new THREE.Color('#63884a')
  const sunlitGrass = new THREE.Color('#a5b965')
  const tread = new THREE.Color('#ad9b67')
  const color = new THREE.Color()

  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index)
    const z = positions.getZ(index)
    const edge = Math.hypot(x, z)
    if (edge > 18) {
      const limit = 17.8 + 0.55 * Math.sin(Math.atan2(z, x) * 5)
      positions.setX(index, (x * limit) / edge)
      positions.setZ(index, (z * limit) / edge)
    }
    const groundX = positions.getX(index)
    const groundZ = positions.getZ(index)
    positions.setY(index, groundHeight(groundX, groundZ))
    const patches = 0.5 + Math.sin(x * 0.7 + z * 0.55) * 0.2 + variation(x, z) * 0.24
    color.copy(deepGrass).lerp(sunlitGrass, patches)
    const approach = Math.abs(x - 0.065 * z * z + 0.13 * z)
    if (z > 2.4 && approach < 1.2) {
      color.lerp(tread, (1 - approach / 1.2) * 0.33 * (0.5 + variation(z, x) * 0.5))
    }
    colors.push(color.r, color.g, color.b)
  }

  field.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  field.computeVertexNormals()
  const grass = new THREE.Mesh(
    field,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1,
    }),
  )
  grass.receiveShadow = true
  root.add(grass)
  geometry.rotateX(-Math.PI / 2)
  const underside = new THREE.Mesh(geometry, surface('#718952'))
  underside.position.y = -0.26
  root.add(underside)

  const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), surface('#ffffff'), 24)
  const transform = new THREE.Object3D()
  const stones = ['#a4a493', '#b6b29a', '#c2b9a2'].map((value) => new THREE.Color(value))
  const rockGroups = [
    [-8.8, 7.2],
    [6.9, 10.1],
    [-9.9, -5.5],
    [10.0, -6.7],
  ]
  for (let index = 0; index < rocks.count; index += 1) {
    const [centerX, centerZ] = rockGroups[Math.floor(index / 6)]
    const x = centerX + (variation(index, 4) - 0.5) * 2.3
    const z = centerZ + (variation(index, 28) - 0.5) * 1.35
    const size = 0.21 + variation(index, 14) * 0.37
    transform.position.set(x, groundHeight(x, z) + size * 0.36, z)
    transform.scale.set(size * 1.34, size * 0.6, size)
    transform.rotation.set(0, variation(index, 25) * turn, 0.13)
    transform.updateMatrix()
    rocks.setMatrixAt(index, transform.matrix)
    rocks.setColorAt(index, stones[index % stones.length])
  }
  rocks.castShadow = true
  rocks.receiveShadow = true
  root.add(rocks)

  const bark = surface('#716047')
  const leaf = ['#65874d', '#75994e', '#86a858'].map(surface)
  const foliage = new THREE.IcosahedronGeometry(1, 1)
  for (const [x, z, size] of [
    [-13, -3.4, 0.94],
    [10.2, -9.4, 1.03],
    [-5.8, -13.1, 0.8],
  ]) {
    const tree = new THREE.Group()
    tree.userData.vegetation = {}
    tree.position.set(x, groundHeight(x, z), z)
    tree.scale.setScalar(size)
    round(tree, [0.095, 0.18, 2.4, 0, 7], bark)
    for (let cluster = 0; cluster < 7; cluster += 1) {
      const angle = (cluster / 6) * turn
      const radius = cluster === 6 ? 0 : 0.74
      const crown = new THREE.Mesh(foliage, leaf[cluster % leaf.length])
      crown.position.set(
        Math.sin(angle) * radius,
        cluster === 6 ? 3.22 : 2.57,
        Math.cos(angle) * radius,
      )
      crown.scale.set(1.05, 0.79, 0.91)
      crown.castShadow = true
      crown.receiveShadow = true
      tree.add(crown)
    }
    root.add(tree)
  }
}

export function buildTower(open = false): THREE.Group {
  const root = new THREE.Group()
  entrance(root, open)

  const mainTower = new THREE.Group()
  mainTower.name = 'Tour principale de Shiso'
  mainTower.position.y = 2.84
  tower(mainTower, open)
  root.add(mainTower)

  const turret = new THREE.Group()
  turret.position.set(6.7, 6.53, -0.26)
  turret.scale.setScalar(0.47)
  tower(turret)
  round(turret, [2.96, 2.42, 0.47, -0.42], surface('#514246'))
  root.add(turret)

  const red = surface('#97554a')
  const trim = surface('#634c43')
  const sidePassage = new THREE.Group()
  sidePassage.position.set(4.66, 7.79, -0.19)
  sidePassage.add(
    box([2.86, 1.4, 1.07], red, [0, 0, 0]),
    box([2.91, 0.15, 1.12], trim, [0, 0.75, 0]),
    box([2.95, 0.17, 1.18], trim, [0, -0.72, 0]),
  )
  root.add(sidePassage)
  return root
}

export function clearEtaPassage(tower: THREE.Group, center: THREE.Vector3) {
  const opening = [
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), center.x - 0.57),
    new THREE.Plane(new THREE.Vector3(1, 0, 0), -center.x - 0.57),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), center.z + 0.17),
  ]
  tower.traverse((part) => {
    if (!(part instanceof THREE.Mesh) || !part.userData.etaPassage) return
    const material = part.material.clone()
    material.clippingPlanes = opening
    material.clipIntersection = true
    material.clipShadows = true
    part.material = material
  })
}

function exposeChamberBehind(mesh: THREE.Mesh<THREE.CylinderGeometry>) {
  // Keep the patterned sleeve. The solid end caps of the display model
  // cross the playable chamber, which has its own floor and ceiling.
  const mantle = mesh.geometry.groups[0]
  mesh.geometry.setDrawRange(mantle.start, mantle.count)
  mesh.userData.etaPassage = true
}

export function build(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Prairie de Shiso'
  meadow(root)
  root.add(buildTower())
  return root
}

export function buildPrairieDetails() {
  const root = new THREE.Group()
  root.name = 'Arbres et pierres de la prairie de Shiso'
  meadow(root)
  root.remove(...root.children.slice(0, 2))
  return root
}
