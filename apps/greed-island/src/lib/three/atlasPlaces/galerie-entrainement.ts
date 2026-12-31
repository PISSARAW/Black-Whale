import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]
type Section = { outer: THREE.Vector3[]; inner: THREE.Vector3[] }
type Station = { z: number; shift: number; shoulder: number; height: number }
type Butte = {
  stations: Station[]
  section?: { start: number; end: number }
  front?: number
  bore?: number
}

const surfaceTone = ['#9b6247', '#b88055', '#a16c4b', '#cc9768', '#bd895e']
const earthTone = ['#976c4d', '#a77b54', '#bf9369', '#87624a', '#b58961']
const interiorTone = ['#614635', '#70513e', '#5a4739', '#634d3e', '#55463b']
const fractureTone = ['#c19774', '#ba8b64', '#b07f59', '#d2ab81', '#c49770']

// Both profiles run from the left foot to the right foot. Their central joints
// give the cut a flat crest above an irregular, walkable vault.
const cliff = [
  [-3.8, 0],
  [-3.65, 1.63],
  [-3.35, 1.86],
  [-3.39, 3.42],
  [-2.84, 3.65],
  [-2.76, 5.3],
  [-1.97, 5.57],
  [-0.08, 5.51],
  [2.03, 5.51],
  [2.58, 4.08],
  [2.54, 3.8],
  [3.19, 3.54],
  [3.25, 1.62],
  [3.86, 0],
] as const

const vault = [
  [-1.1, 0],
  [-1.04, 0.53],
  [-1.01, 0.83],
  [-0.92, 1.37],
  [-0.87, 1.67],
  [-0.61, 2.03],
  [-0.35, 2.35],
  [0.02, 2.46],
  [0.38, 2.36],
  [0.64, 2.12],
  [0.78, 1.87],
  [0.88, 1.47],
  [0.93, 0.69],
  [1.12, 0],
] as const

const crown = 7
const foot = vault.length - 1

function profiles(station: Station, index: number, bore: number): Section {
  const { z, shift, shoulder, height } = station
  const outer = cliff.map(([x, y], i) => {
    const tremor = Math.sin(i * 2.7 + index * 1.95)
    return new THREE.Vector3(
      shift + x * shoulder + tremor * 0.06,
      y * height * (1 + tremor * 0.018),
      z + 0.19 * tremor,
    )
  })
  const inner = vault.map(([x, y], i) => {
    const tremor = Math.sin(i * 1.9 + index * 3.1)
    return new THREE.Vector3(
      shift + x * bore * (1 + tremor * 0.08),
      y * bore * (1 + tremor * 0.045),
      z + 0.12 * tremor,
    )
  })
  return { outer, inner }
}

function stoneSurface() {
  const positions: number[] = []
  const colors: number[] = []

  function triangle(vertices: THREE.Vector3[], tone: string, light = 1) {
    const color = new THREE.Color(tone).multiplyScalar(light)
    for (const vertex of vertices) {
      positions.push(vertex.x, vertex.y, vertex.z)
      colors.push(color.r, color.g, color.b)
    }
  }

  function quad([a, b, c, d]: THREE.Vector3[], tone: string, light = 1) {
    triangle([a, b, c], tone, light)
    triangle([a, c, d], tone, light * 0.94)
  }

  function mesh() {
    const geometry = new THREE.BufferGeometry()
      .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geometry.computeVertexNormals()
    return new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }),
    )
  }

  return { triangle, quad, mesh }
}

function closeProfile(
  surface: ReturnType<typeof stoneSurface>,
  points: THREE.Vector3[],
  tones: string[],
) {
  const profile = points.map(({ x, y }) => new THREE.Vector2(x, y))
  const triangles = THREE.ShapeUtils.triangulateShape(profile, [])
  for (const [index, [a, b, c]] of triangles.entries()) {
    const center = points[a].clone().add(points[b]).add(points[c]).divideScalar(3)
    center.z -= 0.06
    surface.triangle([points[a], points[b], center], tones[index % tones.length])
    surface.triangle([points[b], points[c], center], tones[(index + 2) % tones.length])
    surface.triangle([points[c], points[a], center], tones[(index + 3) % tones.length])
  }
}

function butte({ stations, section, front = section?.end, bore = 1 }: Butte) {
  const rock = stoneSurface()
  const slices = stations.map((station, index) => profiles(station, index, bore))
  const last = slices.length - 1

  function face(index: number, from: number, tones: string[]) {
    const { inner, outer } = slices[index]
    for (let i = from; i < foot; i++) {
      rock.quad([outer[i], outer[i + 1], inner[i + 1], inner[i]], tones[(i * 3) % tones.length])
    }
  }

  function span(index: number, limit: number, solid: boolean) {
    const a = slices[index]
    const b = slices[index + 1]
    for (let i = 0; i < limit; i++) {
      const shade = 0.86 + 0.14 * Math.abs(Math.sin(i * 1.9 + index * 2.8))
      rock.quad([a.outer[i], b.outer[i], b.outer[i + 1], a.outer[i + 1]], surfaceTone[i % 5], shade)
      if (!solid) {
        rock.quad(
          [a.inner[i], a.inner[i + 1], b.inner[i + 1], b.inner[i]],
          interiorTone[(i + index) % 5],
        )
      }
    }
    if (limit === crown) {
      rock.quad(
        [a.inner[crown], b.inner[crown], b.outer[crown], a.outer[crown]],
        fractureTone[index % 5],
      )
    }
  }

  face(0, 0, surfaceTone)

  function joinRockSlices() {
    for (let i = 0; i < last; i++) {
      const cut = section && i >= section.start && i < section.end
      span(i, cut ? crown : foot, front !== undefined && i >= front)
    }
  }
  joinRockSlices()
  if (section) {
    face(section.start, crown, fractureTone)
    face(section.end, crown, fractureTone)
  }
  if (front !== undefined) {
    closeProfile(rock, slices[front].inner, interiorTone)
    closeProfile(rock, slices[last].outer, surfaceTone)
  } else {
    face(last, 0, surfaceTone)
  }
  return rock.mesh()
}

function ground() {
  const edge = [
    [-11.4, 5.5],
    [-8.7, 9.0],
    [-4.3, 10.1],
    [1.0, 9.3],
    [6.8, 8.6],
    [10.5, 5.1],
    [11.2, 0.6],
    [10.1, -5.9],
    [6.7, -9.4],
    [1.1, -9.6],
    [-3.7, -9.2],
    [-9.3, -7.3],
  ]
  const shape = new THREE.Shape(edge.map(([x, z]) => new THREE.Vector2(x, -z)))
  const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.52, bevelEnabled: false })
    .rotateX(-Math.PI / 2)
    .translate(0, -0.52, 0)
  return new THREE.Mesh(
    slab,
    ['#b6885f', '#71503d'].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 1 })),
  )
}

function debris({ ovoid }: Kit, [x, y, z]: Point, size: number) {
  ovoid('#ad8057', [size, size * 0.35, size * 0.8], { at: [x, y + size * 0.13, z], angular: true })
  for (let i = 0; i < 36; i++) {
    const angle = i * 2.39996
    const spread = Math.sqrt((i + 1) / 36)
    const chip = size * (0.055 + ((i * 13) % 17) * 0.009)
    ovoid(earthTone[i % earthTone.length], [chip, chip * 0.68, chip * 0.85], {
      at: [
        x + Math.cos(angle) * size * spread,
        y + size * Math.max(0.02, (0.88 - spread) * 0.48) + chip * 0.24,
        z + Math.sin(angle) * size * spread * 0.81,
      ],
      angular: true,
    }).rotation.set(i * 0.6, angle, i * 0.47)
  }
}

function toolMarks(rock: THREE.Mesh, trace: { x: number; z: number }) {
  const marks = stoneSurface()
  const ray = new THREE.Raycaster()
  const towardRock = new THREE.Vector3(0, 0, -1)
  function project(x: number, y: number) {
    ray.set(new THREE.Vector3(x, y, trace.z), towardRock)
    const hit = ray.intersectObject(rock)[0]
    return new THREE.Vector3(x, y, hit.point.z + 0.014)
  }

  for (let i = 0; i < 14; i++) {
    const x = trace.x + 0.52 * Math.sin(i * 1.8)
    const y = 0.45 + ((i * 7) % 13) * 0.12
    marks.triangle(
      [project(x, y), project(x + 0.095, y + 0.145), project(x + 0.16, y + 0.19)],
      '#a58063',
    )
  }
  return marks.mesh()
}

function wheelbarrow() {
  const { root, box, tube, gable } = atlasKit()
  root.name = 'Brouette et éclats sous la voûte'
  root.position.set(-4.05, 0, -1.75)
  root.rotation.y = -0.24
  tube({
    color: '#392e27',
    top: 0.21,
    bottom: 0.21,
    height: 0.12,
    at: [0, 0.23, -0.47],
    sides: 14,
  }).rotation.z = Math.PI / 2
  tube({
    color: '#8e795f',
    top: 0.081,
    bottom: 0.081,
    height: 0.16,
    at: [0, 0.23, -0.47],
    sides: 10,
  }).rotation.z = Math.PI / 2
  box('#76594a', [0.42, 0.08, 0.64], [0, 0.43, -0.13])
  for (const side of [-1, 1]) {
    box('#826553', [0.05, 0.22, 0.76], [side * 0.23, 0.53, -0.13]).rotation.z = -side * 0.31
    box('#6c4930', [0.06, 0.065, 1.32], [side * 0.155, 0.41, 0.14]).rotation.x = -0.29
    box('#615043', [0.045, 0.34, 0.05], [side * 0.14, 0.2, 0.22]).rotation.x = 0.18
  }
  for (const z of [-0.46, 0.2]) {
    box('#8e6e55', [0.46, 0.22, 0.045], [0, 0.53, z]).rotation.x = 0.28
  }
  gable('#af8057', [0.39, 0.18, 0.42], [0, 0.47, -0.13]).rotation.y = 0.12
  return root
}

function shovel() {
  const { root, tube, box } = atlasKit()
  root.name = 'Pelle à l’entrée du chantier'
  root.position.set(-5.45, 0.08, 5.2)
  root.rotation.z = -0.25
  root.rotation.x = 0.43
  box('#837e72', [0.235, 0.32, 0.055], [0, 0.12, 0])
  tube({ color: '#7f552e', top: 0.032, bottom: 0.036, height: 0.99, at: [0, 0.66, 0], sides: 8 })
  box('#554331', [0.21, 0.063, 0.068], [0, 1.16, 0])
  return root
}

export function buildBreach() {
  const breach = butte({
    stations: [
      { z: -1.15, shift: 5.22, shoulder: 0.77, height: 0.69 },
      { z: -2.32, shift: 5.39, shoulder: 0.93, height: 0.79 },
      { z: -3.74, shift: 5.17, shoulder: 0.96, height: 0.8 },
      { z: -5.27, shift: 4.76, shoulder: 0.87, height: 0.77 },
      { z: -6.9, shift: 4.36, shoulder: 0.73, height: 0.68 },
    ],
  })
  breach.name = 'Butte percée et sortie au pied du relief'
  return breach
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  const { root, ovoid } = kit
  root.name = 'Galeries d’entraînement creusées à la pelle'
  if (!onTerrain) root.add(ground())

  // The diorama brings together three recorded phases of excavation.
  const notch = butte({
    stations: [
      { z: 5.85, shift: 3.8, shoulder: 0.46, height: 0.44 },
      { z: 5.4, shift: 3.86, shoulder: 0.49, height: 0.48 },
      { z: 4.27, shift: 3.75, shoulder: 0.47, height: 0.46 },
      { z: 3.02, shift: 3.6, shoulder: 0.34, height: 0.27 },
    ],
    front: 1,
    bore: 0.34,
  })
  notch.name = 'Première encoche et éclats de roche'

  const workface = butte({
    stations: [
      { z: 4.1, shift: -4.5, shoulder: 0.96, height: 0.95 },
      { z: 2.7, shift: -4.39, shoulder: 1.06, height: 1.04 },
      { z: 1.2, shift: -4.26, shoulder: 1.01, height: 1.09 },
      { z: -0.27, shift: -4.21, shoulder: 0.94, height: 1.1 },
      { z: -2.05, shift: -4.06, shoulder: 0.93, height: 1.12 },
      { z: -3.55, shift: -3.9, shoulder: 1.0, height: 1.14 },
      { z: -4.36, shift: -4.03, shoulder: 0.93, height: 1.1 },
      { z: -6.35, shift: -4.24, shoulder: 0.8, height: 0.94 },
    ],
    section: { start: 2, end: 6 },
  })
  workface.name = 'Coupe longitudinale, voûte et front de taille'

  if (onTerrain) {
    // Keep the open, traversable breach aligned with the main path and its collision.
    const vault = buildBreach()
    vault.position.set(-4.9, 0, 4)
    workface.position.set(-6.3, 0, -0.75)
    notch.position.set(4.95, 0, -1.65)
    const cart = wheelbarrow()
    cart.position.set(-2.2, 0, 3.75)
    const spade = shovel()
    spade.position.set(1.4, 0, 3.8)
    const marks = toolMarks(workface, { x: -4.03, z: -4.19 })
    marks.position.copy(workface.position)
    root.add(notch, workface, vault, spade, cart, marks)
  } else {
    root.add(
      notch,
      workface,
      buildBreach(),
      shovel(),
      wheelbarrow(),
      toolMarks(workface, { x: -4.03, z: -4.19 }),
    )
  }

  debris(kit, [-1.42, 0, 5.35], 1.62)
  debris(kit, [6.55, 0, 0.37], 1.03)
  debris(kit, [3.17, 0, -7.42], 0.79)
  debris(kit, [-3.91, 0, -3.51], 0.53)
  debris(kit, [4.57, 0, 6.46], 0.43)

  for (const [index, [x, z, size]] of [
    [-9.13, 4.1, 0.68],
    [-8.51, 2.55, 0.74],
    [-8.81, -3.4, 0.54],
    [7.6, -6.77, 0.62],
    [8.44, -0.04, 0.43],
    [7.31, 1.61, 0.29],
    [-7.72, 6.81, 0.35],
    [-0.11, 6.58, 0.4],
    [-2.42, 6.74, 0.22],
    [-3.68, 5.29, 0.16],
    [-4.22, 3.94, 0.11],
    [-6.65, 5.33, 0.28],
    [3.9, 0.36, 0.32],
    [4.81, 0.14, 0.16],
    [5.14, 1.07, 0.22],
    [8.92, -4.2, 0.61],
  ].entries()) {
    ovoid(earthTone[index % 5], [size, size * 0.57, size * 0.73], {
      at: [x, size * 0.23, z],
      angular: true,
    }).rotation.y = index * 1.9
  }

  for (const [x, z, size] of [
    [-8.8, 7.1, 0.47],
    [-10.2, -1.3, 0.43],
    [7.58, 5.52, 0.53],
    [9.31, -1.94, 0.56],
  ]) {
    ovoid('#77704e', [size, size * 0.24, size * 0.57], { at: [x, size * 0.12, z], angular: true })
  }
  return root
}
