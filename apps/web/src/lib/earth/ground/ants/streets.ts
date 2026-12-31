import { kerbs, storefront } from '../street/fixtures'
import { fixtures } from '../neighborhood/fixtures'
import { type SetPiece, hash, hills, iron, cream, wood, glass, tree, tiles, tau } from '../exam/kit'

// These streets interpret the dots on the regional map, not surveyed city plans.
export function avenue(p: SetPiece, seed: number, accent: number) {
  const sandy = seed === 138 || seed === 139
  hills(p)
  skyline(p, seed)
  tiles(p, [44, 48], sandy ? 0xcbae85 : 0xbab5a8)
  p.limit = (x, z) => Math.abs(x) < 10 && Math.abs(z) < 40
  if (![144, 139].includes(seed)) {
    kerbs(p, 5.5, 0.028)
    p.box([0, 0.015, 0], [11, 0.025, 110], sandy ? 0xb09173 : 0x62676c)
    for (let i = -9; i <= 9; i++) p.box([0, 0.034, i * 5], [0.12, 0.015, 2.4], cream)
  }
  for (const s of [-1, 1]) {
    for (let i = -5; i <= 5; i++) {
      const z = i * 8.6
      facade(p, [s, i], { seed, accent })
      if (i % 2 === 0 && !sandy) tree(p, [s * 7.6, 0, z + 2], 6 + hash(i, seed) * 3)
    }
    lamps(p, seed, s)
  }
}
function lamps(p: SetPiece, seed: number, s: number) {
  for (let i = -2; i <= 2; i++) {
    const x = s * 5.7,
      z = i * 16 - 4
    if (seed === 137 && s === -1 && i === 0) continue
    p.beam([x, 0, z], [x, 5, z], { radius: 0.083, color: iron })
    p.beam([x, 5, z], [x - s, 5.25, z], { radius: 0.065, color: iron })
    p.box([x - s, 5.2, z], [0.84, 0.18, 0.35], cream)
    p.block([x, z], [0.27, 0.27])
  }
}
function facade(
  p: SetPiece,
  [s, i]: [number, number],
  { seed, accent }: { seed: number; accent: number },
) {
  storefront(p, [s, i * 8.6], accent)
  const east = seed >= 143
  const x = s * 14,
    z = i * 8.6,
    h = 5 + Math.floor(hash(i * s, seed) * (seed === 133 ? 7 : 3)) * 3
  const color = [0xb68b68, 0xcca782, 0xeee0bf, 0x9caea6, 0xc9bbad][
    Math.floor(hash(seed + s, i) * 5)
  ]!
  p.box([x, h / 2, z], [8, h, 8.35], color)
  p.box([x, h, z], [8.6, 0.42, 8.6], east ? 0x495753 : accent)
  if (!east) fixtures(p, [x, h + 0.21, z], accent)
  p.box([x - s * 4.04, 1.35, z], [0.18, 2.7, 5.9], glass)
  p.add('box', [x - s * 4.5, 2.95, z], {
    size: [1.68, 0.23, 7.3],
    color: i % 2 ? accent : cream,
    rotation: [0, 0, s * 0.17],
  })
  for (const dz of [-2.4, 0, 2.4])
    for (let y = 4; y < h - 0.1; y += 3) {
      p.box([x - s * 4.05, y, z + dz], [0.13, 1.59, 1.38], glass)
      p.box([x - s * 4.16, y - 0.81, z + dz], [0.36, 0.14, 1.65], cream)
    }
  if (east)
    for (const slope of [-1, 1])
      p.add('box', [x + slope * 2.15, h + 0.93, z], {
        size: [4.98, 0.32, 9],
        color: 0x384f50,
        rotation: [0, 0, -slope * 0.41],
      })

  for (const dz of [-2.8, 0, 2.8]) p.box([x - s * 4.15, 1.35, z + dz], [0.12, 2.7, 0.11], cream)
  p.box([x - s * 4.15, 2.13, z], [0.11, 0.09, 5.75], cream)
  p.box([x - s * 3.1, h + 0.69, z - 2], [1, 1.38, 1.2], iron)
}
export function clock(p: SetPiece, y: number, z: number) {
  p.add('pole', [0, y, z], { size: [1.5, 0.3, 1.5], color: iron, rotation: [tau / 4, 0, 0] })
  p.add('pole', [0, y, z - 0.16], {
    size: [1.34, 0.06, 1.34],
    color: cream,
    rotation: [tau / 4, 0, 0],
  })
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    p.add('box', [Math.sin(a) * 1.13, y + Math.cos(a) * 1.13, z - 0.21], {
      size: [0.08, 0.21, 0.03],
      color: wood,
      rotation: [0, 0, -a],
    })
  }
  p.beam([0, y, z - 0.23], [0.54, y + 0.35, z - 0.23], { radius: 0.066, color: iron })
  p.beam([0, y, z - 0.23], [-0.41, y + 0.88, z - 0.23], { radius: 0.046, color: iron })
}
export function bus(p: SetPiece, x: number, c: number) {
  coachwork(p, x)
  p.block([x, 2], [1.69, 4.85])
  p.box([x, 1.85, 2], [2.98, 2.7, 9], cream)
  p.box([x, 1.03, 2], [3, 0.9, 9.12], c)
  p.box([x, 2.27, -2.52], [2.73, 1.36, 0.1], glass)
  for (const s of [-1, 1]) {
    p.box([x + s, 1, -2.59], [0.58, 0.31, 0.1], 0xffedb2)
    for (let j = 0; j < 6; j++)
      p.box([x + s * 1.5, 2.33, -1.7 + j * 1.43], [0.06, 1.1, 1.28], glass)
    for (const z of [-0.8, 4.8]) {
      p.add('pole', [x + s * 1.39, 0.6, z], {
        size: [0.64, 0.46, 0.64],
        color: 0x252731,
        rotation: [0, 0, tau / 4],
      })
      p.add('pole', [x + s * 1.64, 0.6, z], {
        size: [0.34, 0.08, 0.34],
        color: 0x949b9c,
        rotation: [0, 0, tau / 4],
      })
    }
  }
}

function skyline(p: SetPiece, seed: number) {
  for (const s of [-1, 1])
    for (let j = -5; j <= 5; j++) {
      const x = j * 8.6,
        h = 5 + hash(seed, j) * 14,
        z = s * (51 + hash(j, seed) * 8)
      p.box([x, h / 2, z], [8.48, h, 8.65], j % 2 ? 0xd4c0a3 : 0x9ca5a6)
      p.box([x, h, z], [8.8, 0.37, 9], iron)
      for (let y = 2; y < h - 1; y += 3)
        for (const u of [-2.6, 0, 2.6]) p.box([x + u, y, z - s * 4.35], [1.67, 1.68, 0.17], glass)
    }
}

function coachwork(p: SetPiece, x: number) {
  const rubber = 0x23292c
  p.box([x, 2.26, -2.576], [0.048, 1.38, 0.032], rubber)
  p.box([x, 0.53, -2.61], [3.02, 0.17, 0.22], rubber)
  p.box([x, 0.56, -2.73], [0.55, 0.14, 0.026], 0xd4c29a)
  p.box([x, 3.04, -2.56], [2.67, 0.26, 0.12], rubber)
  p.box([x, 3.25, 1.8], [1.84, 0.26, 3.8], 0xb8b5a8)
  for (let i = 0; i < 6; i++) p.box([x, 0.81 + i * 0.077, -2.575], [1.19, 0.042, 0.038], rubber)
  for (const s of [-1, 1]) {
    p.box([x + s * 1.29, 1.02, -2.651], [0.13, 0.22, 0.036], 0xbc5417)
    p.box([x + s * 1.59, 2.83, -2.56], [0.46, 0.06, 0.12], rubber)
    p.box([x + s * 1.78, 2.55, -2.56], [0.21, 0.56, 0.14], rubber)
    p.add('box', [x + s * 0.61, 1.8, -2.59], {
      size: [0.98, 0.039, 0.037],
      color: rubber,
      rotation: [0, 0, 0.14],
    })
    p.box([x + s * 1.511, 1.4, 2], [0.044, 0.067, 9.04], cream)
    p.box([x + s * 1.516, 1.69, 2], [0.041, 0.082, 9], rubber)
  }
}
