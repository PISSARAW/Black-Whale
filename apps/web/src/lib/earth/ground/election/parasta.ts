import { fixtures } from '../neighborhood/fixtures'
import * as T from 'three'
import { type District, ink } from '../york/city'
import { hills, tree, iron, glass, cream, hash } from '../exam/kit'
import type { XYZ } from '../whale/shapes'
function blimp(p: District, at: XYZ, scale: number) {
  const [x, y, z] = at
  const hull = new T.Mesh(
    new T.SphereGeometry(1, 36, 22),
    new T.MeshLambertMaterial({ color: 0xf0f0e2 }),
  )
  hull.position.set(...at)
  hull.scale.set(18 * scale, 6 * scale, 6 * scale)
  p.root.add(hull)
  for (const i of [-1, 1]) {
    const band = new T.Mesh(
      new T.TorusGeometry(5.2, 0.12, 8, 42),
      new T.MeshLambertMaterial({ color: 0x7d919e }),
    )
    band.rotation.y = Math.PI / 2
    band.position.set(x + i * 9 * scale, y, z)
    band.scale.setScalar(scale)
    p.root.add(band)
    p.add('box', [x - 14 * scale, y + i * 4.12 * scale, z], {
      size: [5 * scale, 6 * scale, 0.46 * scale],
      color: 0x405e78,
      rotation: [0, 0, i * 0.45],
    })
    for (const k of [-1, 1])
      p.add('box', [x + i * 2.35 * scale, y, z - 6 * scale], {
        size: [0.5 * scale, 6.6 * scale, 0.26 * scale],
        color: ink,
        rotation: [0, 0, k * 0.81],
      })
  }
  p.add('box', [x, y, z - 6.2 * scale], {
    size: [2.65 * scale, 2.65 * scale, 0.37 * scale],
    color: 0xc74e36,
    rotation: [0, 0, 0.785],
  })
  p.box([x, y - 6.4 * scale, z], [11 * scale, 2.6 * scale, 3.8 * scale], 0xb0bec3)
  for (let i = -5; i <= 5; i++)
    p.box(
      [x + i * 0.89 * scale, y - 6.46 * scale, z - 1.94 * scale],
      [0.71 * scale, 0.94 * scale, 0.14 * scale],
      ink,
    )
}
function terminal(p: District) {
  for (const x of [-19, 19]) {
    p.box([x, 4, -2], [27, 8, 1], glass)
    p.block([x, -2], [13.8, 0.78])
    for (let i = -5; i <= 5; i++) p.box([x + i * 2.5, 4, -2.61], [0.15, 8, 0.27], cream)
  }
  p.box([0, 8.52, -0.5], [66, 1.3, 14], ink)
  p.sign([0, 8.49, -7.56], 'PARASTA  AIRPORT', { width: 16, bg: '#233d53', fg: '#fbf3d9' })
  for (const s of [-1, 1]) {
    p.box([s * 33, 4, 8], [0.45, 8, 21], glass)
    p.block([s * 33, 8], [0.51, 11])
    for (let j = 0; j < 5; j++) {
      const x = s * (4.9 + j * 6.58)
      p.add('pole', [x, 4, -6], { size: [0.26, 8, 0.26], color: cream })
      p.block([x, -6], [0.56, 0.58])
      p.box([x, 4, 18], [0.22, 8, 0.42], iron)
      p.box([x, 8.1, 10], [0.38, 0.54, 17], cream)
    }
  }
  p.box([0, 8.6, 11], [66, 0.51, 15], 0xc5d5da)
  p.box([0, 6.8, 18], [66, 0.17, 0.27], iron)
  for (let j = -8; j < 8; j++) p.box([j * 4 + 2, 4, 18], [0.12, 8, 0.24], iron)
}
function seats(p: District) {
  for (const s of [-1, 1])
    for (const z of [5, 10, 15]) {
      p.block([s * 10, z], [6.52, 0.95])
      for (let i = 0; i < 10; i++) {
        const x = s * (4.6 + i * 1.21)
        p.box([x, 0.53, z], [1.09, 0.16, 0.91], 0x635789)
        p.add('box', [x, 1, z - 0.43], {
          size: [1.09, 1, 0.13],
          color: 0x635789,
          rotation: [0.13, 0, 0],
        })
        p.box([x, 0.26, z], [0.2, 0.52, 0.57], iron)
      }
    }
}
export function parasta(p: District) {
  p.base(0x9ca7a9, 0, 360)
  hills(p)
  p.limit = (x, z) => Math.abs(x) < 32.4 && z > -72 && z < 17.5
  p.box([0, 0.011, -43], [14, 0.02, 69], 0x525b65)
  for (let j = 0; j < 13; j++) p.box([0, 0.03, -13 - j * 5], [0.17, 0.02, 3.1], cream)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const z = -19 - i * 10,
        h = 6 + hash(i, side) * 15
      tree(p, [side * 9, 0, z], 7.2)
      p.high([side * 22, h / 2, z], [15, h, 9.81], i % 2 ? 0xb7b5a6 : 0x95afb9)
      p.block([side * 22, z], [7.77, 5])
      fixtures(p, [side * 22, h, z], 0x59686c)
      p.box([side * 14, 3.4, z], [2, 0.29, 9.7], i % 2 ? 0x7b474c : 0x3c7779)
    }
    for (let i = 0; i < 7; i++) p.box([side * 7, 0.04, -10 - i * 1.12], [13, 0.05, 0.52], cream)
  }
  terminal(p)
  seats(p)
  for (let i = -10; i <= 10; i++) p.box([i * 5, 0.025, 32], [3, 0.04, 0.38], 0xffe6b1)
  p.add('pole', [29, 10, 52], { size: [2, 20, 2], color: cream })
  p.add('pole', [29, 20, 52], { size: [5.3, 4, 5.3], color: glass })
  p.add('pole', [29, 22, 52], { size: [5.54, 0.48, 5.54], color: ink })
  blimp(p, [0, 11, 45], 1)
  blimp(p, [-33, 23, 67], 0.78)
  blimp(p, [23, 32, 89], 0.66)
}
