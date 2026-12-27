import {
  type SetPiece,
  hash,
  hills,
  grove,
  lawn,
  cream,
  wood,
  iron,
  glass,
  tau,
  tiles,
} from '../exam/kit'
const moss = 0x5e803e,
  bark = 0x58422e
function trail(p: SetPiece, river = false) {
  p.base(moss)
  hills(p)
  for (let i = 0; i < 60; i++)
    p.add('pole', [Math.sin(i * 0.22) * 1.2, 0.006, i * 1.8 - 54], [3.6, 0.02, 3.8], 0xb39767)
  lawn(p, (x, z) => Math.abs(x) < 4 || (river && Math.abs(z + 6) < 2.6))
}
function roots(p: SetPiece, x: number, z: number) {
  const height = 13 + hash(x, z) * 7
  const fork = x + hash(z, x) * 1.8 - 0.9
  p.beam([x, -0.55, z], [fork, height, z], 2.08, bark)
  for (let i = 0; i < 5; i++) {
    const a = hash(i, x + z) * tau
    const u = fork + Math.cos(a) * 3.2,
      v = z + Math.sin(a) * 3.2
    p.beam([fork, height * 0.51 + i * 0.51, z], [u, height * 0.87, v], 0.48, bark, 0)
    p.add('leaf', [u, height * 0.87, v], [2.5, 2.1, 2.8], i % 2 ? 0x395d30 : 0x516f32)
  }
  p.block(x, z, 2.31, 2.31)
  for (let j = 0; j < 7; j++) {
    const a = (j * tau) / 7
    p.beam(
      [x + 4.4 * Math.cos(a), -0.4, z + 4.4 * Math.sin(a)],
      [x + Math.cos(a), 4.6, z + Math.sin(a)],
      0.83,
      0x53512c,
      0,
    )
    p.add(
      'leaf',
      [x + 3 * Math.cos(a), height - 2 + hash(j, x) * 6, z + 3 * Math.sin(a)],
      [5, 4, 5],
      j % 2 ? 0x37613c : 0x639044,
    )
  }
}
export function ngl(p: SetPiece) {
  trail(p)
  grove(p, (x) => Math.abs(x) < 13)
  for (const s of [-1, 1])
    for (let i = 0; i < 8; i++)
      roots(p, s * (7 + hash(i, s) * 4), i * 12 - 42 + (hash(s, i) - 0.5) * 7)
}
export function clearing(p: SetPiece) {
  p.base(0x869d52)
  grove(p, (x, z) => Math.hypot(x, z) < 19, 650)
  lawn(p, (x, z) => Math.hypot(x, z) < 6)
  for (let i = 0; i < 15; i++)
    roots(p, 21 * Math.sin((i * tau) / 15), 21 * Math.cos((i * tau) / 15))
  for (let i = 0; i < 83; i++) {
    const a = i * 2.4,
      r = 4 + hash(i, 8) * 14
    p.add('leaf', [r * Math.sin(a), 0.04, r * Math.cos(a)], [0.27, 0.064, 0.11], 0xdcca78, [
      0,
      a,
      0,
    ])
  }
  p.beam([-13, 0.54, 4], [-6, 0.51, 8], 0.54, bark)
  p.block(-9.5, 6, 3.9, 2.45)
}
export function border(p: SetPiece) {
  trail(p)
  grove(p, (x, z) => Math.abs(x) < 18 || Math.abs(z) < 5)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 42; j++) {
      const x = s * (4 + j * 0.98)
      p.add('pole', [x, 2, 4], [0.46, 4.4, 0.46], wood)
      p.add('cone', [x, 4.6, 4], [0.47, 0.85, 0.47], 0xa77848)
    }
    p.block(s * 24, 4, 20.78, 0.78)
    roots(p, s * 6, 4)
    p.box([s * 7, 1.67, -1], [5, 3.34, 4], 0xbea671)
    p.box([s * 7, 3.56, -1], [6, 0.61, 5], bark)
    p.box([s * 7, 2, -3.04], [3.6, 1.37, 0.14], glass)
    p.block(s * 7, -1, 2.8, 2.35)
  }
  p.box([0, 5.9, 3.8], [13, 1.95, 1.1], wood)
  p.sign([0, 5.93, 3.18], 'N G L', 9.4, '#405232', '#fff4cc')
}
export function survey(p: SetPiece) {
  trail(p)
  grove(p, (x, z) => Math.abs(x) < 16 && Math.abs(z) < 22)
  for (const s of [-1, 1]) {
    const x = s * 7
    for (const k of [-1, 1])
      p.box([x + k * 1.72, 1.85, 4], [0.13, 5.22, 7], 0xcbab70, [0, 0, k * 0.73])
    p.box([x, 1.56, 7.36], [3.4, 3.12, 0.15], 0x987849)
    p.block(x, 4, 3.6, 3.64)
    p.box([s * 3.5, 0.87, -3], [3, 0.18, 1.14], wood)
    p.block(s * 3.5, -3, 1.75, 0.8)
    for (let j = 0; j < 5; j++) {
      const u = s * 3.5 + j * 0.5 - 1
      p.add('pole', [u, 1.19, -3], [0.17, 0.48, 0.17], j % 2 ? glass : 0xb8c788)
      p.add('pole', [u, 1.45, -3], [0.18, 0.06, 0.18], cream)
    }
    for (const i of [-1, 1]) p.box([s * 3.5 + i * 1.31, 0.44, -3], [0.15, 0.88, 1], bark)
  }
  p.box([0, 2.17, 10], [5, 3.24, 0.24], wood)
  p.block(0, 10, 2.74, 0.5)
  p.box([0, 2.17, 9.85], [4.71, 2.96, 0.14], cream)
  for (let i = 0; i < 14; i++)
    p.add(
      'leaf',
      [Math.sin(i) * 1.43, 2.13 + Math.cos(i * 4) * 0.79, 9.7],
      [0.32, 0.27, 0.09],
      moss,
    )
}
export function hut(p: SetPiece, x: number, z: number) {
  p.add('pole', [x, 1.7, z], [3.34, 3.4, 3.34], 0xe8c996)
  p.add('cone', [x, 5, z], [4.55, 3.96, 4.55], 0xae863d)
  p.block(x, z, 3.66, 3.66)
  for (let j = 0; j < 16; j++) {
    const a = (j * tau) / 16
    p.beam([x + Math.sin(a) * 4.37, 3, z + Math.cos(a) * 4.37], [x, 7.27, z], 0.085, 0xc3a556)
  }
  p.box([x, 1.33, z - 3.23], [1.68, 2.66, 0.25], wood)
  for (const s of [-1, 1])
    p.box([x + s * 1.97, 1.76, z - 2.63], [1, 1.19, 0.25], bark, [0, -s * 0.64, 0])
}
export function village(p: SetPiece) {
  trail(p, true)
  grove(p, (x, z) => Math.abs(x) < 30 && Math.abs(z) < 30)
  for (const s of [-1, 1]) for (const j of [-1, 0, 1]) hut(p, s * (8 + 3 * Math.abs(j)), j * 13 + 7)
  hut(p, 0, 26)
  p.box([0, 0.04, -6], [102, 0.065, 5], 0x509da5)
  p.block(-24, -6, 22, 2.66)
  p.block(24, -6, 22, 2.66)
  for (let j = 0; j < 15; j++) p.box([0, 0.102, -9 + j * 0.42], [4, 0.1, 0.4], wood)
  for (const s of [-1, 1]) {
    p.beam([s * 2, 0.99, -9], [s * 2, 0.99, -3], 0.065, bark)
    for (const z of [-9, -6, -3]) p.add('pole', [s * 2, 0.61, z], [0.097, 1.2, 0.097], bark)
  }
}
export function factory(p: SetPiece) {
  p.indoor = true
  tiles(p, [21, 29], 0x5a605b)
  p.limit = (x, z) => Math.abs(x) < 20 && Math.abs(z) < 28
  p.box([0, 13, 0], [43, 0.5, 59], iron)
  for (const s of [-1, 1]) {
    p.box([s * 21, 6.5, 0], [1, 13, 59], 0x434d4c)
    p.box([0, 6.5, s * 29], [42, 13, 1], 0x474e51)
    for (let j = -2; j <= 2; j++) {
      const z = j * 10,
        x = s * 9
      p.add('pole', [x, 4, z], [3.68, 8, 3.68], 0x889694)
      p.block(x, z, 4, 4)
      p.add('round', [x, 8, z], [3.66, 1.84, 3.66], 0x87938c)
      for (const y of [0.6, 6.7, 7.8]) p.add('pole', [x, y, z], [3.83, 0.24, 3.83], iron)
      p.beam([x, 9, z], [x, 11, z], 0.38, 0xc08847)
      p.beam([x, 11, z], [s * 4, 11, z], 0.38, 0xc08847)
      p.box([0, 12.58, z], [6, 0.15, 0.61], 0xffedb5)
    }
    p.beam([s * 4, 11, -28], [s * 4, 11, 28], 0.47, 0x955734)
    p.box([s * 3.9, 0.034, 0], [0.17, 0.034, 56], 0xf7ba4f)
  }
  p.sign([0, 6.4, 28.28], 'D²', 10, '#272e30', '#efc865')
  p.box([0, 2, 28.3], [6, 4, 0.2], iron)
}
