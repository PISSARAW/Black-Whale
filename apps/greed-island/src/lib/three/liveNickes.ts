import * as THREE from 'three'
import {
  nickes,
  nickesDais,
  nickesGrade,
  nickesSections,
} from '@black-whale/island-kit/narrativeInteriors'
import { offset } from '@black-whale/island-kit/placeLayout'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { guideSign } from '@black-whale/island-kit/three/props'
import { foundationHeight, seededRandom, worldPoint } from './terrainSurface'

type Section = (typeof nickesSections)[number]
type Vertex = [number, number, number]
type Triangle = [Vertex, Vertex, Vertex, string]

const tones = ['#65534a', '#746253', '#7c6757', '#655a4f', '#5b4b42', '#796453']
const outerTones = ['#4c5850', '#55564d', '#62635a', '#4b5249', '#5d6055']
const angles = [0, 0.38, 0.8, 1.18, 1.64, 2.04, 2.44, 2.82, Math.PI]

function facetMesh(triangles: Triangle[]) {
  const vertices: number[] = []
  const colors: number[] = []
  for (const [a, b, c, tone] of triangles) {
    vertices.push(...a, ...b, ...c)
    const color = new THREE.Color(tone)
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    side: THREE.DoubleSide,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.receiveShadow = true
  return mesh
}

function arch(section: Section, row: number, outer: boolean): Vertex[] {
  return angles.map((angle, column) => {
    const rough = Math.sin(row * 2.91 + column * 2.47) * 0.14
    const width = section.width + (outer ? 0.89 : 0)
    const top = section.height + (outer ? 0.62 : 0)
    return [
      section.x + Math.cos(angle) * width + rough * 0.46,
      section.level - 0.14 + Math.pow(Math.sin(angle), 0.57) * (top + rough),
      section.z + rough,
    ]
  })
}

function bridge(a: Vertex[], b: Vertex[], tints: string[]): Triangle[] {
  return a.slice(1).flatMap((point, i): Triangle[] => [
    [a[i], point, b[i], tints[i % tints.length]],
    [point, b[i + 1], b[i], tints[(i + 2) % tints.length]],
  ])
}

function caveShell() {
  const sections = nickesSections.filter(({ height }) => height > 0)
  const inside = sections.map((section, row) => arch(section, row, false))
  const outside = sections.map((section, row) => arch(section, row, true))
  const facets = inside
    .slice(1)
    .flatMap((ring, i) => [
      ...bridge(inside[i], ring, i < 2 ? ['#4b4741', '#57534b', '#666056'] : tones),
      ...bridge(outside[i], outside[i + 1], outerTones),
    ])
  const back = inside[inside.length - 1]
  const end = sections[sections.length - 1]
  const entry = arch({ ...end, x: 0.27, width: 0.78, height: 1.72 }, sections.length, false)
  const recess = arch(
    { ...end, x: 0.12, width: 0.53, height: 1.31, z: end.z - 0.67 },
    sections.length + 1,
    false,
  )
  const anchor: Vertex = [0.12, end.level - 0.18, end.z - 0.72]
  const rearFloor = end.level - 0.019
  const sill: Vertex[] = [
    [-0.64, rearFloor, end.z + 0.13],
    [1.12, rearFloor, end.z + 0.13],
  ]
  const deepFloor: Vertex[] = [
    [-0.52, rearFloor, end.z - 0.83],
    [0.78, rearFloor, end.z - 0.83],
  ]
  return facetMesh([
    ...facets,
    ...bridge(outside[0], inside[0], outerTones),
    ...bridge(back, entry, tones),
    ...bridge(entry, recess, ['#3b322d', '#302a27', '#483831']),
    ...bridge(sill, deepFloor, ['#3d332c']),
    ...recess.slice(1).map((vertex, i): Triangle => [recess[i], vertex, anchor, '#241f1d']),
  ])
}

function caveFloor(base: number) {
  function edge({ x, z, width, level }: Section): Vertex[] {
    const at = (side: number) =>
      foundationHeight(offset(nickes.center, x + side * (width + 1.7), z)) - base
    return [
      [x - width - 1.7, at(-1), z],
      [x - width, level - 0.026, z],
      [x, level - 0.019, z],
      [x + width, level - 0.026, z],
      [x + width + 1.7, at(1), z],
    ]
  }
  const rows = nickesSections.map(edge)
  return facetMesh(
    rows.slice(1).flatMap((row, i) => {
      const floor =
        i < 4 ? ['#56584a', '#71634f', '#786b56', '#53594f'] : ['#61554a', '#80705a', '#786955']
      return bridge(rows[i], row, floor)
    }),
  )
}

function bankTrees(kit: ReturnType<typeof atlasKit>, base: number) {
  for (const [x, z, height] of [
    [-2.8, 8.45, 4],
    [2.4, 9.45, 4.7],
    [-3.75, 5.85, 4.8],
    [3.55, 6.72, 4.25],
    [-3.6, 2.45, 4.38],
    [-4.25, 10.77, 5.2],
    [4.75, 9.48, 5.6],
    [-4.69, 7.72, 4.53],
    [4.96, 4.53, 5.12],
    [-2.74, 11.74, 4.95],
  ]) {
    const y = foundationHeight(offset(nickes.center, x, z)) - base
    kit.tree([x, y, z], height, '#3c594c')
    kit.ovoid('#4b5143', [0.61, 0.17, 0.35], { at: [x + 0.25, y + 0.025, z + 0.21], angular: true })
  }
  for (const [x, y, z, width] of [
    [-1.91, -0.39, 5.28, 0.72],
    [1.57, -0.65, 5.25, 0.57],
    [-2.42, 0.13, 4.34, 0.83],
    [1.88, 0.36, 4.45, 0.83],
  ]) {
    kit.ovoid('#53574f', [width, width * 0.87, width * 0.82], {
      at: [x, y, z],
      angular: true,
    }).rotation.y = x
  }
  const sign = guideSign({ label: 'Repaire de Nickes', arrow: '↑', width: 1.6, color: '#403a32' })
  sign.position.set(-1.85, foundationHeight(offset(nickes.center, -1.85, 9.52)) - base, 9.52)
  kit.root.add(sign)
}

function rockSteps(kit: ReturnType<typeof atlasKit>) {
  for (const [x, y, z, width] of [
    [0.08, -0.31, 8.12, 2.56],
    [0.07, -0.51, 7.09, 2.46],
    [0.03, -0.72, 6.32, 2.28],
    [-0.12, -1.01, 5.37, 2.15],
  ]) {
    kit.ovoid('#777668', [width / 2, 0.075, 0.24], { at: [x, y, z], angular: true })
  }
}

function caveLighting(kit: ReturnType<typeof atlasKit>) {
  const mouth = new THREE.PointLight('#a6bcb5', 11, 6.8, 2)
  mouth.position.set(-0.4, 0.46, 4.8)
  const glow = new THREE.PointLight('#ffc27d', 54, 15, 2)
  glow.position.set(1.7, 1.53, -5.05)
  const bounce = new THREE.PointLight('#ac8b65', 8, 8.5, 2)
  bounce.position.set(-2.1, -0.12, -2.95)
  kit.root.add(mouth, glow, bounce)

  for (const [x, y, z] of [
    [2.93, nickes.floor + 1.64, -6.75],
    [-2.5, nickes.floor + 0.96, -3.48],
  ]) {
    kit.tube({
      color: '#4c3a2f',
      top: 0.035,
      bottom: 0.067,
      height: 0.84,
      at: [x, y - 0.48, z],
      sides: 7,
    })
    kit.tube({ color: '#665041', top: 0.081, bottom: 0.23, height: 0.16, at: [x, y, z], sides: 12 })
    const glass = kit.ovoid('#ffd686', [0.167, 0.058, 0.167], { at: [x, y - 0.075, z] })
    glass.material.emissive.set('#ff9c36')
    glass.material.emissiveIntensity = 0.7
  }
}

function chamberDetails(kit: ReturnType<typeof atlasKit>) {
  const dais = kit.tube({
    color: '#9d805d',
    top: 1,
    bottom: 1.07,
    height: nickesDais.height,
    at: [nickesDais.x, nickes.floor + nickesDais.height / 2, nickesDais.z],
    sides: 15,
  })
  dais.scale.set(nickesDais.width, 1, nickesDais.depth)
  const random = seededRandom(14213)
  for (const [x, z] of [
    [-2.77, -3.78],
    [-3.72, -4.92],
    [-3.39, -6.8],
    [-1.76, -7.65],
    [4.1, -7.2],
    [5.1, -5.4],
    [4.61, -3.91],
  ]) {
    for (let index = 0; index < 5; index++) {
      const radius = 0.12 + random() * 0.24
      kit.ovoid(tones[index], [radius * 1.37, radius * 0.54, radius], {
        at: [
          x + (random() - 0.5) * 0.67,
          nickes.floor + radius * 0.23,
          z + (random() - 0.5) * 0.85,
        ],
        angular: true,
      }).rotation.y = random() * Math.PI
    }
  }
}

export function buildLiveNickes() {
  const kit = atlasKit()
  const base = foundationHeight(nickesGrade)
  kit.root.position.copy(worldPoint(nickes.center, base))
  kit.root.add(caveFloor(base), caveShell())
  bankTrees(kit, base)
  rockSteps(kit)
  chamberDetails(kit)
  caveLighting(kit)
  return kit.root
}
