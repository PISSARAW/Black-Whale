import * as T from 'three'
import type { Shot } from './types'

const materials = new Map<number, T.MeshBasicMaterial>()
export function flat(colour: number, opacity = 1) {
  const stored = materials.get(colour)
  if (opacity === 1 && stored) return stored
  const material = new T.MeshBasicMaterial({ color: colour, opacity, transparent: opacity < 1 })
  if (opacity === 1) materials.set(colour, material)
  return material
}

export function block(
  size: [number, number, number],
  at: [number, number, number],
  colour: number,
) {
  const shape = new T.Mesh(new T.BoxGeometry(...size), flat(colour))
  shape.position.set(...at)
  return shape
}

const fullTurn = Math.PI * 2
const entranceOpening = Math.asin(5.95 / 12.03)
const heightByRow = [-0.7, 0.15, 1, 1.85, 3.72, 4.3, 4.91, 5.54, 8.17, 9.15, 10.35, 10.65, 10.95]
const edgeByRow = [
  7.51, 8.64, 9.77, 10.9, 12.03, 13.16, 14.29, 15.42, 16.55, 17.68, 19.27, 20.53, 21.21, 21.91,
]
const capacityByRow = [56, 58, 62, 65, 68, 72, 75, 78, 81, 86, 90, 92, 94]
const rows = heightByRow.map((height, index) => ({
  height,
  edge: edgeByRow[index],
  depth: edgeByRow[index + 1] - edgeByRow[index],
  bottom: heightByRow[index - 1] ?? -0.93,
  capacity: capacityByRow[index],
  arc:
    index < 7
      ? { start: entranceOpening, length: fullTurn - 2 * entranceOpening }
      : { start: 0, length: fullTurn },
}))
type Row = (typeof rows)[number]
export const ringWidth = 14
export const ringDepth = 7.4
const entranceSteps = [
  [5.5, -0.7],
  [6.45, -0.7],
  [7.37, -0.68],
  [8.12, -0.43],
  [8.5, 0.13],
  [9.08, 0.31],
  [9.58, 0.63],
  [10.01, 0.99],
  [10.58, 1.34],
  [11.18, 1.59],
  [11.67, 1.85],
  [12.41, 2.08],
  [13.15, 2.36],
  [13.89, 2.64],
  [14.63, 2.92],
  [15.37, 3.2],
] as const

function curvedSurface(shape: T.BufferGeometry, colour: number) {
  const material = new T.MeshBasicMaterial({ color: colour, side: T.DoubleSide })
  return new T.Mesh(shape, material)
}

function fascia(
  row: Row,
  options: { radius: number; bottom: number; top: number; colour: number },
) {
  const { radius, bottom, top, colour } = options
  const wall = curvedSurface(
    new T.CylinderGeometry(
      radius,
      radius,
      top - bottom,
      112,
      1,
      true,
      row.arc.start,
      row.arc.length,
    ),
    colour,
  )
  wall.position.y = (top + bottom) / 2
  return wall
}

function rail(root: T.Group, row: Row, y: number) {
  const radius = row.edge + 0.025
  root.add(fascia(row, { radius, bottom: y, top: y + 0.041, colour: 0x888793 }))
  root.add(fascia(row, { radius, bottom: y - 0.32, top: y - 0.283, colour: 0x727380 }))
  const count = Math.round((row.capacity * row.arc.length) / fullTurn / 2)
  const posts = new T.InstancedMesh(new T.BoxGeometry(0.052, 0.54, 0.05), flat(0x86848f), count)
  const mark = new T.Object3D()
  for (let i = 0; i < count; i++) {
    const angle = row.arc.start + row.arc.length * ((i + 0.45) / count)
    mark.position.set(Math.sin(angle) * radius, y - 0.24, Math.cos(angle) * radius)
    mark.rotation.y = angle
    mark.updateMatrix()
    posts.setMatrixAt(i, mark.matrix)
  }
  root.add(posts)
}

function grandstands(root: T.Group) {
  for (const [i, row] of rows.entries()) {
    const tread = curvedSurface(
      new T.RingGeometry(
        row.edge,
        row.edge + row.depth,
        112,
        1,
        row.arc.start - Math.PI / 2,
        row.arc.length,
      ),
      i % 2 ? 0x484956 : 0x525263,
    )
    tread.rotation.x = -Math.PI / 2
    tread.position.y = row.height
    root.add(
      tread,
      fascia(row, {
        radius: row.edge,
        bottom: row.bottom - 0.005,
        top: row.height,
        colour: 0x323442,
      }),
    )
    if ([0, 4, 8, 10].includes(i)) {
      root.add(
        fascia(row, {
          radius: row.edge - 0.015,
          bottom: row.height - 0.16,
          top: row.height + 0.024,
          colour: 0x6d6e7e,
        }),
      )
      rail(root, row, row.height + (i === 10 ? 0.78 : 0.48))
    }
  }
}

function mainAccess(root: T.Group) {
  for (const [i, [edge, height]] of entranceSteps.slice(0, -1).entries()) {
    const depth = entranceSteps[i + 1][0] - edge
    const bottom = Math.min(height - 0.14, entranceSteps[Math.max(0, i - 1)][1] - 0.012)
    root.add(
      block(
        [11.9, height - bottom, depth + 0.002],
        [0.18, (height + bottom) / 2, edge + depth / 2],
        i % 2 ? 0x484958 : 0x515263,
      ),
    )
    if (i % 2)
      for (const x of [-5.77, 6.13]) {
        root.add(block([0.068, 0.56, 0.068], [x, height + 0.28, edge + depth / 2], 0x88848a))
      }
  }
}

const sideAccessAngles = [0.82, -0.82]

export function besideArenaStair({ x, z }: { x: number; z: number }) {
  return sideAccessAngles.some((angle) => {
    const across = x * Math.cos(angle) - z * Math.sin(angle)
    const depth = x * Math.sin(angle) + z * Math.cos(angle)
    return Math.abs(across) < 1.16 && depth > 12.11 && depth < 17.12
  })
}

function sideAccess(root: T.Group, angle: number) {
  const flight = new T.Group()
  flight.rotation.y = angle
  const from = rows[4],
    to = rows[8]
  for (let index = 0; index < 18; index++) {
    const progress = (index + 1) / 18
    const y = T.MathUtils.lerp(from.height, to.height, progress)
    const z = T.MathUtils.lerp(from.edge + 0.48, to.edge + 0.18, progress)
    flight.add(block([1.52, 0.28, 0.34], [0, y - 0.14, z], index % 2 ? 0x4a4c5d : 0x585c6b))
  }
  root.add(flight)
}

const jackets = [0x514c60, 0x8d7872, 0x3d4149, 0x696371, 0x777884, 0x775050, 0x50586d, 0x67604d]
const skinTones = [0xada19b, 0xc1a096, 0x947760, 0x8b7770, 0xb4a68a]
const hairstyles = [0x36303a, 0x392d29, 0x4a382f, 0x272630]
const patron = new T.Object3D()
const colours = new Map<number, T.Color>()
function colour(value: number) {
  const cached = colours.get(value) ?? new T.Color(value)
  colours.set(value, cached)
  return cached
}

function seating(chapter: number, row: number, seat: number) {
  const thinning = row < 4 ? [100, 96, 78, 64, 71, 77] : [100, 100, 95, 83, 87, 90]
  return (seat * 47 + row * 19) % 100 < thinning[chapter - 351]
}

function circulation(x: number, z: number) {
  const lowerAccess = Math.abs(x - 0.18) < 6.03 && z > 5.49 && z < 15.35
  const upperPassage = Math.abs(x) < 4.1 && z < -18.05
  return lowerAccess || upperPassage
}

type ReservedSeats = (position: { x: number; z: number; tier: number }) => boolean

function audience(root: T.Group, chapter: number, reserved?: ReservedSeats) {
  const capacity = capacityByRow.reduce((sum, n) => sum + n, 0)
  const body = new T.InstancedMesh(
    new T.CylinderGeometry(0.175, 0.125, 0.59, 5),
    flat(0xffffff),
    capacity,
  )
  const heads = new T.InstancedMesh(new T.SphereGeometry(0.124, 7, 5), flat(0xffffff), capacity)
  const hair = new T.InstancedMesh(
    new T.SphereGeometry(0.127, 7, 4, 0, fullTurn, 0, Math.PI * 0.53),
    flat(0xffffff),
    capacity,
  )
  let index = 0
  for (const [tier, row] of rows.entries())
    for (let seat = 0; seat < row.capacity; seat++) {
      if (!seating(chapter, tier, seat)) continue
      const angle = ((seat + (tier % 2) * 0.38) * fullTurn) / row.capacity
      if (angle < row.arc.start || angle > row.arc.start + row.arc.length) continue
      const radius = row.edge + row.depth * 0.6
      const x = Math.sin(angle) * radius,
        z = Math.cos(angle) * radius
      if (circulation(x, z) || reserved?.({ x, z, tier })) continue
      patron.rotation.set(0, angle + Math.PI, ((seat % 7) - 3) * 0.026)
      patron.scale.set(1.1, 1 + ((seat % 5) - 2) * 0.095, 0.87)
      patron.position.set(x, row.height + 0.36, z)
      patron.updateMatrix()
      body.setMatrixAt(index, patron.matrix)
      body.setColorAt(index, colour(jackets[(seat * 3 + tier) % jackets.length]))
      patron.position.y = row.height + 0.74 * patron.scale.y
      patron.updateMatrix()
      heads.setMatrixAt(index, patron.matrix)
      heads.setColorAt(index, colour(skinTones[(seat + tier) % skinTones.length]))
      patron.position.y += 0.024
      patron.updateMatrix()
      hair.setMatrixAt(index, patron.matrix)
      hair.setColorAt(index, colour(hairstyles[(seat * 5 + tier) % hairstyles.length]))
      index++
    }
  body.count = heads.count = hair.count = index
  root.add(body, heads, hair)
}

function roof(root: T.Group) {
  const ceiling = 14.07
  root.add(block([46.8, 0.14, 46.8], [0, ceiling + 0.08, 0], 0x39383e))
  for (let i = -11; i <= 11; i++) {
    root.add(
      block([0.026, 0.026, 46.55], [i * 2.05, ceiling - 0.007, 0], 0x5c5961),
      block([46.55, 0.026, 0.026], [0, ceiling - 0.007, i * 2.05], 0x5c5961),
    )
  }
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8
    const lens = curvedSurface(new T.CircleGeometry(0.3, 22), 0xe9dbbf)
    lens.rotation.x = Math.PI / 2
    lens.position.set(Math.cos(angle) * 10.23, ceiling - 0.033, Math.sin(angle) * 10.23)
    root.add(lens)
  }
  root.add(block([0.21, 0.053, 2.24], [0.59, ceiling - 0.059, 9.08], 0x786f62))
  const wall = curvedSurface(new T.CylinderGeometry(23.6, 23.6, 15, 112, 1, true), 0x232435)
  wall.position.y = 6.2
  root.add(wall)
}

const matLight = { value: new T.Vector2(1, 0.08) }
function arenaFloorMaterial(value: number) {
  const material = flat(value).clone()
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMatLight = matLight
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vArena;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvArena = (modelMatrix * vec4(position, 1.)).xyz;',
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vArena; uniform vec2 uMatLight;',
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 spot = (vArena.xz - vec2(.45, -.30)) * vec2(.153, .251);
        float light = exp(-.74 * dot(spot, spot));
        vec3 beam = vec3(1. + uMatLight.y * .27, 1. + uMatLight.y * .09, 1. - uMatLight.y * .18);
        diffuseColor.rgb *= uMatLight.x * mix(vec3(.66), beam * 1.28, light);`,
      )
  }
  return material
}

const tileGeometry = new T.BoxGeometry(0.992, 0.028, 1.05)
const tileMaterials = [0xa7a6a7, 0xa2a2a2, 0xadacad, 0xa5a5a5, 0xa9a8a9].map(arenaFloorMaterial)
function ring(root: T.Group) {
  const ground = new T.Mesh(new T.CylinderGeometry(23.6, 23.6, 0.19, 100), flat(0x3a3b4b))
  ground.position.y = -0.805
  root.add(ground, block([ringWidth + 0.035, 0.705, ringDepth + 0.045], [0, -0.367, 0], 0x70727c))
  for (let x = -7; x < 7; x++)
    for (let z = -3; z < 4; z++) {
      const tone = (x * 41 + z * 29 + 927) % tileMaterials.length
      const tile = new T.Mesh(tileGeometry, tileMaterials[tone])
      tile.position.set(x + 0.5, -0.013, (z * ringDepth) / 7)
      root.add(tile)
    }
}

function onMainAccess(shot: Shot) {
  const t = shot.sourceFrame / 24
  return (t >= 328 && t <= 430) || (t >= 600 && t <= 699)
}

export function placeArena(set: ReturnType<typeof makeSet>, shot: Shot, light: [number, number]) {
  set.gallery.rotation.y = onMainAccess(shot) ? Math.PI : 0
  matLight.value.set(...light)
}

export function groundAt(x: number, z: number, shot: Shot) {
  if (Math.abs(x) < ringWidth / 2 && Math.abs(z) < ringDepth / 2) return 0.005
  const stair = onMainAccess(shot) ? -z : z
  if (Math.abs(x) < 5.77 && stair >= entranceSteps[0][0] && stair < entranceSteps.at(-1)![0]) {
    return entranceSteps.findLast(([edge]) => stair >= edge)![1]
  }
  const radius = Math.hypot(x, z)
  return rows.findLast((row) => radius >= row.edge)?.height ?? -0.71
}

export function makeSet(chapter: number, reserved?: ReservedSeats) {
  const root = new T.Group()
  const gallery = new T.Group()
  ring(root)
  grandstands(gallery)
  mainAccess(gallery)
  sideAccessAngles.forEach((angle) => sideAccess(gallery, angle))
  audience(gallery, chapter, reserved)
  roof(root)
  root.add(gallery)
  return { root, gallery }
}
