import { hash } from '../nature/field'
import type { Solid } from './solids'

// Interpretations at walking scale. The silhouettes are not survey data.
type Triple = [number, number, number]
type Block = (center: Triple, size: Triple, color: string) => void
export function features(n: number, items: Solid[]) {
  function block([x, z, y]: Triple, [w, d, height]: Triple, color: string) {
    items.push({ x: x - w / 2, z: z - d / 2, w, d, base: y, height, color })
  }
  if (n === 77) return lighthouse(block)
  if (n === 29) return trickTower(block)
  if (n === 79) return elena(block)
  if ([91, 130].includes(n)) nest(block, n)
  if ([28, 36, 122].includes(n)) mountains(block, n)
  if ([37, 41, 81].includes(n)) turrets(block)
  if (n >= 98 && n <= 101) columns(block)
  return false
}
const ivory = '#e9dfc3',
  slate = '#344956',
  amber = '#ffe19a',
  brick = '#af5040'
function railing(block: Block) {
  for (const x of [195.3, 204.7]) {
    for (let j = 0; j < 7; j++) block([x, 213.5 + j * 1.5, 42.6], [0.12, 0.12, 1.2], slate)
    block([x, 218, 43.8], [0.15, 9.3, 0.14], slate)
  }
  for (const z of [213.5, 222.5]) {
    for (let j = 0; j < 6; j++) block([196.25 + j * 1.5, z, 42.6], [0.12, 0.12, 1.2], slate)
    block([200, z, 43.8], [9.5, 0.15, 0.14], slate)
  }
}
function lighthouse(block: Block) {
  // Soufrabi lighthouse: masonry shaft, gallery, glazed lantern and cap.
  for (let i = 0; i < 14; i++) {
    const width = 10 - i * 0.32
    block([200, 218, i * 3], [width, width, 3], i === 4 || i === 9 ? brick : ivory)
    if (i % 3 === 1) block([200, 218 - width / 2, i * 3 + 1], [0.8, 0.18, 1.4], slate)
  }
  block([200, 212.85, 0], [2.4, 0.36, 3.8], slate)
  block([200, 212.63, 0.1], [1.9, 0.12, 3.3], '#764c35')
  block([200, 212.5, 2.1], [1, 0.12, 0.85], amber)
  block([200, 212.65, 3.8], [3.4, 1.4, 0.35], brick)
  railing(block)
  block([200, 218, 42], [10, 10, 0.6], slate)
  block([200, 218, 42.6], [5.5, 5.5, 4], amber)
  for (const x of [197.2, 202.8])
    for (const z of [215.2, 220.8]) block([x, z, 42.6], [0.35, 0.35, 4], slate)
  for (let i = 0; i < 6; i++)
    block([200, 218, 46.6 + i * 0.6], [8 - i * 1.25, 8 - i * 1.25, 0.61], brick)
  return true
}
function trickTower(block: Block) {
  block([200, 232, 0], [49, 49, 108], '#96765d')
  for (let i = 0; i < 14; i++) {
    const x = 177.25 + i * 3.5
    block([x, 207.5, 0], [0.5, 0.5, 108], '#6b5144')
    for (let j = 0; j < 7; j++)
      if (hash(i, j) > 0.7) block([x + 1.4, 207.45, 8 + 14 * j], [1.2, 0.3, 2.1], '#362f32')
  }
  for (let i = 0; i < 3; i++) block([200, 232, 106 + i], [50 + i, 50 + i, 1], '#b29a7e')
  return true
}
function elena(block: Block) {
  for (let i = 0; i < 9; i++) {
    block([200, 223, i * 5], [13, 13, 5], ivory)
    block([200, 223, i * 5 + 3], [13.2, 13.2, 1.3], '#437880')
  }
  for (let i = 0; i < 12; i++) block([200, 223, 45 + i], [18 - i * 1.4, 18 - i * 1.4, 1], '#425176')
  return true
}
function nest(block: Block, n: number) {
  for (let j = 0; j < 7; j++) {
    const x = 200 + Math.cos(j * 2.4) * j * 4,
      z = 247 + Math.sin(j * 2.4) * j * 3
    const layers = n === 91 ? 30 - j * 3 : 9
    for (let i = 0; i < layers; i++) {
      const w = (n === 91 ? 24 : 14) * (1 - i / layers) ** 0.48
      block([x + Math.sin(i * 0.32) * 1.6, z, i * 2], [w, w, 2.1], i % 3 ? '#8a6045' : '#78513c')
    }
  }
  block([200, 222, 0], [5, 5, 6], '#382d27')
}
function mountains(block: Block, n: number) {
  for (const sign of [-1, 1])
    for (let i = 0; i < 26; i++) {
      const w = 86 - i * 3
      block(
        [200 + sign * (n === 28 ? w / 2 + 6 : 58), 293, i * 4],
        [w, w, 4.1],
        i > 21 ? '#deded0' : i > 10 ? '#716d68' : '#455c4a',
      )
    }
}
function turrets(block: Block) {
  for (const x of [179, 221]) {
    block([x, 232, 0], [9, 10, 23], ivory)
    for (let i = 0; i < 14; i++) block([x, 232, 23 + i], [12 - i * 0.8, 13 - i * 0.8, 1.05], slate)
    for (let i = 0; i < 4; i++) block([x, 226.9, 3 + i * 5], [1.7, 0.3, 2.9], amber)
  }
}
function columns(block: Block) {
  for (const x of [184, 190, 196, 204, 210, 216]) {
    block([x, 227, 0], [1.6, 1.6, 9], ivory)
    block([x, 227, 8], [2.4, 2.4, 1], '#c29c55')
  }
  block([200, 227, 9], [37, 6, 1.5], '#28645f')
  for (let i = 0; i < 6; i++)
    block([200, 227, 10.5 + i * 0.6], [38 - i * 4, 7 - i, 0.65], '#38746b')
}
// Keep boats offshore. Walkable land and its collision boundary share the same quay.
export function harbour(items: Solid[], seed: number, quay: number) {
  function box([x, z, base]: Triple, [w, d, height]: Triple, color: string) {
    items.push({ x, z, base, w, d, height, color })
  }
  for (let i = 0; i < 320; i++) {
    box(
      [quay - 4 - hash(seed, i) * 178, hash(i, seed + 7) * 400, -0.39],
      [1 + hash(i, 44) * 7, 0.17, 0.025],
      i % 3 ? '#549baf' : '#a0c8c0',
    )
  }
  for (let i = 0; i < 8; i++) {
    const z = 42 + i * 41 + hash(seed, i) * 9
    const x = quay - 14 - hash(i, seed) * 38
    const length = 8 + hash(i, 17) * 10
    box([x, z, -0.6], [4, length, 1.3], i % 2 ? '#883e34' : '#244456')
    box([x - 0.1, z, 0.7], [4.2, length, 0.26], '#eee0b9')
    box([x + 0.4, z + 1, 0.96], [3.2, 3, 1.7], '#e1d4b8')
    box([x + 0.35, z + 1, 1.6], [3.3, 3, 0.65], '#304d57')
    box([x + 1.9, z + 5, 0.96], [0.18, 0.18, 12], '#604533')
    for (let j = 0; j < 12; j++)
      box(
        [x + 1.86, z + 5.25, 2 + j * 0.82],
        [0.24, (12 - j) * 0.46, 0.83],
        i % 2 ? '#e4b372' : '#f2ebd5',
      )
  }
  for (let z = 4; z < 400; z += 8) {
    box([quay - 0.55, z, -1], [0.55, 0.55, 2], '#674f3e')
    box([quay - 0.63, z - 0.08, 1], [0.71, 0.71, 0.16], '#d7c095')
  }
}
