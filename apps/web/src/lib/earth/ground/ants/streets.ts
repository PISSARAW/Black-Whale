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
    p.beam([x, 0, z], [x, 5, z], 0.083, iron)
    p.beam([x, 5, z], [x - s, 5.25, z], 0.065, iron)
    p.box([x - s, 5.2, z], [0.84, 0.18, 0.35], cream)
    p.block(x, z, 0.27, 0.27)
  }
}
function facade(
  p: SetPiece,
  [s, i]: [number, number],
  { seed, accent }: { seed: number; accent: number },
) {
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
  p.box([x - s * 4.5, 2.95, z], [1.68, 0.23, 7.3], i % 2 ? accent : cream, [0, 0, s * 0.17])
  for (const dz of [-2.4, 0, 2.4])
    for (let y = 4; y < h - 0.1; y += 3) {
      p.box([x - s * 4.05, y, z + dz], [0.13, 1.59, 1.38], glass)
      p.box([x - s * 4.16, y - 0.81, z + dz], [0.36, 0.14, 1.65], cream)
    }
  if (east)
    for (const slope of [-1, 1])
      p.box([x + slope * 2.15, h + 0.93, z], [4.98, 0.32, 9], 0x384f50, [0, 0, -slope * 0.41])

  for (const dz of [-2.8, 0, 2.8]) p.box([x - s * 4.15, 1.35, z + dz], [0.12, 2.7, 0.11], cream)
  p.box([x - s * 4.15, 2.13, z], [0.11, 0.09, 5.75], cream)
  p.box([x - s * 3.1, h + 0.69, z - 2], [1, 1.38, 1.2], iron)
}
export function clock(p: SetPiece, y: number, z: number) {
  p.add('pole', [0, y, z], [1.5, 0.3, 1.5], iron, [tau / 4, 0, 0])
  p.add('pole', [0, y, z - 0.16], [1.34, 0.06, 1.34], cream, [tau / 4, 0, 0])
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    p.box([Math.sin(a) * 1.13, y + Math.cos(a) * 1.13, z - 0.21], [0.08, 0.21, 0.03], wood, [
      0,
      0,
      -a,
    ])
  }
  p.beam([0, y, z - 0.23], [0.54, y + 0.35, z - 0.23], 0.066, iron)
  p.beam([0, y, z - 0.23], [-0.41, y + 0.88, z - 0.23], 0.046, iron)
}
export function bus(p: SetPiece, x: number, c: number) {
  p.block(x, 2, 1.69, 4.85)
  p.box([x, 1.85, 2], [2.98, 2.7, 9], cream)
  p.box([x, 1.03, 2], [3, 0.9, 9.12], c)
  p.box([x, 2.27, -2.52], [2.73, 1.36, 0.1], glass)
  for (const s of [-1, 1]) {
    p.box([x + s, 1, -2.59], [0.58, 0.31, 0.1], 0xffedb2)
    for (let j = 0; j < 6; j++)
      p.box([x + s * 1.5, 2.33, -1.7 + j * 1.43], [0.06, 1.1, 1.28], glass)
    for (const z of [-0.8, 4.8]) {
      p.add('pole', [x + s * 1.39, 0.6, z], [0.64, 0.46, 0.64], 0x252731, [0, 0, tau / 4])
      p.add('pole', [x + s * 1.64, 0.6, z], [0.34, 0.08, 0.34], 0x949b9c, [0, 0, tau / 4])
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
