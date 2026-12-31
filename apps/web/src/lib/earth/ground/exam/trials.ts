import * as T from 'three'
import { type SetPiece, cream, wood, iron, tiles, tau, hash, hills } from './kit'
export function tunnel(p: SetPiece) {
  p.indoor = true
  p.mist = 85
  p.sky = 0x323837
  p.base(0x505751, 0, 290)
  p.limit = (x, z) => Math.abs(x) < (z < 46.6 ? 6.06 : 3.9) && z > -53 && z < 61
  p.floor = (_, z) => Math.max(0, Math.floor((z - 46.6) / 0.6) + 1) * 0.16
  for (let i = 0; i < 24; i++)
    p.box([0, i * 0.16 + 0.08, 46.9 + i * 0.6], [8.3, 0.16, 0.61], 0x8c9383)
  for (let j = 0; j < 21; j++) {
    const z = -54 + j * 6
    for (let i = 0; i < 22; i++) {
      const a = ((i + 0.5) * Math.PI) / 22
      const x = Math.cos(a),
        y = Math.sin(a)
      p.add('box', [x * 7.9, y * 7.9, z], {
        size: [0.36, 1.18, 6.03],
        color: i % 2 ? 0x535f46 : 0x46523e,
        rotation: [0, 0, a],
      })
      p.add('box', [x * 7.56, y * 7.56, z - 3], {
        size: [0.41, 1.14, 0.33],
        color: 0x303935,
        rotation: [0, 0, a],
      })
    }
    for (const s of [-1, 1]) {
      for (const h of [2.26, 3.04, 5.1]) {
        const x = s * Math.sqrt(49 - h * h)
        p.beam([x, h, z - 3], [x, h, z + 3], { radius: 0.34, color: iron })
        p.beam([x, h, z - 2.95], [x, h, z - 2.65], { radius: 0.405, color: 0x596257 })
      }
      p.box([s * 4.9, 5.35, z], [0.24, 0.26, 1.26], 0xff642d)
    }
    p.box([0, 7.18, z], [1.3, 0.28, 3.18], iron)
    p.box([0, 7.01, z], [1.05, 0.14, 2.88], 0xfff5a1)
  }
  gutters(p)
  p.box([0, 4, -56], [16, 8, 0.6], iron)
  p.box([0, 4, 65], [16, 8, 0.6], cream)
}
function gutters(p: SetPiece) {
  for (const side of [-1, 1]) {
    p.box([side * 5.45, 0.013, 0], [0.22, 0.025, 112], 0xcaa65b)
    for (let j = 0; j < 20; j++) {
      const z = -54 + j * 5.6
      p.box([side * 6.2, 0.025, z], [0.78, 0.05, 5.48], iron)
      for (let i = 0; i < 12; i++)
        p.box([side * 6.2, 0.062, z - 2.56 + i * 0.46], [0.76, 0.05, 0.08], 0x758070)
      p.add('round', [side * 5.67, 4.52, z], { size: [0.15, 0.15, 0.15], color: 0xff5d2b })
    }
  }
}
export function hotel(p: SetPiece) {
  p.indoor = true
  tiles(p, [18, 20], 0xe9e8c8)
  p.limit = (x, z) => Math.abs(x) < 16.15 && Math.abs(z) < 18.5
  for (const s of [-1, 1]) {
    p.box([s * 17.5, 6, 0], [0.5, 12, 39], 0xfff2d3)
    p.box([0, 6, s * 19.5], [35, 12, 0.5], 0xfff2d3)
    for (let j = -2; j <= 2; j++) {
      column(p, s * 16.95, j * 8)
      column(p, j * 7.8, s * 18.99)
    }
    for (const y of [0.24, 9.87, 10.5, 11.67]) {
      p.box([s * 17, y, 0], [0.6, 0.38, 39], wood)
      p.box([0, y, s * 19], [34, 0.38, 0.6], wood)
    }
  }
  p.box([0, 12, 0], [36, 0.5, 40], 0xd4bf96)
  for (let i = -2; i <= 2; i++) {
    p.box([0, 11.57, i * 7], [34, 0.39, 0.56], wood)
    for (const x of [-10, 0, 10])
      p.add('pole', [x, 11.2, i * 7], { size: [1.4, 0.28, 1.4], color: 0xfff6d4 })
  }
  for (const x of [-5, 5]) {
    p.box([x, 2.7, 19], [3.57, 5.4, 0.3], wood)
    p.box([x, 2.8, 18.79], [3.16, 4.87, 0.17], 0x99624a)
    p.add('round', [x + 0.89, 2.45, 18.6], { size: [0.14, 0.14, 0.14], color: 0xe7be62 })
  }
}
function column(p: SetPiece, x: number, z: number) {
  p.add('pole', [x, 5.23, z], { size: [0.56, 10.46, 0.56], color: 0x254842 })
  for (const h of [0.48, 0.91, 9.7, 10.21])
    p.add('pole', [x, h, z], { size: [0.72, 0.24, 0.72], color: 0xc99545 })
}
export function tower(p: SetPiece) {
  p.limit = (x, z) => Math.hypot(x, z) < 48 && Math.hypot(x, z) > 6.7
  p.add('pole', [0, -22.05, 0], { size: [52, 44, 52], color: 0x9e7856 })
  p.add('pole', [0, -0.17, 0], { size: [51.8, 0.34, 51.8], color: 0xd7b481 })
  const shaft = new T.Mesh(
    new T.CylinderGeometry(6.1, 6.1, 59, 80),
    new T.MeshLambertMaterial({ color: 0xc69473 }),
  )
  shaft.position.y = 29.5
  shaft.castShadow = true
  shaft.receiveShadow = true
  p.root.add(shaft)
  for (let j = 0; j < 40; j++) {
    const y = 0.74 + j * 1.47
    for (let i = 0; i < 16; i++) {
      const a = (tau * (i + j * 0.5)) / 16
      p.add('box', [6.094 * Math.sin(a), y, 6.094 * Math.cos(a)], {
        size: [0.035, 1.46, 0.035],
        color: 0x946852,
        rotation: [0, a, 0],
      })
    }
  }
  for (let i = 0; i < 80; i++) {
    const a = (i * tau) / 80
    for (let j = 0; j <= 40; j++)
      p.add('box', [6.1 * Math.sin(a), j * 1.475, 6.1 * Math.cos(a)], {
        size: [0.49, 0.029, 0.04],
        color: 0x976f59,
        rotation: [0, a, 0],
      })
    const r = 46 + hash(i, 8) * 2
    p.add('leaf', [r * Math.sin(a), 0.33, r * Math.cos(a)], {
      size: [3, 1 + hash(i, 7) * 3, 3],
      color: i % 2 ? 0x4e803e : 0x6d953a,
    })
  }
  roof(p)
}
function roof(p: SetPiece) {
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++)
      if (Math.hypot(i, j) < 3.35)
        p.box([i * 1.54, 59, j * 1.54], [1.52, 0.11, 1.52], (i + j) % 2 ? 0xd4af8b : 0xc9a27c)
  p.box([0, 2.09, -6.12], [3.05, 4.18, 0.19], iron)
  for (let j = 0; j < 9; j++) p.box([0, 0.27 + j * 0.45, -6.25], [2.94, 0.37, 0.09], 0x586062)
  hills(p)
}
