import { storeAtlasHouse } from '@black-whale/island-kit/three/atlasHouseRegistry'
import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

const limestone = '#f1dfb8'
const shadow = '#37445d'
const blue = '#659db7'
const pink = '#d384a0'

function paving({ root, box }: Kit, displayBase = true) {
  const rows = 8
  const columns = 8
  const spacing = 1.38
  const center = 0.9
  const width = columns * spacing
  const depth = rows * spacing
  if (displayBase) box('#6e8881', [20.1, 0.58, 16.8], [0, -0.29, -1.02])
  box('#c0a682', [width + 0.55, 0.12, depth + 0.64], [0, 0.06, center])
  box(limestone, [width + 0.44, 0.055, 0.24], [0, 0.16, center + depth / 2 + 0.12])

  const tiles = new THREE.InstancedMesh(
    new THREE.BoxGeometry(spacing - 0.018, 0.04, spacing - 0.018),
    new THREE.MeshStandardMaterial({ roughness: 0.92 }),
    rows * columns,
  )
  tiles.name = 'Grandes dalles claires et sombres'
  const position = new THREE.Matrix4()
  const colors = [new THREE.Color('#f3eee1'), new THREE.Color('#313548')]
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const index = row * columns + column
      tiles.setMatrixAt(
        index,
        position.makeTranslation(
          (column - (columns - 1) / 2) * spacing,
          0.14,
          center + (row - (rows - 1) / 2) * spacing,
        ),
      )
      tiles.setColorAt(index, colors[(row + column) % colors.length])
    }
  }
  root.add(tiles)
}

export function buildParvisPaving() {
  const kit = atlasKit()
  paving(kit, false)
  plantedBorders(kit)
  return kit.root
}

export function buildParvisPavilion(side: number) {
  const kit = atlasKit()
  roundPavilion(
    kit,
    [0, 0, 0],
    side < 0
      ? { roof: blue, wall: '#e1e9e6', height: 1.73 }
      : { roof: pink, wall: '#e4a0b0', height: 1.02 },
  )
  return kit.root
}

function stripedDome(
  { mesh }: Kit,
  at: Point,
  style: {
    radius: number
    height: number
    bands: readonly string[]
    polarAngle?: number
  },
) {
  const { radius, height, bands, polarAngle = Math.PI / 2 } = style
  const arc = polarAngle / bands.length
  bands.forEach((color, index) => {
    const band = mesh(
      `dome-${radius}-${arc}-${index}`,
      () => new THREE.SphereGeometry(radius, 32, 5, 0, Math.PI * 2, index * arc, arc),
      { color, at },
    )
    band.scale.y = height / radius
  })
}

function roundPavilion(kit: Kit, at: Point, style: { roof: string; wall: string; height: number }) {
  const { tube, box } = kit
  const [x, y, z] = at
  const radius = 2.06
  tube({
    color: limestone,
    top: radius + 0.13,
    bottom: radius + 0.13,
    height: 0.19,
    at: [x, y + 0.095, z],
    sides: 32,
  })
  tube({
    color: style.wall,
    top: radius,
    bottom: radius,
    height: 0.88,
    at: [x, y + 0.6, z],
    sides: 32,
  })
  tube({
    color: limestone,
    top: radius + 0.09,
    bottom: radius + 0.09,
    height: 0.13,
    at: [x, y + 1.06, z],
    sides: 32,
  })
  stripedDome(kit, [x, y + 1.1, z], {
    radius: radius + 0.03,
    height: style.height,
    bands: [style.roof, style.roof, limestone, style.roof, style.roof],
  })

  for (const angle of [-1.22, -0.61, 0, 0.61, 1.22]) {
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    const sash = box(shadow, [0.39, 0.51, 0.095], [x + sin * radius, y + 0.61, z + cos * radius])
    sash.rotation.y = angle
    const mullion = box(
      limestone,
      [0.036, 0.49, 0.08],
      [x + sin * (radius + 0.055), y + 0.61, z + cos * (radius + 0.055)],
    )
    mullion.rotation.y = angle
  }
}

function arch(halfWidth: number, spring: number) {
  const profile = new THREE.Shape().moveTo(-halfWidth, 0).lineTo(-halfWidth, spring)
  profile.absarc(0, spring, halfWidth, Math.PI, 0, true)
  return profile.lineTo(halfWidth, 0)
}

function entrance(kit: Kit) {
  const { mesh, box, tube, ovoid } = kit
  const radius = 2.68
  const center = -6
  const cutoff = 1.15
  const halfFacade = Math.sin(cutoff) * radius
  const front = center + Math.cos(cutoff) * radius
  const spring = 1.37
  const wallHeight = 3.17
  const jambRadius = 0.99
  const archRadius = 1.22

  mesh(
    'pavilion-curved-threshold',
    () => {
      const ledgeRadius = radius + 0.12
      const edgeX = Math.sin(cutoff) * ledgeRadius
      const edgeZ = Math.cos(cutoff) * ledgeRadius
      const step = new THREE.Shape().moveTo(-edgeX, edgeZ)
      step.quadraticCurveTo(0, edgeZ + 0.77, edgeX, edgeZ)
      step.absarc(0, 0, ledgeRadius, Math.PI / 2 - cutoff, Math.PI / 2 + cutoff, true)
      step.closePath()
      return new THREE.ExtrudeGeometry(step, { depth: 0.18, bevelEnabled: false })
        .rotateX(Math.PI / 2)
        .translate(0, 0.18, 0)
    },
    { color: limestone, at: [0, 0, center] },
  )
  mesh(
    'pavilion-curved-wall',
    () =>
      new THREE.CylinderGeometry(
        radius,
        radius,
        wallHeight,
        36,
        1,
        true,
        cutoff,
        Math.PI * 2 - 2 * cutoff,
      ),
    { color: blue, at: [0, wallHeight / 2 + 0.16, center] },
  )
  mesh(
    'pavilion-arched-facade',
    () => {
      const shape = arch(archRadius, spring)
      shape.lineTo(halfFacade, 0).lineTo(halfFacade, wallHeight)
      shape.lineTo(-halfFacade, wallHeight).lineTo(-halfFacade, 0).closePath()
      return new THREE.ExtrudeGeometry(shape, { depth: 0.33, bevelEnabled: false })
    },
    { color: blue, at: [0, 0.16, front - 0.28] },
  )
  mesh(
    'pavilion-arch-surround',
    () => {
      const shape = arch(jambRadius, spring)
      shape.lineTo(archRadius, 0).lineTo(archRadius, spring)
      shape.absarc(0, spring, archRadius, 0, Math.PI, false)
      shape.lineTo(-archRadius, 0).closePath()
      return new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: false })
    },
    { color: limestone, at: [0, 0.16, front - 0.28] },
  )
  box('#323a53', [3.8, 2.85, 0.11], [0, 1.585, front - 1.1])

  for (const side of [-1, 1]) {
    const x = side * 1.77
    tube({
      color: limestone,
      top: 0.48,
      bottom: 0.48,
      height: 0.14,
      at: [x, 1.88, front + 0.08],
      sides: 24,
    }).rotation.x = Math.PI / 2
    tube({
      color: shadow,
      top: 0.39,
      bottom: 0.39,
      height: 0.14,
      at: [x, 1.88, front + 0.15],
      sides: 24,
    }).rotation.x = Math.PI / 2
    ovoid('#d7a765', [0.18, 0.12, 0.12], { at: [x, 2.66, front + 0.06] })
  }
  tube({
    color: limestone,
    top: radius + 0.07,
    bottom: radius + 0.07,
    height: 0.18,
    at: [0, 3.39, center],
    sides: 36,
  })
  stripedDome(kit, [0, 3.45, center], {
    radius: radius + 0.1,
    height: 1.69,
    bands: [blue, limestone, blue, limestone, blue, limestone],
  })
  tube({ color: '#c6a062', top: 0.16, bottom: 0.2, height: 0.46, at: [0, 5.18, center], sides: 14 })
  ovoid('#edb96a', [0.38, 0.37, 0.38], { at: [0, 5.5, center] })
}

function turret(kit: Kit, at: Point, style: { height: number; color: string; cap: string }) {
  const [x, y, z] = at
  const { tube, box, ovoid } = kit
  const { height, color, cap } = style
  tube({
    color: limestone,
    top: 0.62,
    bottom: 0.72,
    height: 0.23,
    at: [x, y + 0.115, z],
    sides: 20,
  })
  tube({ color, top: 0.49, bottom: 0.57, height, at: [x, y + height / 2 + 0.16, z], sides: 20 })
  for (const fraction of [0.29, 0.51, 0.86]) {
    tube({
      color: limestone,
      top: 0.59,
      bottom: 0.59,
      height: 0.11,
      at: [x, y + height * fraction + 0.16, z],
      sides: 20,
    })
  }
  for (const angle of [-0.75, 0, 0.75]) {
    const window = box(
      shadow,
      [0.12, 0.36, 0.055],
      [x + Math.sin(angle) * 0.505, y + height * 0.69, z + Math.cos(angle) * 0.505],
    )
    window.rotation.y = angle
  }
  const top = y + height + 0.16
  tube({ color: limestone, top: 0.63, bottom: 0.59, height: 0.2, at: [x, top, z], sides: 20 })
  stripedDome(kit, [x, top + 0.08, z], {
    radius: 0.62,
    height: 0.86,
    bands: [cap, limestone, cap],
  })
  ovoid('#e6b869', [0.15, 0.17, 0.15], { at: [x, top + 0.99, z] })
}

function plantedBorders({ box, ovoid, tree }: Kit) {
  for (const side of [-1, 1]) {
    box(limestone, [0.28, 0.24, 10.77], [side * 5.67, 0.13, 0.88])
    box('#7a8960', [2.85, 0.09, 5.2], [side * 7.24, 0.055, 3.7])
    for (const [index, z] of [1.73, 2.58, 3.43, 4.28, 5.13, 5.98].entries()) {
      const x = side * (6.34 + (index % 2) * 0.31)
      ovoid(index % 2 ? '#749353' : '#557e59', [0.62, 0.38, 0.55], {
        at: [x, 0.28, z],
        angular: true,
      })
      if (index % 2 === 0) {
        ovoid('#deb679', [0.11, 0.082, 0.1], { at: [x + side * 0.2, 0.49, z + 0.28] })
        ovoid('#e3abac', [0.11, 0.083, 0.12], { at: [x - side * 0.18, 0.54, z + 0.16] })
      }
    }
    for (const [x, z, height] of [
      [8.14, 2.04, 1.87],
      [8.05, 5.03, 1.53],
      [6.25, -5.9, 2.37],
    ]) {
      tree([side * x, 0.09, z], height, '#50775a')
    }
  }
}

export function buildParvisSurroundings(onTerrain = false) {
  const kit = atlasKit()
  const { root } = kit
  root.name = 'Parvis à damier de Masadora'

  // L’implantation rassemble les volumes identifiés autour d’un axe de marche libre.
  plantedBorders(kit)
  if (onTerrain)
    storeAtlasHouse(root, {
      at: [0, -6],
      size: [5.36, 3.17, 5.36],
      wall: blue,
      roof: '#537f9e',
      floors: 1,
      use: 'hall',
      shell: 'dome',
      name: 'Pavillon central du parvis',
    })
  else entrance(kit)

  const towers = [
    { x: -8.15, z: -6.73, height: 5.65, color: '#b390b5', cap: '#8476ad' },
    { x: -4.47, z: -6.98, height: 6.8, color: '#86aabf', cap: '#537f9e' },
    { x: 4.23, z: -7.24, height: 5.15, color: '#ddab72', cap: '#c87e7a' },
    { x: 8.52, z: -6.32, height: 6.02, color: '#8cab97', cap: '#5d8a85' },
  ]
  for (const { x, z, height, color, cap } of towers) {
    if (onTerrain)
      storeAtlasHouse(root, {
        at: [x, z],
        size: [1.2, height, 1.2],
        wall: color,
        roof: cap,
        floors: 2,
        shell: 'dome',
        use: 'workshop',
        name: 'Tour du parvis',
      })
    else turret(kit, [x, 0, z], { height, color, cap })
  }
  stripedDome(kit, [2.45, 6.28, -6.65], {
    radius: 0.57,
    height: 0.57,
    bands: ['#e5ad6e', pink, '#e5ad6e', pink, '#e5ad6e', pink],
    polarAngle: Math.PI,
  })
  return root
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Parvis à damier de Masadora'
  paving(kit)
  roundPavilion(kit, [-7.58, 0, -1.54], { roof: blue, wall: '#e1e9e6', height: 1.73 })
  roundPavilion(kit, [7.6, 0, -1.75], { roof: pink, wall: '#e4a0b0', height: 1.02 })
  kit.root.add(buildParvisSurroundings())
  return kit.root
}
