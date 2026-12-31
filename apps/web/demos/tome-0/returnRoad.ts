import * as T from 'three'
import {
  SetBuilder as B,
  wood,
  ink,
  linen,
  pine,
  brass as _brass,
  red,
} from '../../src/lib/scenery/kurta/scenery'
import { elder, gang, loaded, traveller, women, part, pos, reach } from './returnCast'
import { car, beast } from './district'
import { actor } from './cast'
import { castGroup } from './crowd'
import { terrain } from '../../src/lib/scenery/kurta/terrain'
import { grassTuft } from '../../src/lib/scenery/meteor-city/searchForest'
type O = T.Object3D
export function street(p: O) {
  const b = new B()
  b.block(0xcbb18a, [0, -0.17, 0], { size: [150, 0.32, 160] })
  b.block(0x989357, [35, -0.1, 0], { size: [58, 0.21, 133] })
  for (let j = 0; j < 20; j++) {
    const z = 42 - j * 5.2,
      x = -5.4 - b.rand() * 0.43,
      h = 4.8 + b.rand() * 3.24,
      c = [0xe4c89e, 0xd4b485, 0xcfa88c, 0xdec4a6][j % 4]
    b.block(c, [x - 4, h / 2, z], { size: [8, h, 5.14] })
    for (const y of [0.22, 3.38, h])
      b.block(y === h ? linen : 0xaa876b, [x - 4, y, z], { size: [8.13, 0.098, 5.19] })
    b.block(0x9d816c, [x + 0.05, 1.63, z], { size: [0.16, 3.12, 1.81] })
    b.block(ink, [x + 0.15, 1.58, z], { size: [0.09, 2.95, 1.62] })
    for (let k = 0; k < 10; k++)
      b.block(k % 3 ? 0x805038 : 0x89593d, [x + 0.21, 1.66, z + (k - 4.5) * 0.148], {
        size: [0.09, 2.59, 0.143],
      })
    for (const y of [0.44, 1.31, 2.89])
      b.block(0xb4875b, [x + 0.29, y, z], { size: [0.095, 0.123, 1.56] })
    b.block(ink, [x + 0.3, 2.28, z], { size: [0.07, 0.63, 0.46] })
    b.block(0x6f8587, [x + 0.344, 2.28, z], { size: [0.03, 0.52, 0.35] })
    for (let k = 0; k < 4; k++)
      b.block(0xad9476, [x + 0.33 + k * 0.24, 0.164 - k * 0.041, z], {
        size: [0.38, 0.34 - k * 0.082, 1.78],
      })
    for (const u of [-1.66, 1.66]) {
      b.block(ink, [x + 0.04, 1.89, z + u], { size: [0.07, 0.72, 0.47] })
      for (let k = 0; k < 2; k++)
        b.block(wood, [x + 0.085, 1.89, z + u + (k - 0.5) * 0.18], { size: [0.06, 0.74, 0.03] })
    }
    b.block(ink, [x + 0.04, 4.23, z], { size: [0.09, 0.97, 1.28] })
    for (let k = 0; k < 7; k++)
      b.block(j % 2 ? pine : wood, [x + 0.11, 3.84 + k * 0.128, z], {
        size: [0.08, 0.106, 1.17],
        rotation: [0, 0, -0.26],
      })
    b.post(0x7d7462, [x + 0.086, h / 2, z + 2.42], { radius: 0.054, height: h })
    if (j % 3 === 0) {
      for (const s of [-1, 1])
        b.beam(
          wood,
          [
            [x + 1, 0, z - 1.6 + s * 0.29],
            [x + 0.09, h + 0.38, z - 1.6 + s * 0.29],
          ],
          0.042,
        )
      for (let k = 0; k < 20; k++)
        b.block(wood, [x + 1 - 0.045 * k, (k * h) / 19, z - 1.6], { size: [0.083, 0.061, 0.63] })
    }
    if (j % 2 === 0)
      for (let k = 0; k < 3; k++)
        b.block([linen, red, pine][k], [x + 0.1, h - 0.38, z + k * 0.84 - 1], {
          size: [0.08, 0.94 + 0.15 * k, 0.79],
        })
    for (let k = 0; k < 30; k++)
      b.stone(0xb4977a, [x + 0.009, 0.05 + b.rand() * 0.52, z + 2 * b.rand() - 1], {
        size: [0.034, 0.05, 0.06],
      })
  }
  for (let i = 0; i < 1600; i++) {
    const z = b.rand() * 70 - 35,
      x = b.rand() * 11 - 5
    b.stone(i % 2 ? 0xbba27c : 0xd9bd90, [x, 0.001, z], {
      size: [0.025 + b.rand() * 0.146, 0.017, 0.068],
    })
  }
  for (let i = 0; i < 670; i++) {
    const z = b.rand() * 66 - 33,
      x = 7.6 + Math.sin(z * 0.45) + b.rand() * 12
    b.stone(i % 3 ? 0x989357 : 0xa69a63, [x, 0.01, z], { size: [0.56, 0.11, 0.73] })
    if (i % 2 === 0) grassTuft(b, [x, 0.04, z], i)
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 17; i++) {
      const x = i * 6 - 26
      const ridge = new T.ConeGeometry(17, 9 + 10 * b.rand(), 19, 6)
      const v = ridge.attributes.position
      for (let k = 0; k < v.count; k++) {
        const y = v.getY(k),
          u = v.getX(k),
          w = v.getZ(k)
        v.setXYZ(
          k,
          u + 0.21 * y * Math.sin(i),
          y + 0.92 * Math.sin(w * 1.9 + u * 0.36),
          w + 0.18 * y,
        )
      }
      ridge.computeVertexNormals()
      b.add(ridge.toNonIndexed(), {
        colour: i % 2 ? 0x887f73 : 0x7d8171,
        at: [x, 3, s * (50 + 8 * b.rand())],
      })
      b.stone(0xa1977b, [x, -1, s * 37], { size: [6, 2 + b.rand() * 3, 7], detail: 1 })
      for (let k = 0; k < 9; k++)
        b.stone(k % 2 ? 0x596944 : 0x778452, [x + b.rand() * 7, 0.54, s * (29 + b.rand() * 5)], {
          size: [1.2, 0.65 + b.rand() * 1.41, 1.43],
          detail: 1,
        })
    }
  for (let i = 0; i < 24; i++)
    b.stone(0x737d68, [41, -2, i * 5 - 60], { size: [11, 8 + 14 * b.rand(), 11], detail: 1 })
  b.mount(p, 'Faubourg de Nancha · terre battue, champs et terrasses')
  car(p, -3.39, 5.86, Math.PI, 0x536b70, true)
  car(p, -3.38, -17, 0.02, red)
  beast(p, 8.3, -4, -1.2, false, 2)
  beast(p, 11.3, -9, 0.77, false, 1)
}
export function parcels(p: O) {
  street(p)
  loaded(p, 0, 1.36, Math.PI)
  loaded(p, 1.52, 3.54, Math.PI - 0.12)
  const k = traveller(p, 0, -0.18, -1.62, 2.7),
    f = traveller(p, 1, 1.39, -0.27, 2.48)
  part(k, 'manga-head:lukso-child').rotation.y = -0.63
  for (const o of [k, f]) {
    part(o, 'hip-left').rotation.x = -0.19
    part(o, 'hip-right').rotation.x = 0.19
    part(o, 'shoulder-right').rotation.x = -0.28
  }
}
export function lane(p: O) {
  street(p)
  for (let i = 0; i < 3; i++)
    loaded(p, (i - 1) * 1.95, 2 + (i % 2) * 1.72, Math.PI + (i - 1) * 0.26)
  traveller(p, 0, -1, 0.12, 3.02)
  traveller(p, 1, 1.04, -0.43, 3.34)
}
export function blockade(p: O) {
  street(p)
  gang(p, 1.53, 0)
}
export function distant(p: O) {
  blockade(p)
  traveller(p, 0, 0.71, 2.11, Math.PI)
  traveller(p, 1, -0.77, 2.43, Math.PI)
  castGroup(p, 1, [
    [2, -1, -9, 0.12],
    [3, 0.22, -10, 0.13],
    [4, 1.7, -10, -0.3],
    [6, 2.42, -9, -0.3],
  ])
}
export function witnessesRoad(p: O) {
  street(p)
  const pair = new T.Group()
  pair.rotation.y = Math.PI
  pair.position.z = 2.9
  p.add(pair)
  women(pair, 0, 0)
  traveller(p, 0, 1.22, -0.44, -0.68)
  traveller(p, 1, -1.23, -0.33, 0.64)
  for (const s of [-1, 1]) loaded(p, s * 2.48, -2.33, -s * 0.55)
  for (let i = 0; i < 10; i++)
    castGroup(p, 1, [
      [i + 2, (i - 4.5) * 0.93, 4.8 - (i - 4.5) ** 2 * 0.074, Math.PI + (i - 4.5) * 0.16],
    ])
  castGroup(p, 2, [
    [7, -1.37, -3.56, 0.39],
    [5, 0.32, -3.49, -0.1],
    [8, 1.46, -3.64, -0.32],
  ])
  for (let i = 0; i < 6; i++) castGroup(p, 2, [[i, (i - 2.5) * 1.2, 6 + (i % 2), Math.PI]])
}
export function appeal(p: O, anger = false) {
  street(p)
  women(p, 0, 0, anger)
  castGroup(p, 1, [
    [3, -2.61, -2.3, 0.22],
    [4, 2.5, -1.6, -0.46],
    [7, -1.45, -3, 0.33],
    [9, 1.85, -3.5, 0.1],
  ])
}
export function permission(p: O) {
  terrain(p, false)
  elder(p, 0, 0, 0.24)
}
export function memory(p: O) {
  terrain(p, false)
  const b = new B()
  for (const s of [-1, 1]) {
    for (let k = 0; k < 8; k++) {
      const x = s * (2.68 + 0.54 * Math.sin(k * 7.7)),
        z = -1.2 * k
      b.post(0x615043, [x, 5, z], { radius: 0.43, height: 10, top: 0.12 })
      for (let j = 0; j < 3; j++) {
        let prev: [number, number, number] = [x, 0.2 + j * 1.4, z + 0.4]
        for (let l = 0; l <= 32; l++) {
          const theta = l * 0.29,
            r = 0.27 * (1 - l / 35),
            u = r * Math.sin(theta)
          const next: [number, number, number] = [
            x + u,
            0.66 + j * 1.4 + r * Math.cos(theta),
            z + Math.sqrt((0.42 - 0.046 * j) ** 2 - u * u),
          ]
          b.beam(0x927453, [prev, next], 0.018)
          prev = next
        }
      }
    }
  }
  for (let j = 0; j < 155; j++) {
    const s = j % 2 ? 1 : -1,
      x = s * (1.71 + b.rand() * 3.8),
      z = b.rand() * 11 - 8,
      h = 0.1 + b.rand() * 0.35
    b.post(0x8e7448, [x, h / 2, z], { radius: 0.034, height: h })
    if (j % 4 < 2) {
      b.post(0xcb9153, [x, h, z], { radius: 0.139, height: 0.063, top: 0.12 })
      for (let k = 0; k < 3; k++)
        b.post(k % 2 ? 0xcea26b : 0x865538, [x, h + 0.035 + k * 0.002, z], {
          radius: 0.104 - 0.029 * k,
          height: 0.004,
        })
    } else {
      let a: [number, number, number] = [x, 0, z]
      for (let k = 0; k < 19; k++) {
        const rad = h * 0.43 * (1 - k / 21),
          angle = k * 0.42
        const next: [number, number, number] = [
          x + rad * Math.sin(angle),
          h + rad * Math.cos(angle),
          z,
        ]
        b.beam(0x6c833e, [a, next], 0.018)
        a = next
      }
    }
  }
  b.mount(p, 'Sous-bois · spirales et champignons')
  const child = actor(p, 1, 0.68, 0.46, -0.65),
    father = actor(p, 4, 1.19, 0.08, -0.41),
    mother = actor(p, 5, -1.82, -1.42, 0.19)
  reach(father, 'left', pos(part(child, 'shoulder-right')), [0, -1, 1])
  reach(
    mother,
    'left',
    pos(part(mother, 'manga-head:tome0-mere')).add(new T.Vector3(-0.06, 0.144, 0.158)),
    [-1, 0.1, 0],
  )
  part(mother, 'shoulder-right').rotation.z = 0.94
  part(mother, 'elbow-right').rotation.z = -1.68
  castGroup(p, 0, [
    [3, -0.08, -2.05, -0.36],
    [1, 2.07, -1.04, -0.4],
  ])
  elder(p, -1.41, -5.3)
}
