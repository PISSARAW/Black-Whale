import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { buildTower } from './shiso'

type Kit = ReturnType<typeof atlasKit>

const width = 13.8
const depth = 14.8
const centerZ = 0.65
const scopeX = 1.55
const scopeZ = -1.65
const towerX = -3.65
const towerZ = 5.85
const towerScale = 0.155

function ledge(x: number) {
  return 0.85 + 0.28 * Math.sin(x * 0.62)
}

function height(x: number, z: number) {
  const rise = 1 - THREE.MathUtils.smoothstep(z, ledge(x), ledge(x) + 2.4)
  const texture = Math.sin(x * 1.25 - z * 1.6) * Math.cos(x * 0.74 + z)
  return 0.11 + 2.65 * rise + texture * (0.055 + 0.29 * rise * (1 - rise))
}

function addTerrain({ root, box }: Kit) {
  const columns = 42
  const rows = 48
  box('#5a4d3e', [width, 0.34, depth], [0, -0.17, centerZ])
  const geometry = new THREE.PlaneGeometry(width, depth, columns, rows)
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, 0, centerZ)
  const positions = geometry.getAttribute('position')
  const colors: number[] = []
  const skirt: number[] = []
  const grass = new THREE.Color('#608347')
  const paleGrass = new THREE.Color('#929e59')
  const slope = new THREE.Color('#716a52')
  const tint = new THREE.Color()

  function addSection({
    x,
    y,
    z,
    nextX,
    nextZ,
  }: {
    x: number
    y: number
    z: number
    nextX: number
    nextZ: number
  }) {
    const nextY = height(nextX, nextZ)
    skirt.push(x, y, z, x, 0, z, nextX, nextY, nextZ, nextX, nextY, nextZ, x, 0, z, nextX, 0, nextZ)
  }

  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index)
    const z = positions.getZ(index)
    const y = height(x, z)
    positions.setY(index, y)

    const shade = 0.44 + Math.sin(x * 3.2 + z * 1.4) * Math.cos(z * 4.1 - x) * 0.2
    tint.copy(grass).lerp(paleGrass, shade)
    const incline = (z - ledge(x)) / 2.4
    tint.lerp(slope, 0.93 * Math.sin(Math.PI * THREE.MathUtils.clamp(incline, 0, 1)))
    colors.push(tint.r, tint.g, tint.b)

    const column = index % (columns + 1)
    const row = Math.floor(index / (columns + 1))
    if ((row === 0 || row === rows) && column < columns) {
      addSection({ x, y, z, nextX: positions.getX(index + 1), nextZ: z })
    }
    if ((column === 0 || column === columns) && row < rows) {
      addSection({ x, y, z, nextX: x, nextZ: positions.getZ(index + columns + 1) })
    }
  }

  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  root.add(
    new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }),
    ),
  )

  const section = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(skirt, 3),
  )
  section.computeVertexNormals()
  root.add(
    new THREE.Mesh(
      section,
      new THREE.MeshStandardMaterial({ color: '#756450', side: THREE.DoubleSide }),
    ),
  )
}

function addWall({ box }: Kit) {
  const palette = ['#6c6d62', '#838274', '#76776a', '#8e8a7b']

  function masonry({
    x,
    z,
    length,
    angle,
    count,
  }: {
    x: number
    z: number
    length: number
    angle: number
    count: number
  }) {
    const ground = height(x, z) - 0.055
    const spacing = length / count
    box('#52584e', [length, 0.57, 0.55], [x, ground + 0.285, z]).rotation.y = angle

    for (let row = 0; row < 3; row += 1) {
      const cuts = row % 2 === 0 ? count : count + 1
      for (let stone = 0; stone < cuts; stone += 1) {
        const left = Math.max(-length / 2, (stone - (row % 2) / 2) * spacing - length / 2)
        const right = Math.min(
          length / 2,
          left + spacing * (row % 2 === 1 && stone === 0 ? 0.5 : 1),
        )
        const center = (left + right) / 2
        box(
          palette[(stone + row) % palette.length],
          [right - left - 0.035, 0.175, 0.59],
          [
            x + Math.cos(angle) * center,
            ground + 0.113 + row * 0.188,
            z - Math.sin(angle) * center,
          ],
        ).rotation.y = angle
      }
    }
    for (let stone = 0; stone < count; stone += 1) {
      const center = (stone + 0.5) * spacing - length / 2
      box(
        palette[(stone + 3) % palette.length],
        [spacing - 0.025, 0.105, 0.67],
        [x + Math.cos(angle) * center, ground + 0.62, z - Math.sin(angle) * center],
      ).rotation.y = angle
    }
  }

  masonry({ x: 0, z: -0.58, length: 7.2, angle: 0, count: 11 })
  masonry({ x: -3.33, z: -1.78, length: 1.8, angle: Math.PI / 2, count: 3 })
}

function addEquipment({ root, box, tube, ovoid }: Kit, onTerrain = false) {
  const yAxis = new THREE.Vector3(0, 1, 0)
  const metal = '#353e3b'
  const darkMetal = '#212927'
  const edge = '#5e6255'
  const ground = height(scopeX, scopeZ)
  const pivot = new THREE.Vector3(scopeX, ground + 1.26, scopeZ)
  const opticalCenter = pivot.clone().add(new THREE.Vector3(0, 0.19, 0))
  const target = new THREE.Vector3(towerX, height(towerX, towerZ) + 7.8 * towerScale, towerZ)
  const direction = target.clone().sub(opticalCenter).normalize()

  function shaft({
    from,
    to,
    tint,
    bottom,
    top,
    sides = 10,
  }: {
    from: THREE.Vector3
    to: THREE.Vector3
    tint: string
    bottom: number
    top: number
    sides?: number
  }) {
    const center = from.clone().lerp(to, 0.5)
    const rod = tube({
      color: tint,
      top,
      bottom,
      height: from.distanceTo(to),
      at: [center.x, center.y, center.z],
      sides,
    })
    rod.quaternion.setFromUnitVectors(yAxis, to.clone().sub(from).normalize())
    return rod
  }

  for (const [x, z] of [
    [scopeX - 0.69, scopeZ + 0.31],
    [scopeX + 0.59, scopeZ + 0.29],
    [scopeX + 0.1, scopeZ - 0.72],
  ]) {
    const foot = new THREE.Vector3(x, height(x, z) + 0.045, z)
    const joint = foot.clone().lerp(pivot, 0.51)
    shaft({ from: foot, to: joint, tint: metal, bottom: 0.031, top: 0.043 })
    shaft({ from: joint, to: pivot, tint: edge, bottom: 0.059, top: 0.066 })
    shaft({
      from: foot,
      to: foot.clone().lerp(joint, 0.2),
      tint: darkMetal,
      bottom: 0.055,
      top: 0.055,
    })
  }
  tube({
    color: darkMetal,
    top: 0.14,
    bottom: 0.19,
    height: 0.15,
    at: [scopeX, pivot.y + 0.016, scopeZ],
    sides: 12,
  })
  tube({
    color: edge,
    top: 0.08,
    bottom: 0.11,
    height: 0.16,
    at: [scopeX, pivot.y + 0.115, scopeZ],
    sides: 12,
  })

  const onAxis = (offset: number) => opticalCenter.clone().addScaledVector(direction, offset)
  const barrel = shaft({
    from: onAxis(-0.49),
    to: onAxis(0.54),
    tint: metal,
    bottom: 0.115,
    top: 0.158,
    sides: 16,
  })
  barrel.name = 'Longue-vue de Goreinu'
  shaft({
    from: onAxis(-0.76),
    to: onAxis(-0.49),
    tint: darkMetal,
    bottom: 0.076,
    top: 0.11,
    sides: 16,
  })
  shaft({
    from: onAxis(-0.53),
    to: onAxis(-0.42),
    tint: edge,
    bottom: 0.119,
    top: 0.123,
    sides: 16,
  })
  shaft({ from: onAxis(0.3), to: onAxis(0.39), tint: edge, bottom: 0.157, top: 0.17, sides: 16 })
  shaft({
    from: onAxis(0.53),
    to: onAxis(0.78),
    tint: darkMetal,
    bottom: 0.178,
    top: 0.192,
    sides: 16,
  })
  shaft({
    from: onAxis(0.775),
    to: onAxis(0.788),
    tint: '#416c71',
    bottom: 0.144,
    top: 0.144,
    sides: 16,
  })
  shaft({
    from: onAxis(0.784),
    to: onAxis(0.791),
    tint: '#659296',
    bottom: 0.121,
    top: 0.12,
    sides: 16,
  })

  // Le tracé part de l’objectif. La pente, la distance et l’azimut sont interprétés.
  if (!onTerrain) {
    const sight = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        onAxis(0.85),
        target.clone().addScaledVector(direction, -0.52),
      ]),
      new THREE.LineDashedMaterial({ color: '#d3e8b3', dashSize: 0.24, gapSize: 0.16 }),
    )
    sight.name = 'Ligne de vue vers Shiso'
    sight.computeLineDistances()
    root.add(sight)
  }

  const packY = height(2.84, -2.63)
  ovoid('#b4ab93', [0.54, 0.26, 0.39], { at: [2.84, packY + 0.23, -2.63] }).rotation.y = 0.32
  ovoid('#d0c3a5', [0.41, 0.13, 0.29], { at: [2.82, packY + 0.37, -2.66] }).rotation.y = 0.32
  for (const x of [2.65, 3.01]) {
    box('#7a6e58', [0.045, 0.024, 0.56], [x, packY + 0.46, -2.65]).rotation.y = 0.32
  }
  ovoid('#c6bc9d', [0.34, 0.21, 0.28], { at: [0.5, height(0.5, -2.62) + 0.16, -2.62] })
  box('#b2a796', [0.78, 0.12, 0.55], [-0.71, height(-0.71, -0.34) + 0.025, -0.34]).rotation.y = 0.14
  ovoid('#74766d', [0.63, 0.46, 0.48], {
    at: [-1.72, height(-1.72, -2.72) + 0.24, -2.72],
    angular: true,
  }).rotation.y = 0.42
}

export function buildLookoutEquipment(azimuth: number) {
  const kit = atlasKit()
  addEquipment(kit, true)
  const ground = height(scopeX, scopeZ)
  for (const piece of kit.root.children) piece.position.y -= ground
  addBorder(kit, true)
  const wall = atlasKit()
  addWall(wall)
  // The field model already supplies the slope. Sink the base of the
  // lookout masonry so it follows the actual ground around the scope.
  wall.root.position.set(0, -2.61, 0)
  kit.root.add(wall.root)
  kit.root.position.set(-scopeX, 0, -scopeZ)
  const lookout = new THREE.Group()
  lookout.name = 'Longue-vue et sacs du poste de Goreinu'
  lookout.rotation.y = Math.atan2(towerZ - scopeZ, towerX - scopeX) - azimuth
  lookout.add(kit.root)
  return lookout
}

function addBorder({ tree, ovoid }: Kit, onTerrain = false) {
  const floor = onTerrain ? () => 0 : height
  const shrubs = ['#405f3b', '#4b6b3f', '#64804a', '#78884d']
  for (const [x, z, size] of [
    [-5.22, -1.9, 2.95],
    [-4.6, -4.4, 3.38],
    [-5.85, -4.77, 2.22],
    [4.78, -4.82, 2.5],
  ]) {
    tree([x, floor(x, z), z], size, shrubs[1])
  }

  for (let index = 0; index < 39; index += 1) {
    const x = index < 19 ? -6.32 + (index % 5) * 0.42 : 3.89 + (index % 7) * 0.42
    const z = -4.96 + (index % 13) * 0.45
    const size = 0.28 + (index % 5) * 0.06
    ovoid(shrubs[index % shrubs.length], [size, size * 0.71, size * 0.88], {
      at: [x, floor(x, z) + size * 0.33, z],
      angular: true,
    }).rotation.y = index * 0.63
  }
  for (let index = 0; index < 14; index += 1) {
    const x = (index - 6.5) * 0.87
    const z = ledge(x) + 0.83 + Math.sin(index * 2.1) * 0.44
    const size = 0.34 + (index % 4) * 0.085
    ovoid('#797461', [size * 1.36, size, size * 0.86], {
      at: [x, floor(x, z) + 0.05, z],
      angular: true,
    }).rotation.set(0.29, index * 1.12, 0.2)
  }
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Poste d’observation de Goreinu'
  // Le muret, le bloc gris et les sacs reprennent le contrechamp de l’OVA.
  addTerrain(kit)
  addWall(kit)
  addEquipment(kit)
  addBorder(kit)

  const tower = buildTower()
  tower.name = 'Tour de Shiso en contrebas'
  tower.scale.setScalar(towerScale)
  tower.position.set(towerX, height(towerX, towerZ), towerZ)
  tower.rotation.y = -0.34
  kit.root.add(tower)
  return kit.root
}
