import { type District, claret, gilt, horizon, ink, jade } from './city'
import { cream, iron, wood, tau, tiles, tree, hash } from '../exam/kit'
function stall(p: District, x: number, z: number) {
  const fabric = [0xa1373c, 0x31776e, 0x48568b, 0xcd873b][Math.floor(hash(x, z) * 4)]!
  p.block([x, z], [2.4, 1.52])
  p.box([x, 0.53, z], [4.4, 1, 2.48], wood)
  p.box([x, 1.06, z], [4.55, 0.14, 2.61], fabric)
  for (const i of [-1, 1])
    for (const k of [-1, 1])
      p.add('pole', [x + i * 2.15, 1.69, z + k * 1.24], { size: [0.06, 3.38, 0.06], color: iron })
  for (let i = 0; i < 10; i++) {
    const a = x - 2.25 + i * 0.5,
      c = i % 2 ? fabric : cream
    for (const s of [-1, 1])
      p.add('box', [a, 3.52, z + s * 0.85], {
        size: [0.5, 0.1, 1.92],
        color: c,
        rotation: [s * 0.39, 0, 0],
      })
    p.box([a, 3.04, z - 1.74], [0.51, 0.34, 0.1], c)
  }
  for (let i = 0; i < 5; i++) {
    const a = x + i * 0.79 - 1.53,
      h = 0.24 + hash(Math.floor(z), i) * 0.37
    p.add('round', [a, 1.17 + h, z], { size: [0.34, h, 0.36], color: i % 2 ? 0x61999a : 0xb88652 })
    p.add('pole', [a, 1.16 + 1.93 * h, z], { size: [0.21, 0.19, 0.21], color: gilt })
    p.add('box', [a, 1.28, z - 0.67], {
      size: [0.29, 0.34, 0.042],
      color: cream,
      rotation: [-0.21, 0, 0],
    })
    p.box([a, 1.29, z - 0.7], [0.17, 0.029, 0.024], ink)
  }
}
export function market(p: District) {
  horizon(p)
  tiles(p, [43, 44], 0xc7b99b)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const z = -3 - j * 5.45
      stall(p, side * 5.64, z)
      stall(p, side * 14.5, z)
    }
    for (let j = 0; j < 5; j++) tree(p, [side * 21, 0, -j * 8], 8)
  }
  mall(p)
}
function mall(p: District) {
  for (const s of [-1, 1]) {
    const x = s * 14.2
    p.box([x, 6.53, 18], [0.5, 13, 31], cream)
    p.block([x, 18], [0.53, 15.86])
    p.box([s * 8.46, 6.2, 3], [11.5, 12.41, 0.4], 0x508291)
    p.block([s * 8.46, 3], [6, 0.45])
    for (let j = 0; j < 6; j++) p.box([s * (3 + j * 2.14), 6.2, 2.71], [0.19, 12.42, 0.3], cream)
    for (let j = 0; j < 5; j++) boutique(p, s, 6 + j * 6)
    p.box([s * 9.36, 5.55, 18], [9.4, 0.48, 31], cream)
    p.box([s * 4.68, 6.22, 18], [0.21, 1.14, 31], gilt)
    for (let j = 0; j < 8; j++) {
      p.add('pole', [s * 5.34, 2.67, 4 + j * 4], { size: [0.21, 5.44, 0.21], color: 0xb8a489 })
      p.block([s * 5.34, 4 + j * 4], [0.46, 0.46])
    }
  }
  p.box([0, 10.45, 3], [29, 4.1, 0.71], ink)
  p.sign([0, 10.39, 2.58], 'SALOMA', { width: 16, bg: '#192e42', fg: '#f8ce81' })
  p.box([0, 6.5, 33.5], [28.42, 13, 0.4], jade)
  p.block([0, 33.5], [14.4, 0.52])
  p.box([0, 13, 18], [28.4, 0.26, 31], 0xb7dbe3)
  for (let j = 0; j < 11; j++) p.box([0, 12.73, 3 + j * 3], [28.4, 0.31, 0.14], iron)
  for (let j = 0; j < 4; j++) p.box([0, 12.52, 6 + j * 7], [5.3, 0.15, 0.61], 0xffefb4)
  p.add('pole', [0, 0.48, 24], { size: [3.32, 0.96, 3.32], color: cream })
  p.add('pole', [0, 0.99, 24], { size: [3.11, 0.07, 3.11], color: 0x429ba4 })
  p.block([0, 24], [3.44, 3.44])
  p.add('pole', [0, 3, 24], { size: [0.14, 4, 0.14], color: gilt })
  for (let i = 0; i < 9; i++) {
    p.beam([0, 2.1 + i * 0.36, 24], [Math.sin(i) * 1.24, 2.1 + i * 0.36, 24 + Math.cos(i) * 1.24], {
      radius: 0.085,
      color: gilt,
    })
    p.add('round', [Math.sin(i) * 1.24, 2.1 + i * 0.36, 24 + Math.cos(i) * 1.24], {
      size: [0.66, 0.66, 0.66],
      color: gilt,
    })
  }
}
function boutique(p: District, s: number, z: number) {
  for (const y of [2.44, 8.29]) {
    p.box([s * 11.41, y, z], [4.96, 4.86, 5.98], 0x253d52)
    p.box([s * 8.78, y + 1.75, z], [0.46, 1.04, 5.83], z % 4 ? claret : jade)
    for (let k = -1; k <= 1; k++) {
      p.box([s * 8.83, y - 0.38, z + k * 1.8], [0.16, 3.16, 1.64], 0x81b3c2)
      p.add('round', [s * 8.43, y - 0.46, z + k * 1.8], {
        size: [0.23, 0.81, 0.41],
        color: k ? cream : gilt,
      })
    }
  }
  p.block([s * 11.46, z], [3.33, 3])
}
export function bayloke(p: District) {
  p.indoor = true
  p.limit = (x, z) => Math.abs(x) < 15.4 && Math.abs(z) < 18
  tiles(p, [16, 20], 0xe8cda3)
  p.box([0, 11.8, 0], [32, 0.38, 38], 0xe1bf86)
  for (const s of [-1, 1]) {
    p.box([s * 16, 6, 0], [0.4, 12, 38], jade)
    p.box([0, 6, s * 18.6], [32, 12, 0.51], 0x3e3332)
    for (let j = -2; j <= 2; j++) {
      const z = j * 6.4
      p.add('pole', [s * 9, 5.8, z], { size: [0.83, 11.6, 0.83], color: 0x29544b })
      for (const h of [0.46, 1.23, 10.33, 11.12])
        p.add('pole', [s * 9, h, z], { size: [1.03, 0.29, 1.03], color: gilt })
      p.block([s * 9, z], [1.23, 1.23])
    }
    p.box([s * 6, 1.68, 12], [0.19, 3.36, 0.19], gilt)
    p.add('round', [s * 6, 3.67, 12], { size: [0.66, 0.76, 0.66], color: cream })
  }
  p.box([0, 0.034, -3], [6.62, 0.038, 30], claret)
  for (const s of [-1, 1]) p.box([s * 3.13, 0.061, -3], [0.08, 0.03, 30], gilt)
  p.box([0, 0.81, 12], [11.55, 1.62, 2], wood)
  p.block([0, 12], [5.99, 1.24])
  p.box([0, 1.69, 12], [12, 0.19, 2.22], gilt)
  p.sign([0, 5.83, 18.22], 'BAYLOKE', { width: 13, bg: '#332832', fg: '#edcd8c' })
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 22; i++) {
      const a = (i * tau) / 22,
        r = 3.63 - j * 1.06
      p.beam([0, 11.5, 1], [Math.sin(a) * r, 9 - j, 1 + Math.cos(a) * r], {
        radius: 0.055,
        color: gilt,
      })
      p.add('round', [Math.sin(a) * r, 8.55 - j, 1 + Math.cos(a) * r], {
        size: [0.18, 0.71, 0.18],
        color: 0xffedb2,
      })
    }
}
export function beitacle(p: District) {
  horizon(p)
  tiles(p, [43, 44], 0xb2aca3)
  p.high([0, 22, 18], [32, 44, 21], 0xb09483)
  p.block([0, 18], [16.3, 10.8])
  for (let j = 0; j < 3; j++) p.high([0, 44 + j * 3, 18], [28 - j * 4.5, 4, 19 - j * 2], 0x816956)
  for (let i = -5; i <= 5; i++) p.box([i * 3, 23, 7.37], [0.52, 42, 0.53], 0xe9ceb0)
  p.box([0, 4.32, 7.1], [33, 8.64, 0.8], ink)
  p.box([0, 5.31, 2.17], [22, 0.81, 10], jade)
  p.sign([0, 6.53, -2.91], 'BEITACLE', { width: 12, bg: '#143c40', fg: '#ffe7aa' })
  for (const s of [-1, 1]) {
    for (const x of [6, 9]) {
      p.add('pole', [s * x, 2.58, -1.92], { size: [0.38, 5.16, 0.38], color: gilt })
      p.block([s * x, -1.92], [0.61, 0.61])
    }
    for (let j = 0; j < 3; j++) {
      p.box([s * (1.14 + j * 2), 2.19, 6.54], [1.91, 4.38, 0.26], 0x689fa9)
      tree(p, [s * 14, 0, -j * 9], 7)
    }
  }
  p.box([0, 0.41, -9], [2.5, 0.7, 9], ink)
  p.box([0, 1.22, -9], [2.08, 0.99, 6.2], iron)
  p.box([0, 1.77, -9], [2.23, 0.17, 6.44], ink)
  p.block([0, -9], [1.6, 4.83])
  for (const s of [-1, 1])
    for (const j of [-3.34, 3.34])
      p.add('pole', [s * 1.16, 0.45, -9 + j], {
        size: [0.45, 0.32, 0.45],
        color: 0x1c1e24,
        rotation: [0, 0, Math.PI / 2],
      })
}
