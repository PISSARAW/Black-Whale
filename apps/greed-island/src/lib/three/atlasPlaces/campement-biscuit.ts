import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

const trees = [
  [-8.7, 3.6, 8.8, 0.63],
  [-7.4, 6.7, 6.4, 0.39],
  [-9.7, -0.5, 6.6, 0.38],
  [-6.4, -0.5, 8.2, 0.55],
  [-7.7, -3.8, 7.7, 0.47],
  [-9.4, -5.9, 6.1, 0.35],
  [-5.6, -6.9, 8.9, 0.48],
  [-4.6, -3.6, 6.6, 0.34],
  [-2.4, -7.5, 7.5, 0.42],
  [0.2, -6.4, 9.5, 0.57],
  [3.4, -7.6, 7.2, 0.41],
  [5.9, -6.3, 8.5, 0.46],
  [4.1, -3.8, 7.6, 0.51],
  [7.6, -3.8, 9.2, 0.64],
  [9.5, -0.9, 6.7, 0.36],
  [8.9, 2.4, 6.1, 0.34],
  [8.1, 5.7, 4.5, 0.27],
] as const

const bark = ['#574a3a', '#63523e', '#4b4739']
const leaves = ['#435c38', '#536c3d', '#3c533b', '#627747', '#4c6645']

function elevation(x: number, z: number) {
  const clearing = THREE.MathUtils.smoothstep(Math.hypot((x + 0.8) * 0.85, z - 1.8), 3.8, 8)
  return clearing * (0.25 + 0.17 * Math.cos(x * 0.85 + z * 0.4) + 0.17 * Math.sin(z * 0.8))
}

function ground() {
  const segments = 64
  const rings = 20
  const outline: THREE.Vector3[] = []
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2
    const wobble = 1 + 0.045 * Math.cos(5 * angle) + 0.04 * Math.sin(3 * angle)
    const x = 12.2 * wobble * Math.cos(angle)
    const z = 9.7 * wobble * Math.sin(angle)
    outline.push(new THREE.Vector3(x, elevation(x, z), z))
  }
  const positions: number[] = [0, elevation(0, 0), 0]
  const colors: number[] = []
  const indices: number[] = []
  const soil = new THREE.Color('#a29569')
  const moss = new THREE.Color('#586648')
  const tone = new THREE.Color()

  function colorAt(x: number, z: number) {
    const distance = Math.hypot((x + 0.8) * 0.92, (z - 1.8) * 1.14)
    const hollow = 0.9 * Math.sin(x * 1.2 + z * 0.4)
    const blend = THREE.MathUtils.smoothstep(distance + hollow, 2.9, 5.6)
    const mottled = 0.95 + 0.11 * Math.cos(x * 2.1 - z * 0.7) * Math.cos(z * 1.7)
    tone.copy(soil).lerp(moss, blend).multiplyScalar(mottled)
    colors.push(tone.r, tone.g, tone.b)
  }

  colorAt(0, 0)
  for (let ring = 1; ring <= rings; ring++) {
    for (let i = 0; i < segments; i++) {
      const x = (outline[i].x * ring) / rings
      const z = (outline[i].z * ring) / rings
      positions.push(x, elevation(x, z), z)
      colorAt(x, z)

      const current = 1 + segments * (ring - 1) + i
      const next = 1 + segments * (ring - 1) + ((i + 1) % segments)
      if (ring === 1) indices.push(0, next, current)
      else
        indices.push(current - segments, next, current, current - segments, next - segments, next)
    }
  }

  const surface = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    .setIndex(indices)
  surface.computeVertexNormals()

  const top = new THREE.Mesh(surface, new THREE.MeshStandardMaterial({ vertexColors: true }))
  const edgePositions: number[] = [0, -0.9, 0]
  const edgeIndices: number[] = []
  for (const [index, { x, y, z }] of outline.entries()) {
    edgePositions.push(x, -0.9, z, x, y, z)
    const bottom = index * 2 + 1
    const next = ((index + 1) % segments) * 2 + 1
    edgeIndices.push(bottom, bottom + 1, next, next, bottom + 1, next + 1, 0, bottom, next)
  }
  const edgeGeometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3))
    .setIndex(edgeIndices)
  edgeGeometry.computeVertexNormals()
  const edge = new THREE.Mesh(edgeGeometry, new THREE.MeshStandardMaterial({ color: '#503f32' }))
  const root = new THREE.Group()
  root.name = 'Sol du sous-bois'
  root.add(edge, top)
  return root
}

export function build(onTerrain = false): THREE.Group {
  const { root, box, tube, ovoid } = atlasKit()
  root.name = 'Campement de Biscuit près de Masadora · évocation schématique'
  if (!onTerrain) root.add(ground())

  let seed = 146117
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function woodBetween({
    from,
    to,
    firstRadius,
    lastRadius,
    color,
  }: {
    from: THREE.Vector3
    to: THREE.Vector3
    firstRadius: number
    lastRadius: number
    color: string
  }) {
    const center = from.clone().lerp(to, 0.5)
    const axis = to.clone().sub(from)
    const branch = tube({
      color,
      top: lastRadius,
      bottom: firstRadius,
      height: axis.length(),
      at: [center.x, center.y, center.z],
      sides: 7,
    })
    branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize())
  }

  for (const [index, [x, z, height, radius]] of trees.entries()) {
    const y = elevation(x, z)
    const color = bark[index % bark.length]
    const foot = new THREE.Vector3(x, y - 0.07, z)
    const fork = new THREE.Vector3(x + (random() - 0.5) * 0.7, y + height * 0.63, z - 0.22)
    const tip = new THREE.Vector3(fork.x + (random() - 0.5) * 1.7, y + height, z - 0.7)
    const side = new THREE.Vector3(fork.x - 0.9, y + height * 0.86, z + 0.72)
    woodBetween({ from: foot, to: fork, firstRadius: radius, lastRadius: radius * 0.57, color })
    woodBetween({
      from: fork,
      to: tip,
      firstRadius: radius * 0.58,
      lastRadius: radius * 0.15,
      color,
    })
    woodBetween({
      from: fork,
      to: side,
      firstRadius: radius * 0.39,
      lastRadius: radius * 0.11,
      color,
    })

    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 + index * 1.74
      const length = radius * (1.9 + random() * 1.9)
      const dx = Math.cos(angle)
      const dz = Math.sin(angle)
      const bendX = x + dx * length * 0.47
      const bendZ = z + dz * length * 0.47
      const endX = x + dx * length
      const endZ = z + dz * length
      const shoulder = new THREE.Vector3(
        x + dx * radius * 0.42,
        y + radius * 1.16,
        z + dz * radius * 0.42,
      )
      const bend = new THREE.Vector3(bendX, elevation(bendX, bendZ) + radius * 0.13, bendZ)
      const end = new THREE.Vector3(endX, elevation(endX, endZ) - 0.055, endZ)
      woodBetween({
        from: shoulder,
        to: bend,
        firstRadius: radius * 0.32,
        lastRadius: radius * 0.19,
        color,
      })
      woodBetween({ from: bend, to: end, firstRadius: radius * 0.19, lastRadius: 0.025, color })
    }

    for (const [crown, point] of [tip, side].entries()) {
      const width = height * (0.23 + random() * 0.055)
      ovoid(leaves[(index + crown) % leaves.length], [width, width * 0.63, width * 0.93], {
        at: [point.x, point.y - 0.16, point.z],
        angular: true,
      }).rotation.y = random() * Math.PI
      ovoid(
        leaves[(index + crown + 2) % leaves.length],
        [width * 0.79, width * 0.56, width * 0.74],
        { at: [point.x + width * 0.55, point.y - 0.32, point.z - width * 0.19], angular: true },
      ).rotation.y = random() * Math.PI
    }
  }

  const grass = ['#7a854e', '#657748', '#8e9459']
  for (let i = 0; i < 88; i++) {
    const angle = random() * Math.PI * 2
    const distance = 0.47 + random() * 0.41
    const x = Math.cos(angle) * distance * 12
    const z = Math.sin(angle) * distance * 9.7
    const y = elevation(x, z)
    const size = 0.08 + random() * 0.21
    if (i % 5 === 0) {
      ovoid('#747465', [size * 1.7, size * 0.72, size], {
        at: [x, y + size * 0.22, z],
        angular: true,
      })
      continue
    }
    for (let blade = -1; blade <= 1; blade++) {
      const shoot = ovoid(grass[(i + blade + 1) % grass.length], [size * 0.24, size, size * 0.19], {
        at: [x + blade * size * 0.31, y + size * 0.59, z],
        angular: true,
      })
      shoot.rotation.set(0.13, angle, -blade * 0.57)
    }
  }

  // Les petites pierres matérialisent l’emprise proposée du bivouac.
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2
    const x = -0.8 + 2.45 * Math.cos(angle)
    const z = 1.8 + 1.74 * Math.sin(angle)
    const dash = box('#e2c99a', [0.45, 0.035, 0.095], [x, elevation(x, z) + 0.048, z])
    dash.rotation.y = Math.atan2(-1.74 * Math.cos(angle), -2.45 * Math.sin(angle))
    dash.name = 'Repère schématique du bivouac'
  }

  return root
}
