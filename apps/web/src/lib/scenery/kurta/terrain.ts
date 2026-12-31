import * as T from 'three'
import { BanquetDetailBuilder } from '../../tour/banquetDetailBuilder'
import { addTree, grassTuft } from '../meteor-city/searchForest'

export const bend = (z: number) => 0.88 * Math.sin(z * 0.54) + 0.35 * Math.sin(z * 1.04)
const path = (z: number) => 0.45 * Math.sin(z * 0.63) + 0.25
export function trailHeight(x: number, z: number) {
  return (
    T.MathUtils.smoothstep(Math.hypot(x, z), 8, 17) *
    (0.85 + 0.65 * Math.sin(x * 0.52 + z * 0.28) + 0.28 * Math.sin(z * 1.17))
  )
}
export function terrain(p: T.Object3D, water: boolean) {
  let seed = 8144
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const distance = (x: number, z: number) => Math.abs(x - (water ? bend(z) : path(z)))
  const height = (x: number, z: number) =>
    water && distance(x, z) < 2.1
      ? -0.43 * (1 - T.MathUtils.smoothstep(distance(x, z), 1.51, 2.1))
      : trailHeight(x, z)
  const ground = new T.PlaneGeometry(60, 60, 280, 280).rotateX(-Math.PI / 2)
  const pos = ground.getAttribute('position'),
    colors: number[] = []
  colourGround()
  function colourGround() {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i),
        d = distance(x, z)
      pos.setY(i, height(x, z))
      const mulch = new T.Color(0x514b35).lerp(
        new T.Color(0x808348),
        0.55 + 0.21 * Math.sin(z * 1.35 + x) + 0.19 * Math.sin(x * 3.23 - z),
      )
      const tint = new T.Color(water ? 0x93806a : 0xb69b77).lerp(
        mulch,
        T.MathUtils.smoothstep(d + rand() * 0.36, water ? 2.12 : 1.13, water ? 3.1 : 2.22),
      )
      tint.multiplyScalar(0.77 + rand() * 0.33)
      colors.push(tint.r, tint.g, tint.b)
    }
  }

  ground.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  ground.computeVertexNormals()
  const floor = new T.Mesh(ground, new T.MeshLambertMaterial({ vertexColors: true }))
  floor.name = 'Lukso · sous-bois'
  floor.receiveShadow = true
  p.add(floor)
  if (water) {
    const bed = new T.PlaneGeometry(60, 60, 140, 170).rotateX(-Math.PI / 2)
    const vertices = bed.getAttribute('position'),
      tints = []
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i),
        z = vertices.getZ(i)
      const c = new T.Color(0x244b50).lerp(
        new T.Color(0x87a592),
        T.MathUtils.clamp(distance(x, z) * 0.39 + 0.08 * Math.sin(z * 4 + x) + 0.1 * rand(), 0, 1),
      )
      tints.push(c.r, c.g, c.b)
      vertices.setY(i, -0.047 + 0.012 * Math.sin(11 * z + 5 * x))
    }
    bed.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
    bed.computeVertexNormals()
    const stream = new T.Mesh(
      bed,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.27 }),
    )
    stream.receiveShadow = true
    stream.name = 'Lukso · eau'
    p.add(stream)
  }
  const detail = new BanquetDetailBuilder(T)
  const tree = (x: number, z: number, radius: number) =>
    addTree(
      detail,
      { x, z, radius, seed: Math.round(rand() * 9000), height: 6.8 + radius * 5 + rand() * 2 },
      height,
    )
  plantTrees()
  function plantTrees() {
    for (let row = -7; row < 5; row++)
      for (let col = -7; col < 8; col++) {
        const x = 3.5 * col + rand() * 2,
          z = 3.6 * row + rand() * 2
        if (Math.hypot(x, z) > 10.8 && distance(x, z) > 2.7 && !(z > 7 && Math.abs(x) < 6))
          tree(x, z, 0.22 + rand() * 0.48)
      }
    for (const [x, z, r] of water
      ? [
          [-7, 1, 0.77],
          [4, -1, 0.86],
          [3.85, -7, 0.6],
          [-3, -10, 0.7],
        ]
      : [
          [-4.7, 3.3, 0.81],
          [4.3, 2, 0.73],
          [-5.65, -4, 0.71],
          [3.35, -7, 0.65],
        ])
      tree(x, z, r)
  }

  scatterGrass()
  function scatterGrass() {
    for (let i = 0; i < 3300; i++) {
      const x = rand() * 24 - 12,
        z = rand() * 21 - 12,
        y = height(x, z)
      if (distance(x, z) < (water ? 2.21 : 1.53)) continue
      grassTuft(detail, [x, y + 0.004, z], i * 13)
      if (i % 6 === 0) {
        const size = 0.04 + rand() * 0.19
        detail.add(new T.IcosahedronGeometry(1, 0).scale(size, size * 0.36, size * 0.74), {
          at: [x, y + 0.015, z],
          rotation: [0, i, 0],
          colour: i % 4 ? 0x736855 : 0x95816a,
        })
      }
    }
  }

  const forest = detail.finish('Lukso · futaie et litière')
  forest.traverse((m) => {
    if (m instanceof T.Mesh) m.castShadow = m.receiveShadow = true
  })
  p.add(forest)
}

// Extend the visible trail beyond the clearing for the departure cameras.
export function departureGrove(p: T.Object3D) {
  const b = new BanquetDetailBuilder(T)
  const height = trailHeight
  for (let i = 0; i < 36; i++) {
    const z = 8.5 + Math.floor(i / 2) * 1.13
    const x = (i % 2 ? 1 : -1) * (3.45 + 1.23 * Math.sin(i * 9.7) + 0.75 * Math.cos(2.6 * i))
    addTree(
      b,
      {
        x,
        z,
        radius: 0.29 + 0.14 * (1 + Math.sin(i * 5)),
        seed: 732 + i,
        height: 8.25 + Math.sin(i) * 1.7,
      },
      height,
    )
    for (let k = 0; k < 11; k++) {
      const a = (i % 2 ? 1 : -1) * (1.55 + 0.18 * k) + path(z)
      grassTuft(b, [a, height(a, z), z], i * 32 + k)
    }
  }
  p.add(b.finish('Lukso · au-delà du virage'))
}
