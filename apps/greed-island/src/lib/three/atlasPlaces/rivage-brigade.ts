import * as THREE from 'three'
import { atlasKit } from '../atlasKit'

type Kit = ReturnType<typeof atlasKit>

const halfWidth = 12
const inlandEdge = -8.7
const seaEdge = 10.1
const columns = 48
const origin = [0, 0, 0] as const
const { lerp, smoothstep } = THREE.MathUtils

function shore(x: number) {
  return (
    0.3 + Math.sin(x * 0.31) * 0.65 + Math.sin(x * 0.78) * 0.17 + 1.6 * (1 - smoothstep(x, -12, -6))
  )
}

function ground(x: number, z: number) {
  const distance = shore(x) - z
  const firstStep = smoothstep(distance, 0.2, 1.02)
  const secondStep = smoothstep(
    distance,
    1.75 + 0.37 * Math.sin(x * 0.58),
    2.26 + 0.37 * Math.sin(x * 0.58),
  )
  const woods = 1 - smoothstep(z + 0.56 * Math.cos(x * 0.55), -7.65, -4.1)
  return (
    0.021 +
    0.22 * firstStep +
    0.36 * secondStep +
    0.04 * secondStep * Math.sin(x * 1.6 + z * 2.1) +
    woods * (0.56 + 0.31 * Math.cos(x * 0.81))
  )
}

function geometry(positions: number[], indices: number[]) {
  const surface = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setIndex(indices)
  surface.computeVertexNormals()
  return surface
}

function addCoast({ root, mesh, box }: Kit) {
  const sand = new THREE.Color('#73827d')
  const darkSoil = new THREE.Color('#394b52')
  const lightSoil = new THREE.Color('#67767b')
  const forestFloor = new THREE.Color('#334841')
  const tint = new THREE.Color()
  const vertices: number[] = []
  const colors: number[] = []
  const faces: number[] = []
  const sides: number[] = []
  const sideFaces: number[] = []
  const rows = 30

  function addCut(a: number, b: number) {
    const [ax, ay, az] = vertices.slice(a * 3, a * 3 + 3)
    const [bx, by, bz] = vertices.slice(b * 3, b * 3 + 3)
    const offset = sides.length / 3
    sides.push(ax, ay, az, bx, by, bz, ax, -0.14, az, bx, -0.14, bz)
    sideFaces.push(offset, offset + 2, offset + 1, offset + 1, offset + 2, offset + 3)
  }

  function joinCoastMesh(column: number, row: number) {
    const a = column * (rows + 1) + row
    const b = a + rows + 1
    if (column < columns && row < rows) faces.push(a, b, a + 1, a + 1, b, b + 1)
    if (column > 0 && row === rows) addCut(a, a - rows - 1)
    if (row > 0 && column === 0) addCut(a, a - 1)
    if (row > 0 && column === columns) addCut(a - 1, a)
  }

  for (let column = 0; column <= columns; column++) {
    const x = lerp(-halfWidth, halfWidth, column / columns)
    const edge = shore(x)
    for (let row = 0; row <= rows; row++) {
      const z = lerp(edge, inlandEdge, row / rows)
      const distance = edge - z
      const mottling =
        0.48 + 0.23 * Math.sin(x * 1.8 + z * 0.7) + 0.17 * Math.cos(z * 2.1 - x * 0.96)
      tint.copy(darkSoil).lerp(lightSoil, mottling)
      tint.lerp(sand, 1 - smoothstep(distance, 0.03, 1.15))
      tint.lerp(forestFloor, 1 - smoothstep(z + 0.45 * Math.sin(x), -6.2, -3.4))
      vertices.push(x, ground(x, z), z)
      colors.push(tint.r, tint.g, tint.b)

      joinCoastMesh(column, row)
    }
  }

  const surface = geometry(vertices, faces).setAttribute(
    'color',
    new THREE.Float32BufferAttribute(colors, 3),
  )
  root.add(
    new THREE.Mesh(
      surface,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97 }),
    ),
  )
  mesh('coupe du terrain', () => geometry(sides, sideFaces), { color: '#26363a', at: origin })
  box(
    '#223943',
    [halfWidth * 2, 0.36, seaEdge - inlandEdge],
    [0, -0.32, (seaEdge + inlandEdge) / 2],
  )
}

function addWater({ root, mesh }: Kit) {
  const vertices: number[] = []
  const colors: number[] = []
  const faces: number[] = []
  const shallows = new THREE.Color('#426878')
  const sea = new THREE.Color('#233e56')
  const farWater = new THREE.Color('#39556a')
  const tint = new THREE.Color()
  const bands = [0, 0.37, 1.26, 2.9, 6.3, 10.7]

  for (let column = 0; column <= columns; column++) {
    const x = lerp(-halfWidth, halfWidth, column / columns)
    const edge = shore(x)
    for (const [row, distance] of bands.entries()) {
      const z = lerp(edge, seaEdge, distance / bands[bands.length - 1])
      vertices.push(x, 0.021 - 0.021 * smoothstep(distance, 0, 0.33), z)
      tint
        .copy(shallows)
        .lerp(sea, smoothstep(distance, 0, 3.2))
        .lerp(farWater, 0.51 * smoothstep(z, 8.3, seaEdge))
      colors.push(tint.r, tint.g, tint.b)
      const a = column * bands.length + row
      const b = a + bands.length
      if (column < columns && row + 1 < bands.length) faces.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }

  const surface = geometry(vertices, faces).setAttribute(
    'color',
    new THREE.Float32BufferAttribute(colors, 3),
  )
  root.add(
    new THREE.Mesh(
      surface,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 }),
    ),
  )
  const skirt = [
    -halfWidth,
    0,
    seaEdge,
    halfWidth,
    0,
    seaEdge,
    -halfWidth,
    -0.14,
    seaEdge,
    halfWidth,
    -0.14,
    seaEdge,
    -halfWidth,
    0.021,
    shore(-halfWidth),
    halfWidth,
    0.021,
    shore(halfWidth),
    -halfWidth,
    -0.14,
    shore(-halfWidth),
    halfWidth,
    -0.14,
    shore(halfWidth),
  ]
  mesh(
    'coupe de la mer',
    () => geometry(skirt, [0, 2, 1, 1, 2, 3, 4, 6, 0, 0, 6, 2, 1, 3, 5, 5, 3, 7]),
    { color: '#293f52', at: origin },
  )

  const foam: number[] = []
  const foamFaces: number[] = []
  for (let column = 0; column <= columns; column++) {
    const x = lerp(-halfWidth, halfWidth, column / columns)
    const z = shore(x) + 0.045 + 0.025 * Math.sin(x * 3.8)
    foam.push(x, 0.027, z, x, 0.025, z + 0.065 + 0.064 * smoothstep(Math.cos(x * 2.3), -1, 1))
    const a = column * 2
    if (column < columns) foamFaces.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }
  mesh('liseré d’écume', () => geometry(foam, foamFaces), { color: '#b2cace', at: origin })

  const ripples: number[] = []
  for (let index = 0; index < 69; index++) {
    const x = -11.9 + ((index * 17) % 69) * 0.34
    const z = lerp(shore(x) + 0.34, seaEdge - 0.28, ((index * 29) % 67) / 67)
    const end = Math.min(halfWidth, x + 0.34 + (index % 8) * 0.23)
    ripples.push(x, 0.024, z, end, 0.024, z + (shore(end) - shore(x)) * 0.24)
  }
  root.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute(
        'position',
        new THREE.Float32BufferAttribute(ripples, 3),
      ),
      new THREE.LineBasicMaterial({ color: '#9ab8cd', transparent: true, opacity: 0.32 }),
    ),
  )
}

function addVegetation({ mesh, ovoid, tree }: Kit) {
  const crowns = ['#243f3d', '#2a4842', '#34524a', '#395350']
  for (let row = 0; row < 3; row++) {
    for (let index = 0; index < 14; index++) {
      const x = -11 + index * 1.66 + 0.34 * Math.sin(index * 3.09 + row * 2.5)
      const z = -4.33 - row * 1.47 + 0.62 * Math.cos(index * 2.43 + row)
      const height = 2.4 + row * 0.4 + 0.68 * Math.sin(index * 2.59 + row * 1.71)
      const y = ground(x, z)
      tree([x, y, z], height, crowns[(index + row) % crowns.length])
      ovoid(crowns[(index + row + 2) % crowns.length], [0.64, 0.37, 0.52], {
        at: [x + 0.31, y + 0.21, z + 0.32],
        angular: true,
      })
    }
  }

  const blade = (height: number, lean: number) => [-0.043, 0, 0, 0.043, 0, 0, lean, height, 0.04]
  const grass = () =>
    geometry(
      [...blade(0.23, -0.08), ...blade(0.31, 0.025), ...blade(0.18, 0.11)],
      [0, 1, 2, 3, 4, 5, 6, 7, 8],
    )
  for (let index = 0; index < 58; index++) {
    const x = -11.7 + ((index * 23) % 59) * 0.39
    const z =
      index < 37
        ? -3.84 + 0.56 * Math.cos(index * 2.61) + 0.27 * Math.sin(x * 1.28)
        : shore(x) - 0.44 - 0.9 * (0.5 + 0.5 * Math.sin(index * 3.2))
    const tuft = mesh('touffe', grass, {
      color: index < 37 ? '#48635a' : '#687568',
      at: [x, ground(x, z) - 0.012, z],
    })
    tuft.material.side = THREE.DoubleSide
    tuft.rotation.y = index * 1.49
    tuft.scale.setScalar(0.53 + 0.43 * (0.5 + 0.5 * Math.cos(index * 2.9)))
  }
}

function addBoat(kit: Kit) {
  const { root, mesh, box, tube } = atlasKit()
  root.name = 'Bateau de la Brigade'
  const outline = [
    [-1.76, 0],
    [-1.12, -0.49],
    [0.32, -0.59],
    [1.32, -0.5],
    [1.57, -0.28],
    [1.57, 0.28],
    [1.32, 0.5],
    [0.32, 0.59],
    [-1.12, 0.49],
  ]
  const hull = ({
    bottom,
    top,
    bottomScale,
    topScale,
  }: {
    bottom: number
    top: number
    bottomScale: number
    topScale: number
  }) => {
    const vertices = outline.flatMap(([x, z]) => [
      x * bottomScale,
      bottom,
      z * bottomScale,
      x * topScale,
      top,
      z * topScale,
    ])
    vertices.push(0, top, 0)
    const indices = outline.flatMap((_, index) => {
      const a = index * 2
      const b = ((index + 1) % outline.length) * 2
      return [a, a + 1, b, b, a + 1, b + 1, a + 1, outline.length * 2, b + 1]
    })
    return geometry(vertices, indices)
  }
  mesh('coque', () => hull({ bottom: -0.15, top: 0.33, bottomScale: 0.81, topScale: 1 }), {
    color: '#26333e',
    at: origin,
  })
  mesh('plat-bord', () => hull({ bottom: 0.33, top: 0.38, bottomScale: 1, topScale: 0.96 }), {
    color: '#626b6e',
    at: origin,
  })
  box('#59686b', [1.19, 0.54, 0.84], [0.67, 0.65, 0])
  box('#778084', [1.33, 0.08, 0.98], [0.67, 0.94, 0])
  for (const side of [-1, 1]) {
    for (const x of [0.38, 0.74, 1.08]) {
      const window = box('#d3b88a', [0.22, 0.15, 0.021], [x, 0.75, side * 0.428])
      window.material.emissive.set('#d7a262')
      window.material.emissiveIntensity = 0.6
    }
  }
  tube({ color: '#536168', top: 0.035, bottom: 0.055, height: 0.68, at: [1.02, 1.28, 0], sides: 8 })
  tube({
    color: '#c6b28a',
    top: 0.055,
    bottom: 0.056,
    height: 0.093,
    at: [1.02, 1.63, 0],
    sides: 8,
  })
  root.position.set(1.3, 0, 5.85)
  root.rotation.y = 0.31
  kit.root.add(root)
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Rivage abordé par la Brigade fantôme'
  addCoast(kit)
  addWater(kit)
  addVegetation(kit)
  addBoat(kit)
  return kit.root
}
