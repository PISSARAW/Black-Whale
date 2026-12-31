import { fixtures } from '../neighborhood/fixtures'
import { type District, ink, claret, gilt } from '../york/city'
import { cream, tiles, wood, tree, iron, glass, tau, hash } from '../exam/kit'
const paper = 0xefe9dc,
  aqua = 0x80b9bb
function insignia(p: District, y: number, z: number) {
  p.box([0, y, z], [16, 8, 0.35], paper)
  for (const s of [-1, 1])
    for (const k of [-1, 1])
      p.add('box', [s * 3.22, y, z - 0.24], {
        size: [0.69, 9.3, 0.22],
        color: ink,
        rotation: [0, 0, k * 0.8],
      })
  p.add('box', [0, y, z - 0.42], {
    size: [4.07, 4.07, 0.26],
    color: 0xc32d32,
    rotation: [0, 0, tau / 8],
  })
}
function headquarters(p: District) {
  p.high([0, 24, 32], [25, 48, 21], 0x383e51)
  p.block([0, 32], [12.85, 10.94])
  p.box([0, 23, 21.21], [24, 46, 0.76], ink)
  for (const s of [-1, 1]) {
    p.box([s * 10.83, 24, 21], [1.84, 49, 2.4], paper)
    p.box([s * 12.32, 22, 32], [0.56, 44, 21.7], 0xa7aeb9)
  }
  for (let i = 0; i < 16; i++) {
    const y = 2 + i * 1.35,
      w = 8 + Math.sin(i * 0.27) * 6
    p.box([0, y, 20.63], [w, 1.12, 1.86], glass)
    p.box([0, y + 0.61, 20.49], [w + 0.39, 0.21, 2.33], paper)
  }
  p.box([0, 28, 20.4], [18.26, 10, 0.5], 0x141820)
  insignia(p, 28, 20)
  p.box([0, 5.64, 17.9], [16, 0.73, 6], ink)
  for (const s of [-1, 1]) {
    p.add('pole', [s * 6, 2.79, 15.72], { size: [0.32, 5.58, 0.32], color: paper })
    p.block([s * 6, 15.72], [0.59, 0.59])
  }
  for (let i = -2; i <= 2; i++) p.box([i * 1.9, 2.52, 19.48], [1.81, 5.06, 0.2], 0x263e50)
}
function national(p: District) {
  const x = -44
  for (let j = 0; j < 4; j++) {
    const w = 34 - j * 6,
      h = 3.1 + j * 6,
      z = 30 + j * 2
    p.box([x, h, z], [w, 6, 20], 0xb0c3c4)
    p.box([x, h + 3, z], [w + 1, 0.48, 21], paper)
    for (let i = -w / 2 + 1; i < w / 2; i += 1.66)
      p.box([x + i, h, z - 10.08], [1.22, 3.98, 0.19], glass)
  }
  p.block([x, 30], [17.4, 10.34])
  p.box([x, 4.12, 17], [17, 0.56, 7], paper)
  p.box([x, 6.53, 18.55], [4.92, 4.92, 0.36], paper)
  for (const a of [0, tau / 4])
    p.add('box', [x, 6.53, 18.26], {
      size: [1.2, 3.91, 0.16],
      color: 0xb43549,
      rotation: [0, 0, a],
    })
}
export function city(p: District) {
  tiles(p, [68, 57], 0xb6b8b7)
  p.limit = (x, z) => x > -64 && x < 43 && Math.abs(z) < 52
  headquarters(p)
  national(p)
  p.box([0, 0.021, -11], [148, 0.028, 13], 0x484f58)
  for (let j = -13; j < 14; j++) p.box([j * 5, 0.046, -11], [2.67, 0.022, 0.12], cream)
  for (const x of [-44, 0])
    for (let i = -5; i <= 5; i++) p.box([x, 0.049, -11 + i * 1.12], [5, 0.025, 0.53], paper)
  for (const x of [-58, -34, -23, -12, 12, 23, 34]) {
    for (const z of [-20, 4]) tree(p, [x, 0, z], 7.5)
    const h = 21 + hash(x, 4) * 38
    p.high([x, h / 2, -44], [10, h, 14], 0x8c939a)
    fixtures(p, [x, h, -44], ink)
    p.block([x, -44], [5.32, 7.36])
  }
  for (const x of [-22, 22, 35]) {
    const h = 34 + hash(x, 6) * 22
    p.high([x, h / 2, 30], [11, h, 24], 0x9cadbd)
    p.block([x, 30], [5.84, 12.32])
  }
}
function seatBank(p: District, side: number) {
  for (let j = 0; j < 14; j++) {
    const z = 8 - j * 1.65,
      y = j * 0.19
    p.box([side * 8.15, y - 0.1, z], [12.6, 0.25, 1.65], 0x443335)
    for (let i = 0; i < 11; i++) {
      const x = side * (2.63 + i * 1.1),
        c = (i + j) % 3 ? claret : 0x73223a
      p.box([x, y + 0.52, z], [0.92, 0.21, 0.9], c)
      p.add('box', [x, y + 1, z - 0.43], {
        size: [0.95, 1.14, 0.18],
        color: c,
        rotation: [-0.09, 0, 0],
      })
      p.box([x, y + 0.24, z], [0.18, 0.54, 0.56], iron)
      p.box([x + side * 0.49, y + 0.76, z], [0.11, 0.14, 1], wood)
    }
  }
  p.block([side * 8.15, -2.72], [6.59, 11.67])
}
export function election(p: District) {
  p.indoor = true
  p.base(0x302730)
  p.limit = (x, z) => Math.abs(x) < 18.6 && Math.abs(z) < 21
  p.floor = (_, z) => Math.max(0, Math.min(14, Math.floor((8.825 - z) / 1.65))) * 0.19
  p.box([0, 17, 0], [39, 0.4, 44], 0x473b3c)
  for (let j = 0; j < 14; j++) p.box([0, j * 0.19 - 0.06, 8 - j * 1.65], [38, 0.15, 1.65], 0x952e39)
  p.box([0, 1.33, -18.775], [38, 2.66, 9], claret)
  for (const s of [-1, 1]) {
    seatBank(p, s)
    p.box([s * 19, 8, 0], [0.44, 18, 44], 0x63433e)
    p.box([0, 8, s * 21.6], [38, 18, 0.4], 0x372d38)
    for (let j = -3; j <= 3; j++) {
      p.add('pole', [s * 18.6, 8.5, j * 6], { size: [0.51, 17, 0.51], color: gilt })
      p.box([s * 16.3, 8.56, j * 5], [5, 0.83, 5], wood)
      p.box([s * 14, 9.4, j * 5], [0.23, 1.2, 5], gilt)
    }
    for (let j = 0; j < 11; j++)
      p.add('pole', [s * (9 + j * 0.86), 8.43, 19], {
        size: [0.59, 16.75, 0.72],
        color: j % 2 ? claret : 0x64172e,
      })
  }
  p.box([0, 0.74, 16.6], [37, 1.48, 10], wood)
  p.block([0, 16.6], [18.9, 5.26])
  insignia(p, 9.1, 19.1)
  p.box([0, 2.12, 13.4], [13, 1.28, 1.25], paper)
  for (const x of [-5, -2.5, 0, 2.5, 5]) {
    p.box([x, 2.52, 14.7], [1.44, 1.93, 0.36], ink)
    p.beam([x, 2.75, 13.4], [x, 3.39, 13.9], { radius: 0.042, color: iron })
  }
  for (let j = 0; j < 4; j++) p.box([0, 16.64, 10 - j * 7], [24, 0.23, 0.55], 0xffedbb)
}
function bed(p: District) {
  p.block([0, 2], [1.02, 1.85])
  p.box([0, 0.66, 2], [1.56, 0.26, 3.2], iron)
  p.box([0, 0.91, 2], [1.55, 0.29, 3.17], paper)
  p.box([0, 1.1, 1.7], [1.57, 0.14, 2.39], 0xc6dde2)
  p.add('round', [0, 1.18, 3.14], { size: [0.69, 0.2, 0.39], color: 0xffffff })
  for (const s of [-1, 1]) {
    for (const z of [0.39, 3.6]) {
      p.add('pole', [s * 0.74, 0.82, z], { size: [0.047, 1.48, 0.047], color: 0xe9f3f5 })
      p.add('round', [s * 0.74, 0.11, z], { size: [0.1, 0.12, 0.1], color: iron })
    }
    p.beam([-0.74, 1.54, 2 + s * 1.61], [0.74, 1.54, 2 + s * 1.61], { radius: 0.045, color: paper })
  }
}
export function hospital(p: District) {
  p.indoor = true
  tiles(p, [7, 9], 0xc6dbd7)
  p.limit = (x, z) => Math.abs(x) < 6.5 && Math.abs(z) < 8.6
  p.box([0, 5.5, 0], [14, 0.2, 18], paper)
  for (const s of [-1, 1]) {
    p.box([s * 7, 2.75, 0], [0.4, 5.5, 18], aqua)
    p.box([0, 2.75, s * 9], [14, 5.55, 0.4], paper)
    for (let j = 0; j < 24; j++)
      p.box(
        [s * (3.74 + 0.11 * Math.sin(j * 2)), 2.76, 6 - j * 0.29],
        [0.19, 4.87, 0.31],
        j % 2 ? 0xa9d1c9 : 0xc2e1d7,
      )
    p.block([s * 3.74, 2.67], [0.35, 3.78])
    p.box([s * 2.7, 5.31, 0], [1, 0.09, 7], 0xfafffe)
  }
  for (let i = -3; i <= 3; i++) p.box([i * 1.58, 3.06, 8.73], [1.48, 3.62, 0.21], 0xaaceda)
  bed(p)
  p.box([-2, 1, 2.78], [1.36, 2, 1.07], paper)
  p.block([-2, 2.78], [0.91, 0.92])
  p.box([-2, 2.59, 2.78], [1.42, 1.17, 0.37], iron)
  p.box([-2, 2.59, 2.56], [1.22, 0.96, 0.08], 0x102e33)
  for (let i = 0; i < 24; i++) {
    const y = (k: number) => 2.57 + [0, 0, 0.08, -0.13, 0.31, 0][k % 6]!
    p.beam([-2.55 + i * 0.046, y(i), 2.49], [-2.55 + (i + 1) * 0.046, y(i + 1), 2.49], {
      radius: 0.013,
      color: 0x68ff91,
    })
  }
  p.add('pole', [1.7, 1.48, 2.54], { size: [0.035, 2.96, 0.035], color: iron })
  p.add('pole', [1.7, 0.1, 2.54], { size: [0.44, 0.14, 0.44], color: iron })
  p.block([1.7, 2.54], [0.52, 0.52])
  p.box([1.7, 2.92, 2.54], [0.83, 0.052, 0.09], iron)
  p.box([1.44, 2.58, 2.54], [0.33, 0.55, 0.13], aqua)
}
