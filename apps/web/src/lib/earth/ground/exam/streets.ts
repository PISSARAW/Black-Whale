import { blade } from '../street/fixtures'
import { fixtures } from '../neighborhood/fixtures'
import { type SetPiece, wood, cream, red, glass, iron, hash, tiles } from './kit'
const jade = 0x26695f
function building(p: SetPiece, [x, z]: [number, number], level: number) {
  if ((z / 9.5) % 2 !== 0) blade(p, [Math.sign(x) * 10.55, z + 3.65], x > 0 ? jade : red)
  const h = level * 3.4 + 1
  p.block([x, z], [4.6, 4.5])
  p.box([x, h / 2, z], [8.8, h, 8.5], [0xe7ba86, 0xf5dfb9, 0xc88e71, 0xd2ccb4][level % 4]!)
  for (let i = 0; i < level; i++) {
    const y = 2.1 + i * 3.4
    p.box([x, y + 1.57, z], [9.1, 0.19, 8.8], cream)
    for (let j = -1; j <= 1; j++) {
      p.box([x + j * 2.52, y, z - 4.3], [1.35, 2, 0.16], glass)
      p.box([x + j * 2.52, y, z - 4.41], [0.08, 2, 0.08], cream)
      p.box([x + j * 2.52, y - 0.95, z - 4.43], [1.56, 0.18, 0.36], wood)
      const side = x - Math.sign(x) * 4.44
      p.box([side, y, z + j * 2.52], [0.15, 2, 1.37], glass)
      p.box([side, y, z + j * 2.52], [0.21, 2, 0.09], cream)
      p.box([side, y - 0.95, z + j * 2.52], [0.36, 0.18, 1.59], wood)
    }
  }
  p.box([x, h, z], [9.45, 0.46, 9.12], 0x83564a)
  fixtures(p, [x, h + 0.23, z], 0x83564a)
}
function street(p: SetPiece, city: boolean) {
  tiles(p, [46, 46], city ? 0xe4c498 : 0xc2bdb2)
  for (let j = -4; j <= 4; j++)
    for (const side of [-1, 1]) {
      building(p, [side * 15, j * 9.5], 2 + Math.floor(hash(j, side) * (city ? 5 : 2)))
      if (j % 2 === 0) lamp(p, side * 8, j * 9.5)
    }
  if (city)
    for (const x of [-7, 7]) {
      p.add('pole', [x, 12, 23], { size: [3.3, 24, 3.3], color: cream })
      p.add('pole', [x, 23, 23], { size: [3.7, 1.1, 3.7], color: red })
      p.add('cone', [x, 28, 23], { size: [3.65, 9, 3.65], color: jade })
      p.add('pole', [x, 33, 23], { size: [0.16, 4, 0.16], color: wood })
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        p.add('box', [x + 3.26 * Math.sin(a), 20.42, 23 + 3.26 * Math.cos(a)], {
          size: [1, 2.7, 0.16],
          color: glass,
          rotation: [0, a, 0],
        })
      }
    }
}
function lamp(p: SetPiece, x: number, z: number) {
  p.add('pole', [x, 2.25, z], { size: [0.09, 4.5, 0.09], color: iron })
  p.add('pole', [x, 0.32, z], { size: [0.23, 0.64, 0.23], color: iron })
  p.add('round', [x, 4.74, z], { size: [0.41, 0.56, 0.41], color: 0xffedb5 })
  p.add('cone', [x, 5.32, z], { size: [0.52, 0.52, 0.52], color: iron })
  p.block([x, z], [0.34, 0.34])
}
function shop(p: SetPiece, store: boolean) {
  const paint = store ? 0xb07960 : 0xf5cc81,
    awning = store ? jade : red
  for (const i of [-1, 1]) {
    p.box([i * 7.9, 3.1, 11], [0.32, 6.2, 17], paint)
    p.block([i * 7.9, 11], [0.38, 8.74])
    p.box([i * 4.55, 2.15, 2.5], [6.68, 4.3, 0.36], paint)
    p.block([i * 4.55, 2.5], [3.53, 0.39])
    for (const x of [i * 3.4, i * 5.64]) {
      p.box([x, 2.05, 2.25], [2.12, 2.65, 0.18], glass)
      p.box([x, 2.05, 2.1], [0.1, 2.65, 0.1], cream)
      p.box([x, 2.12, 2.1], [2.13, 0.1, 0.1], cream)
    }
    for (let k = 0; k < 9; k++)
      p.add('box', [i * (2.03 + k * 0.62), 3.7, 1.77], {
        size: [0.62, 0.24, 1.78],
        color: k % 2 ? awning : store ? 0x3c8475 : cream,
        rotation: [-0.33, 0, 0],
      })
    p.box([i * 1.22, 2.18, 2.25], [0.18, 4.36, 0.56], wood)
  }
  p.box([0, 5.45, 2.54], [16.1, 2.3, 0.46], paint)
  p.box([0, 6.56, 11], [16.6, 0.38, 18.1], wood)
  p.box([0, 3.2, 19.5], [16, 6.4, 0.31], paint)
  p.block([0, 19.5], [8.1, 0.4])
  p.sign([0, 5.37, 2.26], store ? 'DICK SAKURA' : 'STEAK', {
    width: 9.7,
    bg: store ? '#255653' : '#88291f',
    fg: '#ffedc5',
  })
  fittings(p, store)
}
function fittings(p: SetPiece, store: boolean) {
  for (const side of [-1, 1]) {
    for (const z of [4, 9, 14, 18]) p.box([side * 7.65, 3.04, z], [0.3, 6.08, 0.24], wood)
    for (const h of [0.3, 1.52, 5.94]) p.box([side * 7.64, h, 11], [0.31, 0.14, 16.9], wood)
    p.box([side * 5, 2.95, 19.28], [3.18, 2.31, 0.14], wood)
    p.box([side * 5, 2.95, 19.15], [2.94, 2.08, 0.14], store ? jade : 0xe6b97d)
    if (!store)
      for (const y of [2.41, 2.91, 3.41]) p.box([side * 5, y, 19], [2.27, 0.09, 0.13], wood)
  }
  for (let j = 0; j < 4; j++) {
    p.box([0, 6.12, 5 + j * 4], [15.85, 0.45, 0.28], wood)
    for (const i of [-1, 1])
      p.add('round', [i * 3.5, 5.46, 5 + j * 4], { size: [0.44, 0.63, 0.44], color: 0xffdb82 })
  }
  serviceDoor(p, store)
}
function serviceDoor(p: SetPiece, store: boolean) {
  p.box([0, 1.74, 19.21], [3.51, 3.5, 0.24], iron)
  for (const s of [-1, 1])
    p.box([s * 0.82, 1.71, 19.04], [1.57, 3.24, 0.15], store ? wood : 0x9ca5a1)
  p.sign([0, 4.08, 19.12], store ? 'STAFF' : 'B100', { width: 3.76, bg: '#392c27', fg: '#ffe0a2' })
}
function restaurant(p: SetPiece) {
  for (const i of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const x = i * 4.7,
        z = 6 + j * 4
      p.add('pole', [x, 0.94, z], { size: [1.41, 0.18, 1.41], color: wood })
      p.add('pole', [x, 0.47, z], { size: [0.22, 0.94, 0.22], color: iron })
      p.block([x, z], [2.16, 1.78])
      for (const side of [-1, 1]) {
        p.add('pole', [x + side * 0.82, 1.06, z], { size: [0.37, 0.05, 0.37], color: cream })
        p.add('round', [x + side * 0.82, 1.14, z], { size: [0.25, 0.1, 0.22], color: 0x853825 })
        p.box([x + side * 1.8, 0.4, z], [0.68, 0.8, 0.82], red)
        p.box([x + side * 2.1, 1, z], [0.16, 1.06, 0.81], wood)
      }
      p.add('pole', [x, 1.32, z], { size: [0.12, 0.62, 0.12], color: jade })
    }
}
export function zaban(p: SetPiece, id: number) {
  street(p, true)
  shop(p, false)
  restaurant(p)
  p.indoor = id === 24
  for (const side of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const z = -3 - j * 5
      p.add('box', [side * 9.1, 3.35, z], {
        size: [3.4, 0.2, 4.35],
        color: j % 2 ? red : jade,
        rotation: [0, 0, side * 0.26],
      })
      p.box([side * 9.6, 0.54, z], [1.62, 1.08, 4.22], wood)
      p.block([side * 9.6, z], [1, 2.24])
      for (let k = 0; k < 12; k++)
        p.add('round', [side * (9.1 + (k % 3) * 0.42), 1.26, z - 1.42 + Math.floor(k / 3) * 0.84], {
          size: [0.24, 0.22, 0.28],
          color: k % 2 ? 0xf69735 : 0x85a843,
        })
    }
}
function train(p: SetPiece) {
  for (let j = 0; j < 4; j++) {
    const z = -33 + j * 10
    p.box([-8, 1.91, z], [3.9, 3.82, 9.83], 0x47756a)
    p.box([-8, 3.93, z], [4.05, 0.31, 9.9], iron)
    p.box([-6.04, 1.4, z], [0.12, 0.31, 9.83], cream)
    for (let k = 0; k < 5; k++)
      p.box([-6.02, 2.59, z - 3.72 + k * 1.85], [0.12, 1.45, 1.54], 0x253b48)
  }
  p.block([-8, -18], [2.3, 20.2])
  for (let j = 0; j < 7; j++) {
    p.add('pole', [-2, 3, -4 - j * 5], { size: [0.13, 6, 0.13], color: iron })
    p.block([-2, -4 - j * 5], [0.32, 0.32])
  }
  p.box([-6, 6, -18], [9, 0.3, 36], 0x586165)
  for (const x of [-7.3, -4]) p.box([x, 5.63, -10], [0.075, 0.75, 0.075], iron)
  p.box([-5.65, 4.75, -10], [5.46, 1.26, 0.12], iron)
  p.sign([-5.65, 4.75, -10.11], 'BEESKAFMARRO', { width: 5.38, bg: '#244652', fg: '#ffefd5' })
}
export function station(p: SetPiece, id: number) {
  street(p, false)
  shop(p, true)
  train(p)
  p.indoor = id === 33
  for (const i of [-1, 1])
    for (const x of [2.67, 6.42]) {
      p.block([i * x, 11.38], [0.89, 4.64])
      for (let j = 0; j < 4; j++) {
        const y = 0.32 + j * 0.72
        p.box([i * x, y, 11.38], [1.44, 0.12, 8.84], wood)
        for (let k = 0; k < 13; k++)
          p.box(
            [i * x, y + 0.31, 7.44 + k * 0.65],
            [1.24, 0.5, 0.55],
            [red, cream, 0xe9a448, jade][(k + j) % 4]!,
          )
      }
    }
}
