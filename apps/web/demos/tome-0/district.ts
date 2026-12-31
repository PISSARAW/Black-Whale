import * as T from 'three'
import {
  SetBuilder as B,
  ink,
  linen,
  brass,
  wood,
  pine,
  red,
  palette,
  windowFrame,
} from '../../src/lib/scenery/kurta/scenery'
import { actor } from './cast'
import { castGroup } from './crowd'
import { mount } from './mounts'
import { grassTuft } from '../../src/lib/scenery/meteor-city/searchForest'
type Parent = T.Object3D
function outskirts(p: Parent, meadow = false) {
  const b = new B()
  b.block(meadow ? 0x9a9959 : 0xcfb48c, [0, -0.16, 0], { size: [145, 0.32, 145] })
  for (let i = 0; i < 36; i++) {
    const a = i * 0.175,
      x = 55 * Math.cos(a),
      z = 55 * Math.sin(a)
    b.stone(i % 2 ? 0x687d70 : 0x869281, [x, 0, z], {
      size: [16, 9 + b.rand() * 15, 14],
      detail: 1,
    })
    for (let j = 0; j < 7; j++)
      b.stone(j % 2 ? 0x47624b : 0x657944, [x * 0.77 + b.rand() * 8, 2, z * 0.77 + b.rand() * 7], {
        size: [4, 3 + b.rand() * 4, 4],
        detail: 1,
      })
  }
  for (let i = 0; i < 700; i++)
    b.stone(meadow ? 0x86864e : 0xbda17a, [b.rand() * 50 - 25, 0, b.rand() * 40 - 20], {
      size: [0.06 + b.rand() * 0.23, 0.013, 0.1],
    })
  b.mount(p, 'Bassin de Nancha · contreforts')
}
export function block(
  ...[p, x, z, yaw, i]: [p: Parent, x: number, z: number, yaw: number, i: number]
) {
  const b = new B(),
    w = 9 + (i % 3),
    h = 6 + (i % 4) * 2.15,
    c = [0xc9a57c, 0xd5c59f, 0xb49675, 0xaaa799][i % 4]
  b.block(c, [0, h / 2, -4], { size: [w, h, 8] })
  for (let y = 0.22; y < h - 0.5; y += 3)
    b.block(0x968471, [0, y, -4], { size: [w + 0.1, 0.11, 8.14] })
  for (const s of [-1, 1]) {
    b.block(linen, [s * (w / 2 - 0.15), h / 2, 0], { size: [0.26, h, 0.22] })
    for (let k = 0; k < 4; k++)
      b.block(ink, [(s * w) / 2, h - 1.6, -1 - k * 1.9], { size: [0.05, 0.79, 1.04] })
  }
  for (let y = h - 1.56; y > 2.9; y -= 3)
    for (let k = -2; k <= 2; k++) windowFrame(b, [k * 1.72, y, 0], { width: 1.06, height: 1.15 })
  for (let k = -1; k <= 1; k++) {
    b.block(ink, [k * 2.8, 1.23, 0.04], { size: [2.38, 2.46, 0.13] })
    if (k)
      for (let j = 0; j < 11; j++)
        b.block(0x837969, [k * 2.8, 0.14 + j * 0.21, 0.13], { size: [2.33, 0.19, 0.09] })
  }
  b.block(palette[i % 6], [0, 2.72, 0.47], { size: [w - 0.5, 0.14, 1.3], rotation: [0.22, 0, 0] })
  b.block(linen, [0, h, -4], { size: [w + 0.25, 0.32, 8.29] })
  b.block(c, [1, h + 0.57, -5], { size: [4, 1.1, 3] })
  if (i % 2) sign(b, 0, h + 0.84, 0, 4)
  b.mount(p, 'Immeuble à toit plat', { at: [x, 0, z], yaw: yaw })
}
function sign(...[b, x, y, z, w]: [b: B, x: number, y: number, z: number, w: number]) {
  b.block(pine, [x, y, z], { size: [w, 1.4, 0.22] })
  b.block(linen, [x, y, z + 0.12], { size: [w - 0.18, 1.22, 0.04] })
  for (let j = -3; j <= 3; j++) {
    const u = x + (j * w) / 8
    b.block(j === -3 ? red : ink, [u, y, z + 0.16], {
      size: [0.13, 0.73, 0.045],
      rotation: [0, 0, j % 2 ? 0.6 : -0.32],
    })
    b.block(ink, [u + 0.09, y + 0.09 * (j % 3), z + 0.16], { size: [w * 0.058, 0.105, 0.05] })
  }
}
export function car(
  ...[p, x, z, a, c, truck = false]: [
    p: Parent,
    x: number,
    z: number,
    a: number,
    c: number,
    truck?: boolean,
  ]
) {
  const b = new B()
  b.block(c, [0, 0.63, 0], { size: [1.84, 0.69, 4.14] })
  b.block(ink, [0, 1.23, truck ? 1 : -0.21], { size: [1.65, 0.84, truck ? 1.12 : 2.33] })
  b.block(c, [0, 1.69, truck ? 1 : -0.21], { size: [1.79, 0.15, truck ? 1.28 : 2.49] })
  if (truck) {
    b.block(0xad936a, [0, 1.54, -0.92], { size: [1.9, 1.64, 2.59] })
    for (let j = 0; j < 6; j++)
      b.block(wood, [0, 1.05 + j * 0.22, -0.92], { size: [1.94, 0.04, 2.6] })
  }
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      b.post(0x292a2b, [s * 0.86, 0.38, k * 1.31], {
        radius: 0.38,
        height: 0.28,
        top: 0.38,
        rotation: [0, 0, Math.PI / 2],
      })
      b.post(0x9b998e, [s * 1.01, 0.38, k * 1.31], {
        radius: 0.19,
        height: 0.035,
        top: 0.19,
        rotation: [0, 0, Math.PI / 2],
      })
      b.block(c, [s * 0.82, 1.28, truck ? 1 + k * 0.52 : -0.21 + k * 1.13], {
        size: [0.1, 0.76, 0.1],
      })
    }
    b.block(linen, [s * 0.64, 0.77, 2.09], { size: [0.38, 0.21, 0.08] })
  }
  b.block(ink, [0, 0.67, 2.09], { size: [0.77, 0.31, 0.06] })
  b.block(0xbab9a8, [0, 0.41, 2.12], { size: [1.87, 0.14, 0.12] })
  b.mount(p, 'Véhicule', { at: [x, 0, z], yaw: a })
}
export function tent(...[p, x, z, a, i]: [p: Parent, x: number, z: number, a: number, i: number]) {
  const b = new B(),
    c = [0xe9c690, 0xd6ac81, 0xd8d1ad, 0xb37957, 0x92a497][i % 5]
  // Canvas strips sag between the ridge and the guy ropes.
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const y = (j: number) => 3.83 - (1.64 * j) / 6 - 0.37 * Math.sin((j * Math.PI) / 6)
      const dy = y(k + 1) - y(k)
      b.block(c, [s * (k + 0.5) * 0.4, (y(k) + y(k + 1)) / 2, 0], {
        size: [Math.hypot(0.4, dy) + 0.01, 0.055, 4.5],
        rotation: [0, 0, s * Math.atan2(dy, 0.4)],
      })
    }
    for (const t of [-1, 1]) {
      b.post(wood, [s * 2.31, 1.12, t * 2.17], { radius: 0.055, height: 2.24 })
      b.beam(
        wood,
        [
          [s * 2.37, 2.2, t * 2.23],
          [s * 2.84, 0.02, t * 2.61],
        ],
        0.018,
      )
      b.beam(
        wood,
        [
          [0, 3.84, t * 2.23],
          [s * 2.38, 2.17, t * 2.23],
        ],
        0.032,
      )
    }
    b.block(c, [s * 2.28, 1.17, -0.55], { size: [0.055, 2.1, 3.24] })
    b.block(c, [s * 1.92, 1.12, 2.18], { size: [0.86, 2.18, 0.045], rotation: [0, 0, s * 0.21] })
  }
  for (const s of [-1, 1])
    b.beam(
      wood,
      [
        [0, 2.96, 2.13],
        [s * 2.35, 2.22, 2.13],
      ],
      0.036,
    )
  for (let k = 0; k < 8; k++) {
    const u = (k - 3.5) * 0.51
    b.block(k % 3 ? c : linen, [u, 2.28 + 0.32 * Math.cos(u), 2.13], {
      size: [0.5, 0.5 + 0.18 * Math.cos(u), 0.05],
      rotation: [0, 0, 0.05 * Math.sin(u)],
    })
  }
  b.block(c, [0, 1.1, -2.16], { size: [4.6, 2.2, 0.06] })
  b.block(wood, [0, 0.41, 1.42], { size: [3.37, 0.82, 0.84] })
  b.block(palette[i % 6], [0, 0.81, 1.42], { size: [3.48, 0.13, 0.98] })
  for (let j = -1; j <= 1; j++) {
    b.block(brass, [j * 1.04, 0.92, 1.42], { size: [0.97, 0.16, 0.78] })
    for (let k = 0; k < 12; k++)
      b.stone(
        [red, 0x95a046, 0xefaf48][j + 1],
        [j * 1.04 + ((k % 4) - 1.5) * 0.219, 1.04, 1.16 + Math.floor(k / 4) * 0.23],
        { size: [0.13, 0.127, 0.13] },
      )
  }
  for (let k = 0; k < 4; k++) {
    b.post(0x9d6943, [1.63 + k * 0.39, 0.3, 2.57], { radius: 0.23, height: 0.6, top: 0.31 })
    b.stone(linen, [1.63 + k * 0.39, 0.6, 2.57], { size: [0.3, 0.11, 0.29] })
  }
  b.mount(p, 'Toile et denrées', { at: [x, 0, z], yaw: a })
}
export function beast(
  ...[p, x, z, a, long, i, pivot]: [
    p: Parent,
    x: number,
    z: number,
    a: number,
    long: boolean,
    i: number,
    pivot?: T.Group,
  ]
) {
  const b = new B(),
    c = [0xe5ca9e, 0x98653d, 0xf2e5c7, 0xbda47d][i % 4],
    h = long ? 1.35 : 1
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      b.beam(
        c,
        [
          [s * 0.34, h, t * 0.56],
          [s * 0.38, 0.12, t * 0.65],
        ],
        0.125,
      )
      b.post(wood, [s * 0.38, 0.095, t * 0.65], { radius: 0.142, height: 0.19 })
    }
  for (let j = 0; j < 10; j++)
    b.stone(c, [0.12 * Math.cos(j * 2.3), h + 0.11 * Math.sin(j * 2.3), (j - 5) * 0.14], {
      size: [0.63, 0.63, 0.61],
      detail: 1,
    })
  const y = h + (long ? 1.54 : 0.41)
  const neck = pivot ? new B() : b
  neck.beam(
    c,
    [
      [0, h, 0.56],
      [0, y, 1.04],
    ],
    long ? 0.22 : 0.36,
  )
  neck.stone(c, [0, y, 1.13], { size: [0.38, 0.43, 0.45], detail: 1 })
  neck.stone(0xb99370, [0, y - 0.14, 1.46], { size: [0.27, 0.23, 0.25], detail: 1 })
  for (const s of [-1, 1]) {
    neck.post(c, [s * 0.22, y + 0.4, 1], {
      radius: 0.125,
      height: 0.51,
      top: 0.015,
      rotation: [0, 0, -s * 0.33],
    })
    neck.stone(ink, [s * 0.26, y + 0.05, 1.39], { size: [0.06, 0.073, 0.06], detail: 1 })
    neck.stone(ink, [s * 0.11, y - 0.09, 1.67], { size: [0.04, 0.034, 0.04] })
  }
  if (pivot) neck.mount(pivot, 'Encolure', { at: [0, -h, -0.56] })
  if (long) {
    b.block(palette[i % 6], [0, h + 0.59, -0.15], { size: [1.27, 0.23, 1.23] })
    for (const s of [-1, 1]) b.block(wood, [s * 0.65, h + 0.24, -0.15], { size: [0.36, 0.71, 1] })
  }
  b.mount(p, long ? 'Bête de somme' : 'Bête laineuse', { at: [x, 0, z], yaw: a })
}
export function bazaar(p: Parent) {
  outskirts(p)
  for (let j = 0; j < 6; j++) {
    block(p, (j - 2.5) * 11.5, -21, 0, j)
    for (const s of [-1, 1]) block(p, s * 21, j * 11 - 16, (-s * Math.PI) / 2, j + (s > 0 ? 4 : 1))
  }
  for (let j = 0; j < 5; j++)
    for (const s of [-1, 1]) {
      tent(p, s * (6.4 + Math.sin(j)), j * 7 - 13, -s * 1.44, j + (s > 0 ? 2 : 0))
      tent(p, s * 15, j * 7 - 14, -s * 1.7, j + 1)
    }
  for (let j = 0; j < 12; j++) {
    const s = j % 2 ? 1 : -1,
      z = Math.floor(j / 2) * 5.7 - 15
    castGroup(p, 2, [
      [j, s * (j === 6 || j === 7 ? 4.1 : 2.49), z, -s * 1.48],
      [11 - j, s * 11, z + 1, j],
    ])
    castGroup(p, 1, [
      [j, s * (j === 6 || j === 7 ? 3.15 : 0.42 + (j % 3) * 0.46), z + 0.67, j * 0.88],
      [11 - j, s * 17.98, z - 0.78, j * 1.2],
    ])
  }
  for (let j = 0; j < 8; j++) {
    const b = new B(),
      x = (j % 2 ? 1 : -1) * 18.8,
      z = -14 + Math.floor(j / 2) * 9
    b.post(wood, [x, 2, z], { radius: 0.24, height: 4 })
    for (let k = 0; k < 8; k++)
      b.stone(
        k % 2 ? 0x687a42 : 0x879353,
        [x + b.rand() * 3 - 1.5, 3 + b.rand() * 2, z + b.rand() * 3 - 1.5],
        { size: [1.7, 1.6, 1.7], detail: 1 },
      )
    b.mount(p, 'Arbres du marché')
  }
  for (let j = 0; j < 5; j++) beast(p, -10.65, 7 + j * 2.3, 1.96, j % 2 === 0, j)
  car(p, 0, -10, 0.12, 0xa84c37, true)
  car(p, 10.36, 5, 3.2, 0x556e75)
  car(p, -11, -7, 0.14, linen)
  car(p, 1.14, 10, -0.1, pine, true)
  actor(p, 0, 0.66, 2.4, -0.78)
  actor(p, 1, -0.77, 2.13, 0.8)
}
export function paddock(p: Parent) {
  outskirts(p, true)
  const b = new B()
  for (let j = -9; j <= 9; j++) {
    const x = j * 2
    b.post(wood, [x, 0.75, 0], { radius: 0.09, height: 1.5, top: 0.075 })
    b.post(wood, [x, 1.52, 0], { radius: 0.09, height: 0.19, top: 0.003 })
    if (j < 9)
      for (let k = 0; k < 4; k++)
        b.block(ink, [x + 1, 0.36 + k * 0.29, 0], { size: [2, 0.021, 0.022] })
    if (j % 2 === 0) {
      b.post(wood, [x, 1.55, -10], { radius: 0.123, height: 3.1 })
      b.block(wood, [x, 0.57, -12], { size: [0.14, 1.14, 4] })
      for (let k = 0; k < 5; k++)
        b.block(0x896143, [x + 2, 0.16 + 0.24 * k, -10], { size: [3.97, 0.205, 0.09] })
    }
    for (const s of [-1, 1])
      b.block(0x785846, [x, 3.36, -12 + s * 1.49], {
        size: [2.02, 0.16, 3.28],
        rotation: [s * 0.31, 0, 0],
      })
    b.block(wood, [x, 1.72, -14], { size: [2, 3.44, 0.14] })
  }
  for (let j = 0; j < 380; j++) grassTuft(b, [b.rand() * 24 - 12, 0, b.rand() * 15 - 8], j)
  for (let k = 0; k < 6; k++)
    b.block(0x91663f, [2.85, 0.065 + k * 0.13, 1.32], { size: [1.14, 0.118, 0.89] })
  b.mount(p, 'Enclos et boxes')
  for (let j = 0; j < 11; j++)
    beast(p, -9 + j * 1.92, -1.7 - (j % 3) * 1.95, 0.73 * Math.sin(j), j % 3 !== 1, j)
  mount(p, false, -4.32, -2.5, 0.93)
  actor(p, 0, -1.87, 1.85, -1.2)
  actor(p, 1, -0.59, 1.6, -0.97)
  castGroup(p, 1, [[3, 2.85, 1.79, -0.44]])
  const keeper = p.children[p.children.length - 1]
  for (const side of ['left', 'right']) {
    keeper.getObjectByName('hip-' + side)!.rotation.x = -1.47
    keeper.getObjectByName('knee-' + side)!.rotation.x = 1.47
  }
  keeper.position.y -= 0.22
}
export function department(p: Parent) {
  outskirts(p)
  const core = new B()
  core.block(0xcdaf85, [-10.5, 6.6, -8], { size: [21, 13.2, 16] })
  core.block(linen, [-10.5, 13.15, -8], { size: [21.5, 0.42, 16.5] })
  core.block(0xb9ac98, [-10.5, 0.09, -8], { size: [26, 0.18, 21] })
  core.mount(p, 'Grand magasin · structure')
  for (const side of [0, 1]) {
    const b = new B(),
      count = side ? 6 : 8,
      w = side ? 16 : 21,
      step = w / count
    for (let j = 0; j < count; j++) {
      const u = -step * (j + 0.5)
      for (const y of [6.22, 10.64]) {
        windowFrame(b, [u, y, 0.12], { width: step - 0.57, height: 2.88 })
        for (let k = -1; k <= 1; k++)
          b.block(brass, [u + k * 0.51, y, 0.23], { size: [0.04, 2.84, 0.045] })
        b.block(brass, [u, y - 0.46, 0.23], { size: [step - 0.57, 0.045, 0.045] })
      }
      b.block(linen, [u, 8.48, 0.08], { size: [1.24, 1.04, 0.16] })
      b.block(0xb39772, [u, 8.48, 0.19], { size: [1.04, 0.84, 0.09] })
      b.block(0x293f43, [u, 2.12, 0.08], { size: [step - 0.16, 3.98, 0.14] })
      for (const s of [-1, 1]) {
        b.block(0x709195, [u + s * step * 0.234, 1.88, 0.19], { size: [step * 0.43, 3.2, 0.06] })
        b.block(brass, [u + s * 0.13, 1.57, 0.26], { size: [0.055, 0.72, 0.07] })
      }
      b.block(linen, [u, 3.81, 0.21], { size: [step - 0.14, 0.54, 0.17] })
      b.block(linen, [-step * j, 6.66, 0.25], { size: [0.32, 13.3, 0.54] })
      b.block(pine, [-step * j, 6.66, 0.54], { size: [0.074, 13.29, 0.05] })
    }
    for (const y of [0.35, 4.35, 12.58, 13.32])
      b.block(y === 4.35 ? pine : linen, [-w / 2, y, 0.29], { size: [w + 0.84, 0.32, 0.88] })
    sign(b, -w / 2, side ? 8.51 : 4.39, 0.81, side ? 12 : 5)
    b.block(red, [side ? -14.53 : -1.47, 8.34, 0.66], { size: [0.97, 7.56, 0.31] })
    for (let k = 0; k < 6; k++)
      b.block(linen, [side ? -14.53 : -1.47, 5.75 + k * 1.05, 0.84], {
        size: [0.46, 0.46, 0.05],
        rotation: [0, 0, 0.785],
      })
    b.mount(p, 'Galerie vitrée', { at: [0, 0, -16 * side], yaw: (side * Math.PI) / 2 })
  }
  for (let i = 0; i < 5; i++) block(p, 10 + i * 10, -22, 0, i)
  block(p, -27, 0, 0, 2)
  car(p, -12, 4.4, 1.37, 0x964b39)
  car(p, 5, -4, -0.17, pine)
  beast(p, 3.5, 1.5, -0.87, false, 2)
  castGroup(p, 2, [
    [0, -5, 1.9, 1],
    [2, 4, -7, 0.6],
    [5, -1, 1.5, 2],
    [6, -13, 1.7, -1],
    [9, 2, 1.4, -1],
  ])
  actor(p, 0, -6, 5, -2.8)
  actor(p, 1, -5, 4.7, -2.52)
}
export function approach(p: Parent) {
  outskirts(p)
  for (let j = -2; j <= 2; j++)
    for (const s of [-1, 1]) block(p, s * 6.5, j * 11, (-s * Math.PI) / 2, j + 3 + (s > 0 ? 1 : 0))
  tent(p, -3.46, -6, 1.49, 1)
  tent(p, 3.45, -13, -1.55, 3)
  car(p, -3.8, 7.4, 3.15, pine, true)
  car(p, 3.9, -6, -0.12, red)
  mount(p, true, -0.8, -0.4, 0.32)
  actor(p, 0, 1.16, 1.71, -0.81)
  actor(p, 1, 2.4, 1.54, 0.82)
  castGroup(p, 2, [
    [2, -4.7, 1, 0.1],
    [4, -0.5, -7, 0.3],
    [7, 4.1, 0.2, -0.77],
    [8, -3.4, -2, 2],
    [11, 1.7, -4, 0.64],
  ])
}
