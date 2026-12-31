import { Mesh, MeshLambertMaterial, PlaneGeometry } from 'three'
import { type District, claret, gilt, ink, jade } from './city'
import { cream, iron, wood, glass, hash } from '../exam/kit'
import type { ViewStop } from '../originals'
export const castleStops: ViewStop[] = [
  { label: ['Causeway', 'Pont'], x: 0, z: -45, yaw: 0, look: -0.23 },
  { label: ['Drawing room', 'Grand salon'], x: 200, z: -9, yaw: 0, look: -0.13 },
  { label: ['Console room', 'Salle des consoles'], x: 260, z: -10, yaw: 0, look: 0 },
  { label: ['JoyStation', 'JoyStation'], x: 261.95, z: -7.8, yaw: 0.1, look: 0.24 },
]
const stone = 0xd7c3a2,
  slate = 0x304866
export function castle(p: District) {
  p.mist = 177
  p.base(0x567957, -34, 335)
  p.limit = (x, z) => {
    if (x > 150) return Math.abs(x - (x < 230 ? 200 : 260)) < 10.55 && Math.abs(z) < 11.48
    return z > -57 && z < 14 && Math.abs(x) < (z < -4 ? 3.1 : 14)
  }
  cliffs(p)
  p.box([0, -1, -31], [7.2, 2, 56], 0xa8a098)
  for (const s of [-1, 1]) {
    p.box([s * 3.48, 0.5, -31], [0.44, 1, 56], stone)
    for (let i = 0; i < 7; i++) {
      const z = -55 + i * 8
      p.box([s * 3.42, -16, z], [1.2, 35, 1.3], stone)
      p.add('round', [s * 3.42, 1.71, z], { size: [0.34, 0.34, 0.34], color: gilt })
    }
    turret(p, [s * 16, 1], 16)
    turret(p, [s * 11, 19], 25)
    p.box([s * 10, 3.8, 0], [13, 7.6, 2.4], stone)
    p.block([s * 10, 0], [6.8, 1.54])
    for (let i = 0; i < 7; i++) p.box([s * (4 + i * 1.9), 8, 0], [1.14, 1.3, 2.44], stone)
    p.box([s * 5.2, 4.7, -1.27], [1.7, 5.9, 0.12], claret)
    p.add('box', [s * 5.2, 5, -1.4], {
      size: [0.94, 0.94, 0.09],
      color: gilt,
      rotation: [0, 0, Math.PI / 4],
    })
    p.add('round', [s * 4.1, 3.3, -1.4], { size: [0.39, 0.39, 0.39], color: iron })
    p.add('round', [s * 4.1, 3.32, -1.71], { size: [0.12, 0.12, 0.12], color: 0xf35235 })
  }
  p.box([0, 7.1, 0], [7, 1.2, 2.4], stone)
  p.box([0, 4.8, 15], [6.5, 9.6, 1.3], wood)
  for (const x of [-1.4, 1.4]) p.box([x, 4.8, 14.31], [2.46, 8.8, 0.16], claret)
  for (let i = 0; i < 13; i++) {
    const a = ((i - 6) * Math.PI) / 13
    p.add('box', [Math.sin(a) * 3.2, 3.3 + Math.cos(a) * 3.2, -1.28], {
      size: [0.8, 0.65, 0.51],
      color: cream,
      rotation: [0, 0, -a],
    })
  }
  keep(p)
  salon(p)
  basement(p)
}
function cliffs(p: District) {
  p.box([0, -3, 19], [43, 6, 46], 0x989278)
  for (let i = 0; i < 72; i++) {
    const a = i * 2.4,
      r = 17 + hash(i, 8) * 5
    p.add('round', [Math.sin(a) * r, -21, 19 + Math.cos(a) * r], {
      size: [9, 16 + hash(i, 9) * 4, 8],
      color: i % 2 ? 0x786f66 : 0x57595a,
    })
    p.add('cone', [105 * Math.sin(a), -18, 105 * Math.cos(a)], {
      size: [20, 42 + hash(i, 4) * 62, 23],
      color: i % 2 ? 0x51746b : 0x395c56,
    })
  }
}
function turret(p: District, [x, z]: [number, number], h: number) {
  p.add('pole', [x, h / 2, z], { size: [3.64, h, 3.64], color: stone })
  p.block([x, z], [3.9, 3.9])
  for (const y of [2, h - 2, h])
    p.add('pole', [x, y, z], { size: [3.94, 0.48, 3.94], color: cream })
  p.add('cone', [x, h + 5, z], { size: [4.4, 10.4, 4.4], color: slate })
  p.beam([x, h + 10, z], [x, h + 13, z], { radius: 0.09, color: gilt })
  p.box([x + 1.25, h + 12, z], [2.5, 1.2, 0.1], claret)
  for (let i = 0; i < 9; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / 9
    for (let y = 5; y < h - 2; y += 5)
      p.add('box', [x + Math.sin(a) * 3.45, y, z + Math.cos(a) * 3.45], {
        size: [0.82, 2.8, 0.14],
        color: ink,
        rotation: [0, a, 0],
      })
  }
}
function keep(p: District) {
  p.box([0, 11, 26], [24, 22, 21], stone)
  for (let i = 0; i < 6; i++) p.box([0, 22 + i, 26], [26 - i * 2.2, 1.12, 23 - i * 2], slate)
  for (let y = 5; y < 22; y += 5) {
    p.box([0, y - 1.6, 15.4], [23, 0.42, 0.7], cream)
    for (let j = -3; j <= 3; j++) {
      p.box([j * 2.65, y, 15.38], [1.4, 2.86, 0.26], glass)
      p.box([j * 2.65, y, 15.2], [0.13, 2.88, 0.11], gilt)
    }
  }
  turret(p, [0, 28], 32)
}
function room(p: District, [x, h]: [number, number], color: number) {
  p.box([x, -0.2, 0], [22, 0.4, 24], color)
  for (const s of [-1, 1]) {
    p.box([x + s * 11, h / 2, 0], [0.4, h, 24], color)
    p.box([x, h / 2, s * 12], [22, h, 0.4], color)
  }
  const ceiling = new Mesh(new PlaneGeometry(22, 24), new MeshLambertMaterial({ color }))
  ceiling.position.set(x, h, 0)
  ceiling.rotation.x = Math.PI / 2
  p.root.add(ceiling)
}
function salon(p: District) {
  room(p, [200, 8], wood)
  p.box([200, 0.02, 0], [7, 0.04, 23.5], claret)
  for (const s of [-1, 1]) {
    p.box([200 + s * 3.31, 0.05, 0], [0.09, 0.03, 23.5], gilt)
    for (let j = -2; j <= 2; j++) {
      const z = j * 4.4,
        x = 200 + s * 6
      p.add('pole', [x, 4, z], { size: [0.4, 8, 0.4], color: cream })
      p.block([x, z], [0.7, 0.7])
      for (const y of [0.4, 7.6])
        p.add('pole', [x, y, z], { size: [0.63, 0.56, 0.63], color: gilt })
      p.box([200 + s * 10.74, 4, z], [0.21, 6, 3.41], glass)
      for (const a of [-1, 1]) p.box([200 + s * 10.51, 4, z + a * 1.68], [0.44, 6.86, 0.69], claret)
    }
    for (const z of [-3, 4]) {
      const x = 200 + s * 4.6
      p.block([x, z], [1.22, 2.2])
      p.box([x, 0.51, z], [1.8, 0.86, 3.8], jade)
      p.box([x + s * 0.78, 1.1, z], [0.4, 1.49, 3.8], jade)
    }
  }
  p.box([200, 3.8, 11.7], [5.3, 5.4, 0.2], gilt)
  p.box([200, 3.8, 11.5], [4.85, 4.95, 0.24], jade)
  p.add('box', [200, 3.8, 11.3], {
    size: [2.48, 2.48, 0.1],
    color: gilt,
    rotation: [0, 0, Math.PI / 4],
  })
  for (const z of [-4, 4]) {
    p.beam([200, 5, z], [200, 8, z], { radius: 0.07, color: gilt })
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        x = 200 + 1.68 * Math.cos(a),
        v = z + 1.68 * Math.sin(a)
      p.beam([200, 5, z], [x, 4.51, v], { radius: 0.055, color: gilt })
      p.add('round', [x, 4.71, v], { size: [0.17, 0.31, 0.17], color: cream })
    }
  }
}
function basement(p: District) {
  room(p, [260, 5], 0x546376)
  for (let i = -5; i <= 5; i++) {
    p.box([260 + i * 2, 0.01, 0], [0.024, 0.02, 24], iron)
    p.box([260, 0.01, i * 2], [22, 0.02, 0.024], iron)
  }
  for (const x of [254, 260, 266])
    for (const z of [-8, -4, 0, 4, 8]) {
      p.box([x, 4.85, z], [3.5, 0.16, 0.56], ink)
      p.box([x, 4.75, z], [3.28, 0.07, 0.44], 0xe8ffff)
    }
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) consoleDesk(p, 260 + s * (2.2 + i * 2.22), -5 + j * 4.55)
  p.sign([260, 3.2, 11.7], 'GREED ISLAND', { width: 6, bg: '#162a31', fg: '#9deccf' })
}
function consoleDesk(p: District, x: number, z: number) {
  p.block([x, z], [1.26, 1.05])
  p.box([x, 0.5, z], [2, 1, 1.42], iron)
  p.box([x, 1.02, z], [2.14, 0.09, 1.61], 0xc3d3d4)
  p.box([x, 1.68, z + 0.28], [1.51, 1.22, 0.94], ink)
  p.box([x, 1.73, z - 0.21], [1.28, 0.93, 0.07], 0x387877)
  p.add('box', [x, 1.75, z - 0.26], {
    size: [0.47, 0.47, 0.05],
    color: 0x85e2ae,
    rotation: [0, 0, Math.PI / 4],
  })
  p.box([x, 1.18, z - 0.5], [0.92, 0.2, 0.5], cream)
  p.add('pole', [x, 1.3, z - 0.5], { size: [0.2, 0.05, 0.2], color: 0x95a3a4 })
  for (const a of [-1, 1]) {
    p.box([x + a * 0.19, 1.17, z - 0.759], [0.2, 0.058, 0.022], ink)
    p.box([x + a * 0.32, 1.31, z - 0.5], [0.12, 0.028, 0.07], iron)
  }
  p.box([x + 0.33, 1.2, z - 0.76], [0.08, 0.05, 0.02], 0x49ff83)
}
