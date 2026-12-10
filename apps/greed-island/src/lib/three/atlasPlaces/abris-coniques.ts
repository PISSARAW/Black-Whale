import * as THREE from 'three'
import {
  shelterDoorFraction,
  shelterDoorHalf,
  shelterPlanks,
  type ShelterSite,
} from '../../conicalShelters'
import { atlasKit } from '../atlasKit'

const shelterProfile = [
  [0, 1],
  [0.07, 0.99],
  [0.24, 0.89],
  [0.47, 0.68],
  [0.67, 0.46],
  [0.83, 0.28],
  [0.94, 0.14],
  [0.985, 0.065],
  [1, 0],
] as const
const bandLevels = [
  [0.677, 0.701],
  [0.753, 0.779],
  [0.828, 0.847],
]
const shelterLayouts = [
  {
    x: -8.7,
    z: 2.8,
    radius: 3.65,
    height: 7.7,
    turn: 0.32,
    clay: '#ca9e6d',
    bands: 3,
    frame: true,
  },
  {
    x: -1.6,
    z: 3.1,
    radius: 2.25,
    height: 4.7,
    turn: 0.49,
    clay: '#bc8e65',
    bands: 2,
    frame: false,
  },
  {
    x: 5.2,
    z: -0.5,
    radius: 3.25,
    height: 6.85,
    turn: 0.23,
    clay: '#d3ac7f',
    bands: 3,
    frame: true,
  },
  {
    x: 11.6,
    z: 0.3,
    radius: 1.75,
    height: 3.95,
    turn: -0.14,
    clay: '#ba8b64',
    bands: 2,
    frame: true,
  },
  {
    x: -12,
    z: -4.5,
    radius: 2.15,
    height: 4.95,
    turn: 0.66,
    clay: '#b28564',
    bands: 2,
    frame: false,
  },
  {
    x: -3.4,
    z: -5.3,
    radius: 2.65,
    height: 5.8,
    turn: 0.12,
    clay: '#c69a72',
    bands: 3,
    frame: false,
  },
  {
    x: 9.2,
    z: -6.5,
    radius: 2.3,
    height: 5.15,
    turn: 0.64,
    clay: '#c3956e',
    bands: 2,
    frame: false,
  },
]

const cliffProfile = [
  [0, 1, '#a27962'],
  [0.14, 0.97, '#956e5d'],
  [0.28, 0.79, '#bb8d71'],
  [0.41, 0.77, '#ad7b66'],
  [0.47, 0.78, '#956c5f'],
  [0.55, 0.68, '#be9274'],
  [0.7, 0.65, '#b28065'],
  [0.76, 0.67, '#a47963'],
  [0.82, 0.61, '#c49878'],
  [0.96, 0.59, '#b18267'],
  [1, 0.49, '#c09170'],
] as const

const playableProfile = [
  [0, 1],
  [0.2, 0.99],
  [0.47, 0.94],
  [0.63, 0.84],
  [0.75, 0.61],
  [0.9, 0.28],
  [1, 0],
] as const

function radiusAt(profile: readonly (readonly [number, number])[], level: number) {
  const upper = profile.findIndex(([y]) => y >= level)
  if (upper <= 0) return profile[0][1]
  const [lowY, lowRadius] = profile[upper - 1]
  const [highY, highRadius] = profile[upper]
  return THREE.MathUtils.lerp(lowRadius, highRadius, (level - lowY) / (highY - lowY))
}

type ShelterLayout = (typeof shelterLayouts)[number]

function shelter(layout: ShelterLayout, site?: ShelterSite) {
  const { root, box, mesh } = atlasKit()
  const { x, z, clay, bands, frame } = layout
  const { radius, height, turn } = site ?? layout
  const profile = site ? playableProfile : shelterProfile
  const section = (level: number) => radiusAt(profile, level)
  root.position.set(x, 0.015, z)
  root.rotation.y = turn

  const doorway = site ? shelterDoorFraction : 0.37
  const halfWidth = site ? shelterDoorHalf : Math.min(0.65, radius * 0.22)
  const backZ = radius * 0.26
  const bandsToDraw = bandLevels.slice(0, bands)
  const levels = [...profile.map(([y]) => y), doorway, ...bandsToDraw.flat()].sort((a, b) => a - b)
  const segments = 36
  const frontSegments = 8
  const atMouth = Math.asin(halfWidth / (radius * section(doorway)))
  const positions: number[] = []
  const normals: number[] = []
  const geometry = new THREE.BufferGeometry()

  function vertex(level: number, angle: number) {
    const slope =
      (section(Math.min(1, level + 0.001)) - section(Math.max(0, level - 0.001))) /
      (Math.min(1, level + 0.001) - Math.max(0, level - 0.001))
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)]
    const localRadius = section(level) * radius
    const normal = new THREE.Vector3(sin, (-slope * radius) / height, cos).normalize()
    positions.push(sin * localRadius, level * height, cos * localRadius)
    normals.push(...normal)
  }

  function surface(low: number, high: number, acrossFront: boolean) {
    const start = (level: number) => {
      if (acrossFront) return -atMouth
      return level >= doorway ? atMouth : Math.asin(halfWidth / (radius * section(level)))
    }
    const count = acrossFront ? frontSegments : segments
    for (let i = 0; i < count; i++) {
      const angle = (level: number, index: number) => {
        const first = start(level)
        const last = acrossFront ? atMouth : 2 * Math.PI - first
        return THREE.MathUtils.lerp(first, last, index / count)
      }
      vertex(low, angle(low, i))
      vertex(low, angle(low, i + 1))
      vertex(high, angle(high, i))
      vertex(high, angle(high, i))
      vertex(low, angle(low, i + 1))
      vertex(high, angle(high, i + 1))
    }
  }

  for (let i = 1; i < levels.length; i++) {
    const low = levels[i - 1]
    const high = levels[i]
    const start = positions.length / 3
    surface(low, high, false)
    if (low >= doorway) surface(low, high, true)
    const band = bandsToDraw.findIndex(([floor, ceiling]) => low >= floor && high <= ceiling)
    geometry.addGroup(start, positions.length / 3 - start, band + 1)
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  const materials = [clay, '#915444', '#a06551', '#995849'].map(
    (color) =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.96,
        side: site ? THREE.DoubleSide : THREE.FrontSide,
      }),
  )
  const shell = new THREE.Mesh(geometry, materials)
  shell.name = 'Enveloppe et bandeaux'
  root.add(shell)

  const entranceHeight = doorway * height
  if (!site) {
    const recess = new THREE.Mesh(
      new THREE.PlaneGeometry(halfWidth * 2, entranceHeight),
      new THREE.MeshBasicMaterial({ color: '#231917' }),
    )
    recess.position.set(0, entranceHeight / 2, backZ)
    root.add(recess)
  }

  const mouthZ = (level: number, atX: number) =>
    Math.sqrt((section(level) * radius) ** 2 - atX ** 2)
  const jambPositions: number[] = []
  function quad(
    a: readonly number[],
    b: readonly number[],
    c: readonly number[],
    d: readonly number[],
  ) {
    jambPositions.push(...a, ...b, ...c, ...a, ...c, ...d)
  }
  const sillLevels = levels.filter((level) => level <= doorway)
  for (let i = 1; i < sillLevels.length; i++) {
    const low = sillLevels[i - 1]
    const high = sillLevels[i]
    for (const side of [-1, 1]) {
      const edgeX = side * halfWidth
      const outerLow = [edgeX, low * height, mouthZ(low, edgeX)]
      const outerHigh = [edgeX, high * height, mouthZ(high, edgeX)]
      const innerLow = [edgeX, low * height, backZ]
      const innerHigh = [edgeX, high * height, backZ]
      if (side > 0) quad(outerLow, outerHigh, innerHigh, innerLow)
      else quad(innerLow, innerHigh, outerHigh, outerLow)
    }
  }
  for (let i = 0; i < frontSegments; i++) {
    const frontRadius = section(doorway) * radius
    const left = THREE.MathUtils.lerp(-atMouth, atMouth, i / frontSegments)
    const right = THREE.MathUtils.lerp(-atMouth, atMouth, (i + 1) / frontSegments)
    const leftX = Math.sin(left) * frontRadius
    const rightX = Math.sin(right) * frontRadius
    quad(
      [leftX, entranceHeight, backZ],
      [rightX, entranceHeight, backZ],
      [rightX, entranceHeight, Math.cos(right) * frontRadius],
      [leftX, entranceHeight, Math.cos(left) * frontRadius],
    )
  }
  const reveal = mesh(
    'seuil',
    () => {
      const result = new THREE.BufferGeometry()
      result.setAttribute('position', new THREE.Float32BufferAttribute(jambPositions, 3))
      result.computeVertexNormals()
      return result
    },
    '#624536',
    [0, 0, 0],
  )
  reveal.name = 'Tableaux et sous-face du seuil'

  const sillDepth = radius * 0.28
  box(
    frame ? '#a9815c' : '#9a7154',
    [halfWidth * (frame ? 2.6 : 2), 0.085, sillDepth],
    [0, 0.027, radius + 0.06 - sillDepth / 2],
  )
  if (frame) {
    const trim: number[] = []
    function strip(x0: number, x1: number, y0: number, y1: number) {
      const project = (atX: number, level: number) => [
        atX,
        level * height,
        mouthZ(level, atX) + 0.04,
      ]
      const a = project(x0, y0)
      const b = project(x1, y0)
      const c = project(x1, y1)
      const d = project(x0, y1)
      trim.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
    const outer = halfWidth + 0.13
    for (let i = 1; i < sillLevels.length; i++) {
      strip(-outer, -halfWidth, sillLevels[i - 1], sillLevels[i])
      strip(halfWidth, outer, sillLevels[i - 1], sillLevels[i])
    }
    for (let i = 0; i < frontSegments; i++) {
      strip(
        THREE.MathUtils.lerp(-outer, outer, i / frontSegments),
        THREE.MathUtils.lerp(-outer, outer, (i + 1) / frontSegments),
        doorway,
        doorway + 0.025,
      )
    }
    mesh(
      'encadrement',
      () => {
        const result = new THREE.BufferGeometry()
        result.setAttribute('position', new THREE.Float32BufferAttribute(trim, 3))
        result.computeVertexNormals()
        return result
      },
      '#bc8a61',
      [0, 0, 0],
    ).name = 'Encadrement du seuil'
  }

  if (site) furnishShelter({ box, mesh }, site)

  return root
}

type Point = readonly [number, number]

function ground() {
  const outline: Point[] = [
    [-16.5, -12],
    [-9, -15],
    [6.8, -14.6],
    [14.4, -11.9],
    [17.2, -4],
    [16, 5],
    [12.5, 10.1],
    [4.1, 12],
    [-4.7, 11.7],
    [-13, 9.5],
    [-17, 4],
    [-17.2, -4.4],
  ]
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)))
  const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.65, bevelEnabled: false })
  slab.rotateX(-Math.PI / 2)
  slab.translate(0, -0.65, 0)
  return new THREE.Mesh(slab, [
    new THREE.MeshStandardMaterial({ color: '#b48b64', roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: '#755243', roughness: 1 }),
  ])
}

function cliff(x: number, z: number, wide: number, deep: number, tall: number, seed: number) {
  const positions: number[] = []
  const colors: number[] = []
  const angles = 17
  const rings = cliffProfile.map(([y, scale], level) =>
    Array.from({ length: angles }, (_, i) => {
      const angle = (i / angles) * 2 * Math.PI
      const shoulder = 1 + 0.13 * Math.sin(i * 5 + seed) + 0.06 * Math.cos(i * 9 + level * 0.7)
      const ripple = 0.035 * Math.sin(i * 0.9 + level * 0.5 + seed) * y
      return new THREE.Vector3(
        x + wide * Math.cos(angle) * scale * shoulder - y * wide * 0.09,
        tall * (y + ripple),
        z + deep * Math.sin(angle) * scale * shoulder - y * deep * 0.3,
      )
    }),
  )

  function triangle(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, color: THREE.Color) {
    positions.push(...a, ...b, ...c)
    for (let vertex = 0; vertex < 3; vertex++) colors.push(color.r, color.g, color.b)
  }
  for (let level = 1; level < rings.length; level++) {
    const previous = rings[level - 1]
    const current = rings[level]
    for (let i = 0; i < angles; i++) {
      const next = (i + 1) % angles
      const color = new THREE.Color(cliffProfile[level - 1][2])
      color.multiplyScalar(0.84 + ((i * 3 + seed) % 8) * 0.038)
      triangle(previous[i], current[i], previous[next], color)
      triangle(previous[next], current[i], current[next], color)
    }
  }
  const top = rings[rings.length - 1]
  const peak = new THREE.Vector3(x - wide * 0.09, tall * 1.018, z - deep * 0.3)
  const cap = new THREE.Color(cliffProfile[cliffProfile.length - 1][2])
  for (let i = 0; i < top.length; i++) triangle(peak, top[(i + 1) % angles], top[i], cap)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
}

function furnishShelter(kit: Pick<ReturnType<typeof atlasKit>, 'box' | 'mesh'>, site: ShelterSite) {
  const { box, mesh } = kit
  const { radius, index } = site
  mesh(
    'Sol de l’abri',
    () => new THREE.CylinderGeometry(radius * 0.985, radius * 0.985, 0.1, 36),
    '#ae835a',
    [0, -0.055, 0],
  )
  const [bed, chest] = shelterPlanks
  box('#6e4c33', [bed.width, bed.height, bed.depth], [bed.x, bed.height / 2, bed.z])
  box('#d7bb83', [bed.width, 0.09, bed.depth], [bed.x, 0.22, bed.z])
  box(
    index % 2 ? '#7a6951' : '#aa6d50',
    [bed.width + 0.016, 0.025, bed.depth * 0.62],
    [bed.x, 0.274, bed.z + 0.12],
  )
  box('#e3d4aa', [bed.width * 0.85, 0.045, 0.17], [bed.x, 0.282, bed.z - 0.29])
  box('#815538', [chest.width, chest.height, chest.depth], [chest.x, chest.height / 2, chest.z])
  box(
    '#a5774c',
    [chest.width + 0.03, 0.038, chest.depth + 0.025],
    [chest.x, chest.height + 0.02, chest.z],
  )
  box('#dac58a', [0.066, 0.065, 0.026], [chest.x, 0.23, chest.z + chest.depth / 2])
  box('#ad7352', [0.39, 0.012, 0.57], [0, 0.007, 0.17])
}

export function buildShelter(site: ShelterSite) {
  const root = shelter(shelterLayouts[site.index], site)
  root.position.set(0, 0, 0)
  return root
}

export function build(onTerrain = false): THREE.Group {
  const { root, ovoid } = atlasKit()
  root.name = 'Abris coniques sur la route de Masadora'
  if (!onTerrain) root.add(ground())
  root.add(
    cliff(-11.8, -9.5, 4.3, 3.9, 8.5, 2),
    cliff(-7.3, -11.2, 4.9, 3.4, 10.3, 3),
    cliff(-0.2, -11.5, 5.9, 3.5, 8.8, 5),
    cliff(6.6, -11.4, 5.2, 3.1, 10.8, 8),
    cliff(11.9, -9.8, 3.7, 3.3, 8.15, 13),
  )

  if (!onTerrain) for (const layout of shelterLayouts) root.add(shelter(layout))

  const stones = ['#9e755c', '#c39872', '#ac8062', '#b48c6a']
  for (let i = 0; i < 54; i++) {
    const x = -14.8 + ((i * 7.047) % 29.6)
    const z = i < 35 ? -6 + 1.9 * Math.sin(i * 3.1) : 6.25 + 2.05 * Math.sin(i * 5.3)
    const size = 0.08 + ((i * 5) % 11) * 0.039
    ovoid(
      stones[i % stones.length],
      [size, size * 0.53, size * 0.76],
      [x, size * 0.21, z],
      true,
    ).rotation.y = i * 1.74
  }
  for (const [x, z, width, angle] of [
    [-10.1, 7.9, 3.5, -0.16],
    [-2.7, 8.4, 4.3, 0.16],
    [4.3, 6.45, 3.9, 0.26],
    [11.1, 5.25, 3.35, 0.21],
  ]) {
    ovoid('#b9926d', [width, 0.017, 0.93], [x, 0.004, z]).rotation.y = angle
  }

  return root
}
