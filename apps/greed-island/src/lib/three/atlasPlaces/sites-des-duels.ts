import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = THREE.Vector3

const halfSection = 1.77
const angles = Array.from({ length: 31 }, (_, index) => (index / 15 - 1) * halfSection)
const mouthStart = 10
const mouthEnd = 16
const mouthTopBand = 3
const layers = [-13.4, -11.9, -9.72, -7.52, -6.65, -3.48, -0.68, 0]
const rock = ['#414e5c', '#54616d', '#485661', '#697a88', '#5a6c7d', '#62717b', '#a69a87']
const cut = ['#45535e', '#50616d', '#536473', '#829099', '#62717f', '#717981', '#a78e73']
const vault = [
  [-0.223, -11.92],
  [-0.217, -11.19],
  [-0.19, -10.59],
  [-0.146, -10.12],
  [-0.086, -9.81],
  [-0.027, -9.72],
  [0.038, -9.98],
  [0.089, -10.47],
  [0.113, -11.04],
  [0.128, -11.91],
] as const

function radial(angle: number, radius: number, y: number) {
  return new THREE.Vector3(Math.sin(angle) * radius, y, -Math.cos(angle) * radius)
}

function lip(angle: number) {
  return Math.sin(angle * 4.1) * 0.16 + Math.sin(angle * 13.3) * 0.12
}

function seam(angle: number, index: number) {
  if (index === layers.length - 1) return lip(angle)
  if (index === 0) return layers[0] + Math.sin(angle * 10) * 0.08
  return layers[index] + Math.sin(angle * (4 + index) + index) * 0.23
}

function wall(angle: number, y: number) {
  const lowerRock = THREE.MathUtils.smoothstep(-y, 5, 11)
  const weathering = 0.78 - lowerRock * 0.46
  const fractures = Math.sin(angle * 12.5 + y * 0.66) * 0.18 + Math.sin(angle * 24 - y * 1.15) * 0.1
  const radius = 5.65 + weathering + Math.sin(angle * 3.8) * 0.23 + fractures
  return radial(angle, radius, y)
}

function edge(angle: number, y: number) {
  const radius = 19.2 + Math.sin(angle * 4.7) * 1.1 + Math.cos(angle * 2.8) * 0.7
  return radial(angle, radius, y)
}

function relief(angle: number, radius: number) {
  const rise = THREE.MathUtils.smoothstep(radius, 10.1, 17)
  return lip(angle) + rise * (0.55 + Math.cos(angle * 4.6) * 0.4 + Math.sin(angle * 10) * 0.18)
}

function facets() {
  const positions: number[] = []
  const colors: number[] = []

  function triangle(points: readonly Point[], tone: string, light = 1) {
    const color = new THREE.Color(tone).multiplyScalar(light)
    for (const point of points) {
      positions.push(point.x, point.y, point.z)
      colors.push(color.r, color.g, color.b)
    }
  }

  function quad([a, b, c, d]: readonly Point[], tone: string, light = 1) {
    triangle([a, b, c], tone, light)
    triangle([a, c, d], tone, light * 0.94)
  }

  function mesh(name: string) {
    const geometry = new THREE.BufferGeometry()
      .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geometry.computeVertexNormals()
    const result = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }),
    )
    result.name = name
    return result
  }

  return { triangle, quad, mesh }
}

function surfaceProfile(angle: number) {
  const border = edge(angle, 0)
  const radius = Math.hypot(border.x, border.z)
  const clearing = 11.6 + Math.sin(angle * 7.9) * 1.3 + Math.cos(angle * 3) * 0.54
  border.y = relief(angle, radius)
  return [
    wall(angle, lip(angle)),
    radial(angle, 8.67 + Math.sin(angle * 8.5) * 0.37, lip(angle) + 0.06),
    radial(angle, clearing, relief(angle, clearing)),
    radial(angle, clearing + 2.45, relief(angle, clearing + 2.45)),
    border,
  ]
}

function terrain() {
  const surface = facets()
  const rings = angles.map(surfaceProfile)
  const tones = [
    ['#bfab8c', '#c4b598', '#b6a58b'],
    ['#c5b495', '#cbb89a', '#bdae92'],
    ['#81864f', '#8d8a56', '#747e48'],
    ['#586c43', '#657748', '#5e7046'],
  ]
  for (let column = 0; column < rings.length - 1; column++) {
    for (let ring = 0; ring < tones.length; ring++) {
      const current = rings[column]
      const next = rings[column + 1]
      surface.quad(
        [current[ring], next[ring], next[ring + 1], current[ring + 1]],
        tones[ring][(column * 7 + ring) % 3],
      )
    }
  }
  return surface.mesh('Clairière boisée et lèvre irrégulière')
}

function recessedMouth(surface: ReturnType<typeof facets>) {
  const left = angles[mouthStart]
  const right = angles[mouthEnd]
  const panelAngles = angles.slice(mouthStart, mouthEnd + 1)
  const contour = [
    ...panelAngles.map((angle) => new THREE.Vector2(angle, seam(angle, 0))),
    ...layers
      .slice(1, mouthTopBand)
      .map((_, index) => new THREE.Vector2(right, seam(right, index + 1))),
    ...panelAngles.reverse().map((angle) => new THREE.Vector2(angle, seam(angle, mouthTopBand))),
    ...layers
      .slice(1, mouthTopBand)
      .map((_, index) => new THREE.Vector2(left, seam(left, mouthTopBand - 1 - index))),
  ]
  const opening = vault.map(([angle, y]) => new THREE.Vector2(angle, y))
  const coordinates = [...contour, ...opening].map(({ x, y }) => wall(x, y))
  for (const [index, [a, b, c]] of THREE.ShapeUtils.triangulateShape(contour, [
    opening,
  ]).entries()) {
    surface.triangle([coordinates[a], coordinates[b], coordinates[c]], rock[index % 3])
  }

  // A short recessed vault gives the mouth depth while leaving the route outside the model open.
  const entrance = vault.map(([angle, y]) => wall(angle, y))
  const recess = entrance.map(
    (point) => new THREE.Vector3(point.x * 1.05 - 0.16, point.y - 0.06, point.z - 1.46),
  )
  const shadow = ['#2e3b48', '#3d4d5a', '#35444e']
  for (let index = 0; index < entrance.length; index++) {
    const next = (index + 1) % entrance.length
    surface.quad(
      [entrance[index], entrance[next], recess[next], recess[index]],
      shadow[(index * 2) % shadow.length],
    )
  }
  const silhouette = recess.map(({ x, y }) => new THREE.Vector2(x, y))
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(silhouette, [])) {
    surface.triangle([recess[a], recess[b], recess[c]], '#202b36')
  }
}

export function buildShaft() {
  const surface = facets()
  const rings = angles.map((angle) => layers.map((_, index) => wall(angle, seam(angle, index))))
  const base = new THREE.Vector3(0, layers[0], 0)
  for (let column = 0; column < angles.length - 1; column++) {
    const current = rings[column]
    const next = rings[column + 1]
    for (let index = 0; index < rock.length; index++) {
      if (column >= mouthStart && column < mouthEnd && index < mouthTopBand) continue
      const light = 0.87 + ((column * 7 + index * 3) % 9) * 0.026
      surface.quad(
        [current[index], next[index], next[index + 1], current[index + 1]],
        rock[index],
        light,
      )
    }
    const tone = ['#495563', '#424e5b', '#4f5964'][column % 3]
    surface.triangle([base, current[0], next[0]], tone)
  }
  recessedMouth(surface)
  return surface.mesh('Puits, fond rocheux et bouche voûtée au-dessus du seuil')
}

function exposedStrata() {
  const section = facets()
  for (const [column, angle] of angles.entries()) {
    const next = angles[column + 1]
    if (next === undefined) break
    const a = edge(angle, 0)
    const b = edge(next, 0)
    a.y = relief(angle, Math.hypot(a.x, a.z))
    b.y = relief(next, Math.hypot(b.x, b.z))
    const lowerA = a.clone().setY(layers[0] - 0.56)
    const lowerB = b.clone().setY(layers[0] - 0.56)
    const middleA = a.clone().setY(seam(angle, mouthTopBand))
    const middleB = b.clone().setY(seam(next, mouthTopBand))
    section.quad([lowerA, lowerB, middleB, middleA], '#485662', 0.92 + (column % 3) * 0.09)
    section.quad([middleA, middleB, b, a], '#5c6569', 0.94 + (column % 3) * 0.08)
    section.triangle([new THREE.Vector3(0, lowerA.y, 0), lowerA, lowerB], '#485662')
  }
  for (const angle of [-halfSection, halfSection]) {
    const face = layers.map((_, index) => {
      const height = seam(angle, index)
      const outside = edge(angle, height)
      return [wall(angle, height), outside] as const
    })
    for (let index = 0; index < cut.length; index++) {
      const [a, b] = face[index]
      const [d, c] = face[index + 1]
      section.quad([a, b, c, d], cut[index])
    }
    const profile = surfaceProfile(angle)
    const surfaceY = profile[0].y
    section.triangle([profile[0], profile[1], profile[1].clone().setY(surfaceY)], '#947c67')
    for (let index = 1; index < profile.length - 1; index++) {
      const a = profile[index]
      const b = profile[index + 1]
      section.quad([a, b, b.clone().setY(surfaceY), a.clone().setY(surfaceY)], '#947c67')
    }

    const [floor, cliff] = face[0]
    const baseY = layers[0] - 0.56
    section.quad([floor.clone().setY(baseY), cliff.clone().setY(baseY), cliff, floor], '#3a4651')
    section.quad(
      [
        new THREE.Vector3(0, baseY, 0),
        floor.clone().setY(baseY),
        floor,
        new THREE.Vector3(0, floor.y, 0),
      ],
      '#3a4651',
    )
  }
  return section.mesh('Coupe du terrain et changement de strate à mi-hauteur')
}

function woods({ tree, ovoid }: Kit) {
  const foliage = ['#4b6742', '#526d45', '#628052', '#425d3e', '#718655']
  for (let index = 0; index < 19; index++) {
    const angle = -1.53 + index * 0.17 + Math.sin(index * 2.75) * 0.062
    const radius = 14.8 + (index % 2) * 2.6 + Math.sin(index * 2.3) * 1.05
    const position = radial(angle, radius, relief(angle, radius))
    const height = 4.9 + ((index * 11) % 13) * 0.25
    tree([position.x, position.y, position.z], height, foliage[index % foliage.length])
    for (const turn of [-1.4, 0.85]) {
      const heading = angle + turn + index * 0.27
      ovoid('#6f5842', [0.94 + height * 0.065, 0.24, 0.3], {
        at: [
          position.x + Math.cos(heading) * 0.54,
          position.y + 0.11,
          position.z - Math.sin(heading) * 0.54,
        ],
        angular: true,
      }).rotation.y = heading
    }
  }

  for (let index = 0; index < 20; index++) {
    const angle = -1.68 + index * 0.17
    const radius = 12.78 + Math.sin(index * 3.1 + 1) * 1.18
    const point = radial(angle, radius, relief(angle, radius))
    const size = 0.48 + ((index * 7) % 10) * 0.07
    ovoid(foliage[(index + 2) % foliage.length], [size * 1.5, size * 0.58, size], {
      at: [point.x, point.y + size * 0.27, point.z],
      angular: true,
    }).rotation.y = index * 2.4
  }
}

function stones({ ovoid }: Kit) {
  const tones = ['#586774', '#667481', '#465662', '#707e87']
  for (const [index, angle] of [
    -1.57, -1.32, -1.04, -0.83, -0.51, 0.45, 0.64, 0.92, 1.18, 1.49,
  ].entries()) {
    const point = wall(angle, -12.56 + ((index * 7) % 9) * 0.48)
    const size = 0.52 + ((index * 5) % 7) * 0.073
    ovoid(tones[index % tones.length], [size, size * 0.8, size * 0.5], {
      at: [point.x, point.y, point.z],
      angular: true,
    }).rotation.set(0.13, -angle, index * 0.72)
  }

  for (let index = 0; index < 40; index++) {
    const angle = ((index * 2.39996) % (2 * halfSection)) - halfSection
    const radius = Math.sqrt((index + 1) / 40) * 5.7
    const size = 0.17 + ((index * 13) % 17) * 0.036
    const point = radial(angle, radius, layers[0])
    ovoid(tones[index % tones.length], [size, size * 0.67, size * 0.84], {
      at: [point.x, point.y + size * 0.27, point.z],
      angular: true,
    }).rotation.set(index * 0.5, angle, index * 1.14)
  }

  for (let index = 0; index < 27; index++) {
    const angle = -1.65 + index * 0.124
    const radius = 7.45 + ((index * 5) % 11) * 0.47
    const size = 0.14 + ((index * 11) % 9) * 0.066
    const point = radial(angle, radius, relief(angle, radius))
    ovoid(['#8d8874', '#a39581', '#777a70'][index % 3], [size * 1.3, size * 0.62, size], {
      at: [point.x, point.y + size * 0.25, point.z],
      angular: true,
    }).rotation.y = index * 2.4
  }
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  const { root } = kit
  root.name = 'Clairière de Gon et Genthru, coupe du puits'
  if (!onTerrain) root.add(terrain(), buildShaft(), exposedStrata())
  woods(kit)
  stones(kit)
  root.rotation.y = 0.44
  return root
}
