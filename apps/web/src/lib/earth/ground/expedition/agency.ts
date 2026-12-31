import { type District, horizon, gilt, claret, ink, jade } from '../york/city'
import { tiles, tree, cream, iron, glass, tau, wood, hash } from '../exam/kit'
const pearl = 0xdde1dd
export function agency(p: District) {
  horizon(p)
  tiles(p, [46, 49], 0xb4bbb7)
  for (let i = 0; i < 5; i++) {
    const w = 35 - i * 5.6,
      h = 14 + i * 14
    p.high([0, h / 2, 23], [w, h, w * 0.79], i % 2 ? 0x839da4 : 0x9eaab2)
    p.box([0, h, 23], [w + 0.28, 0.5, w * 0.79 + 0.4], pearl)
    for (const s of [-1, 1])
      p.box([s * (w * 0.5 - 0.3), h / 2, 23 - w * 0.397], [0.76, h, 0.51], pearl)
  }
  p.block([0, 23], [17.9, 14.4])
  p.add('pole', [0, 75, 23], { size: [0.21, 12, 0.21], color: iron })
  p.box([0, 5.1, 8.9], [20, 10.2, 1], ink)
  p.box([0, 5.43, 6], [22, 0.68, 6.8], glass)
  p.sign([0, 7.88, 8.33], 'I  P  A', { width: 13, bg: '#233c4d', fg: '#e7e9dc' })
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) p.box([s * (1 + j * 2.08), 2.52, 8.21], [1.94, 5, 0.24], 0x708e98)
    for (const x of [6, 9]) {
      p.add('pole', [s * x, 2.63, 3.8], { size: [0.37, 5.26, 0.37], color: pearl })
      p.block([s * x, 3.8], [0.59, 0.59])
    }
    for (let j = 0; j < 6; j++) {
      const z = 1 - j * 9
      tree(p, [s * 14, 0, z], 7.7)
      p.box([s * 11, 0.38, z], [2.5, 0.76, 5.38], pearl)
      p.block([s * 11, z], [1.52, 2.89])
      p.add('leaf', [s * 11, 0.95, z], { size: [1.25, 1.06, 2.84], color: 0x528356 })
    }
  }
}
function tank(p: District, x: number, z: number) {
  p.block([x, z], [1.93, 2.16])
  const s = Math.sign(x)
  p.box([x, 3.65, z], [3.3, 7.3, 4], iron)
  p.box([x - s * 1.72, 3.67, z], [0.19, 5.75, 3.65], 0x152d37)
  for (const y of [0.8, 6.45]) p.box([x - s * 1.89, y, z], [0.26, 0.21, 3.47], 0x94eff0)
  for (let j = 0; j < 12; j++) {
    const a = j * 2.4,
      r = hash(z, j)
    p.add('round', [x - s * 1.88, 3.6 + Math.sin(a) * r * 1.87, z + Math.cos(a) * r], {
      size: [0.23, 0.56, 0.42],
      color: j % 2 ? 0x41676a : 0x718577,
    })
  }
  p.box([x - s * 2, 1.33, z + 1.47], [0.16, 0.54, 0.32], 0xffad5e)
  p.box([x - s * 2.03, 4.2, z - 1.42], [0.035, 3.76, 0.09], 0x6399a3)
}
export function archive(p: District) {
  p.indoor = true
  tiles(p, [10, 32], 0x818e94)
  p.limit = (x, z) => Math.abs(x) < 9.2 && Math.abs(z) < 31
  p.box([0, 8.2, 0], [20, 0.32, 64], 0x3f5159)
  for (const s of [-1, 1]) {
    p.box([s * 9.8, 4, 0], [0.5, 8, 64], iron)
    p.box([0, 4, s * 31.7], [20, 8, 0.54], iron)
    for (let j = -5; j <= 5; j++) {
      const z = j * 5.4
      tank(p, s * 5.72, z)
      p.box([s * 1.66, 7.94, z], [0.46, 0.18, 4.36], 0xe8ffff)
    }
    p.beam([s * 3.1, 7.74, -32], [s * 3.1, 7.74, 32], { radius: 0.21, color: 0x966851 })
    p.box([s * 2.78, 0.036, 0], [0.14, 0.033, 63], 0xe2b956)
  }
  p.box([0, 3.23, 31.29], [6, 6.46, 0.29], 0x263542)
  p.sign([0, 5.31, 31.09], 'B54', { width: 5.36, bg: '#18262c', fg: '#a5eacf' })
  for (let j = -4; j <= 4; j++) p.box([0, 0.045, 5 * j], [0.28, 0.032, 1.5], cream)
}
function chandelier(p: District, z: number) {
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 20; i++) {
      const a = (i * tau) / 20,
        r = 2.6 - j * 0.72,
        x = Math.sin(a) * r,
        u = z + Math.cos(a) * r
      p.beam([0, 12, z], [x, 10 - j, u], { radius: 0.049, color: gilt })
      p.add('round', [x, 9.55 - j, u], { size: [0.17, 0.65, 0.17], color: 0xffe6a9 })
    }
}
export function hotel(p: District) {
  p.indoor = true
  tiles(p, [19, 22], 0xe3ceac)
  p.limit = (x, z) => Math.abs(x) < 18 && Math.abs(z) < 21
  p.box([0, 12.4, 0], [38, 0.56, 44], 0x5c4236)
  p.box([0, 0.031, -5], [6, 0.04, 33], claret)
  for (const s of [-1, 1]) {
    p.box([s * 18.62, 6, 0], [0.38, 12, 44], jade)
    p.box([0, 6, s * 21.59], [38, 12, 0.38], 0x433434)
    p.box([s * 2.78, 0.06, -5], [0.09, 0.025, 33], gilt)
    for (let i = -2; i <= 2; i++) {
      const z = i * 8
      p.add('pole', [s * 9, 6, z], { size: [0.69, 12, 0.69], color: 0x475152 })
      p.block([s * 9, z], [1.12, 1.12])
      for (const y of [0.6, 1.14, 10.8, 11.44])
        p.add('pole', [s * 9, y, z], { size: [0.94, 0.27, 0.94], color: gilt })
      p.box([s * 14, 1.14, z], [1.68, 2.28, 5.72], claret)
      p.box([s * 12.95, 0.58, z], [1.48, 1.16, 5.72], 0xa44a49)
      p.block([s * 13.47, z], [1.68, 3.1])
    }
  }
  for (const x of [-5, 5]) {
    p.box([x, 1.03, 12], [4.5, 2.06, 2.22], wood)
    p.block([x, 12], [2.5, 1.36])
    p.box([x, 2.11, 12], [4.83, 0.14, 2.43], gilt)
  }
  p.sign([0, 6.27, 21.28], 'HOIHOI  HOTEL', { width: 15, bg: '#352527', fg: '#f7d999' })
  for (const z of [-1, 10]) chandelier(p, z)
  lobby(p)
  p.add('pole', [0, 9.55, 21.22], {
    size: [1.67, 0.31, 1.67],
    color: cream,
    rotation: [tau / 4, 0, 0],
  })
  p.beam([0, 9.55, 20.98], [0, 10.94, 20.98], { radius: 0.049, color: ink })
  p.beam([0, 9.55, 20.98], [0.54, 8.64, 20.98], { radius: 0.074, color: ink })
}

function lobby(p: District) {
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const z = j * 8 - 16
      p.box([s * 14, 7.27, z], [8, 1.31, 8], wood)
      for (const y of [6.66, 7.94]) p.box([s * 14, y, z], [8.44, 0.14, 8], gilt)
      for (let i = 0; i < 10; i++)
        p.box([s * 9.93, 8.48, z + i * 0.8 - 4], [0.078, 1.11, 0.078], gilt)
      p.box([s * 9.93, 9.08, z], [0.18, 0.15, 8], wood)
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (4 + i * 0.52)
      p.box([x, 1.13, 10.94], [0.27, 1.37, 0.08], gilt)
    }
    p.add('pole', [s * 6, 2.77, 12], { size: [0.044, 1.32, 0.044], color: gilt })
    p.add('cone', [s * 6, 3.58, 12], { size: [0.63, 0.93, 0.63], color: cream })
  }
}
