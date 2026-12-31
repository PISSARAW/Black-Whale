import * as T from 'three'
import { box, stage, type Build } from './tourArchitecture'
import { panel } from './tourBroadcast'
import { flat } from '../../src/lib/scenery/arena/set'
import type { Point } from '../../src/lib/scenery/arena/types'

function oval(set: Build, at: Point, { size, colour }: { size: Point; colour: number }) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, 20, 12), flat(colour))
  mesh.position.set(...at)
  mesh.scale.set(...size)
  set.root.add(mesh)
  return mesh
}

export function plush(set: Build, at: Point, size: number) {
  const toy = stage()
  toy.root.position.set(...at)
  toy.root.scale.setScalar(size)
  const coat = 0xc795a6
  oval(toy, [0, 0.28, 0], { size: [0.203, 0.251, 0.165], colour: coat })
  oval(toy, [0, 0.55, 0.033], { size: [0.208, 0.189, 0.176], colour: coat })
  for (const side of [-1, 1]) {
    const ear = oval(toy, [side * 0.154, 0.78, -0.008], {
      size: [0.077, 0.184, 0.055],
      colour: coat,
    })
    ear.rotation.z = -side * 0.22
    oval(toy, [side * 0.162, 0.27, 0.078], { size: [0.084, 0.126, 0.092], colour: coat })
    oval(toy, [side * 0.119, 0.083, 0.093], { size: [0.099, 0.08, 0.127], colour: coat })
    oval(toy, [side * 0.073, 0.563, 0.206], { size: [0.019, 0.025, 0.014], colour: 0x343038 })
    oval(toy, [side * 0.069, 0.572, 0.219], { size: [0.005, 0.008, 0.003], colour: 0xe8ddd0 })
  }
  oval(toy, [0, 0.494, 0.17], { size: [0.097, 0.064, 0.043], colour: 0xdfba9e })
  oval(toy, [0, 0.528, 0.212], { size: [0.034, 0.022, 0.021], colour: 0x43333a })
  set.root.add(toy.root)
  return toy.root
}

function room(set: Build, wall: number, floor: number) {
  box(set, [8, 0.11, 7], { at: [0, -0.061, -0.49], color: floor })
  box(set, [8, 3.8, 0.12], { at: [0, 1.88, -3.56], color: wall })
  for (const side of [-1, 1])
    box(set, [0.13, 3.8, 7.0], { at: [side * 3.73, 1.88, -0.49], color: wall })
}

function hotelWindow(set: Build, kakin: boolean) {
  const width = kakin ? 2.54 : 1.75,
    x = -1.52,
    y = 1.95
  box(set, [width + 0.12, 1.72, 0.065], { at: [x, y, -3.463], color: 0x63535b })
  box(set, [width, 1.58, 0.072], { at: [x, y, -3.42], color: 0x777685 })
  if (kakin)
    for (let i = 0; i < 8; i++) {
      const height = 0.14 + (i % 4) * 0.078,
        dx = -1.05 + i * 0.3
      box(set, [0.21, height, 0.022], {
        at: [x + dx, y - 0.714 + height * 0.5, -3.361],
        color: i % 2 ? 0x5c5b68 : 0x565662,
      })
      box(set, [0.027, 0.023, 0.022], {
        at: [x + dx - 0.034, y - 0.686 + height * 0.64, -3.32],
        color: 0xc2a591,
      })
    }
  for (const p of [-0.5, 0, 0.5])
    box(set, [0.033, 1.63, 0.045], { at: [x + width * p, y, -3.365], color: 0x6b5c62 })
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      box(set, [0.086, 1.94, 0.11], {
        at: [x + s * (width * 0.47 + i * 0.087), 1.9, -3.303 + (i % 2) * 0.032],
        color: i % 2 ? 0x9f858b : 0xaf9698,
      })
    }
}

function bed(set: Build, at: Point, width: number) {
  const [x, y, z] = at
  box(set, [width, 0.27, 1.58], { at: [x, y + 0.135, z], color: 0x635760 })
  box(set, [width + 0.06, 0.13, 1.57], { at: [x, y + 0.329, z], color: 0xd4c3b9 })
  box(set, [width + 0.078, 0.096, 1.03], { at: [x, y + 0.4, z + 0.24], color: 0x978391 })
  box(set, [width + 0.09, 0.72, 0.1], { at: [x, y + 0.38, z - 0.83], color: 0x8e767e })
  for (const d of [-0.24, 0.24])
    oval(set, [x + width * d, y + 0.456, z - 0.51], {
      size: [width * 0.21, 0.074, 0.205],
      colour: 0xe0d4c8,
    })
}

export function hotelRoom(
  set: Build,
  texture: T.Texture,
  layout: 'travel' | 'meeting' | 'guest' | 'lounge',
) {
  const kakin = layout !== 'travel'
  room(set, kakin ? 0x7d6e72 : 0x817471, kakin ? 0x5d555a : 0x77706b)
  hotelWindow(set, kakin)
  box(set, [7.34, 0.1, 0.043], { at: [0, 0.057, -3.459], color: 0xb19994 })
  for (const x of [0.02, 1.53, 3.14])
    box(set, [0.029, 2.95, 0.022], { at: [x, 1.6, -3.48], color: 0x8e777d })

  if (layout === 'travel') {
    bed(set, [-0.94, 0, -2.62], 1.53)
    for (const [x, z, r] of [
      [-1.1, -1.47, -0.28],
      [-1.6, -1.38, 0.13],
    ]) {
      const luggage = box(set, [0.28, 0.34, 0.18], { at: [x, 0.18, z], color: 0x584d58 })
      luggage.rotation.y = r
      box(set, [0.12, 0.032, 0.042], { at: [x, 0.364, z], color: 0x86767f })
    }
    const rug = oval(set, [-0.43, 0.004, -0.48], { size: [1.56, 0.01, 1.14], colour: 0xb7a69d })
    rug.rotation.y = 0.17
    box(set, [1.34, 0.29, 0.56], { at: [1.35, 0.145, -1.79], color: 0x927c82 })
    box(set, [1.42, 0.065, 0.63], { at: [1.35, 0.326, -1.79], color: 0xb69b9b })
    panel(set, texture, { at: [1.35, 0.696, -1.78], width: 1.04, frame: true })
    return
  }

  if (layout === 'guest') bed(set, [-1.58, 0, -2.65], 1.46)
  if (layout === 'meeting') {
    bed(set, [-2.15, 0, -2.67], 1.34)
    box(set, [1.28, 0.061, 0.55], { at: [-0.5, 0.82, -2.14], color: 0x947b7b })
    box(set, [0.16, 0.8, 0.42], { at: [-0.5, 0.4, -2.15], color: 0x705e68 })
    box(set, [0.47, 0.034, 0.318], { at: [-0.53, 0.877, -2.07], color: 0xbdb0a6 }).rotation.y =
      -0.12
    box(set, [0.35, 0.021, 0.261], { at: [-0.38, 0.901, -2.19], color: 0xd2c3b7 }).rotation.y = 0.12
  }
  if (layout === 'lounge') {
    box(set, [1.67, 0.37, 0.57], { at: [-1.15, 0.185, -2.71], color: 0xa18a93 })
    box(set, [1.67, 0.31, 0.16], { at: [-1.15, 0.442, -2.93], color: 0xb19aa1 })
    box(set, [0.52, 0.045, 0.36], { at: [-1.03, 0.582, -2.58], color: 0xd7c8b7 }).rotation.y = -0.24
  }
  const screen: Point = layout === 'meeting' ? [1.02, 1.31, -2.67] : [0.99, 1.39, -2.52]
  const width = layout === 'meeting' ? 1.02 : 1.46
  const top = screen[1] - (width * 9) / 32 - 0.071
  box(set, [width + 0.3, top, 0.49], {
    at: [screen[0], top / 2, screen[2] - 0.16],
    color: 0x796265,
  })
  box(set, [width + 0.36, 0.06, 0.56], {
    at: [screen[0], top + 0.028, screen[2] - 0.16],
    color: 0xa58b87,
  })
  panel(set, texture, { at: screen, width, frame: true })
}

export function electronicsShop(set: Build, texture: T.Texture) {
  room(set, 0x535157, 0x4e4b4d)
  for (const x of [-2.55, -1.18, 0.19, 1.56, 2.93])
    box(set, [0.056, 2.7, 0.052], { at: [x, 1.36, -3.45], color: 0x3e3b41 })
  for (const y of [0.27, 1.08, 1.94])
    box(set, [3.55, 0.071, 0.39], { at: [-0.92, y, -3.15], color: 0x776b65 })
  for (const [x, y, w, c] of [
    [-2.4, 0.53, 0.53, 0x67636a],
    [-1.68, 0.54, 0.66, 0x77716f],
    [-0.91, 0.54, 0.55, 0x555057],
    [-2.39, 1.34, 0.55, 0x5e5960],
    [-1.65, 1.35, 0.65, 0x685c60],
    [-0.82, 1.38, 0.64, 0x777176],
    [-2.18, 2.19, 0.47, 0x6b636b],
    [-1.49, 2.2, 0.6, 0x55545a],
    [-0.71, 2.19, 0.62, 0x625e67],
  ]) {
    box(set, [w, w * 0.72, 0.29], { at: [x, y, -3.15], color: c })
    box(set, [w * 0.74, w * 0.54, 0.02], {
      at: [x - w * 0.032, y + 0.011, -2.997],
      color: 0x35343c,
    })
    oval(set, [x + w * 0.37, y - 0.054, -2.982], { size: [0.018, 0.018, 0.006], colour: 0xaaa19b })
  }
  box(set, [1.91, 0.71, 0.55], { at: [1.02, 0.36, -2.74], color: 0x504449 })
  box(set, [2.12, 0.07, 0.63], { at: [1.02, 0.747, -2.74], color: 0x716260 })
  box(set, [0.43, 0.052, 0.25], { at: [1.02, 0.802, -2.71], color: 0x3e373e })
  panel(set, texture, { at: [1.02, 1.41, -2.69], width: 2.08, frame: true })
  const crate = box(set, [0.44, 0.37, 0.46], { at: [2.25, 0.186, -2.73], color: 0x887366 })
  crate.rotation.y = 0.19
}

export function zoldyckRoom(set: Build, texture: T.Texture) {
  room(set, 0x524953, 0x4a424a)
  for (const x of [-2.94, -1.87, -0.47, 0.73, 1.92, 3.11]) {
    box(set, [0.087, 3.27, 0.086], { at: [x, 1.632, -3.434], color: 0x3e333d })
  }
  const x = -1.49
  box(set, [1.66, 1.75, 0.07], { at: [x, 1.97, -3.396], color: 0x413744 })
  box(set, [1.49, 1.57, 0.08], { at: [x, 1.97, -3.34], color: 0x747182 })
  for (const [dx, dy, height, colour] of [
    [-0.4, 1.6, 0.55, 0x53515f],
    [0.3, 1.46, 0.63, 0x616273],
    [0.51, 1.43, 0.47, 0x67697a],
  ]) {
    const ridge = new T.Mesh(new T.ConeGeometry(0.7, height, 3), flat(colour))
    ridge.rotation.y = 0.55
    ridge.position.set(x + dx, dy, -3.27)
    set.root.add(ridge)
  }
  box(set, [0.045, 1.56, 0.052], { at: [x, 1.97, -3.27], color: 0x4c414c })
  box(set, [1.55, 0.045, 0.042], { at: [x, 2.02, -3.27], color: 0x4c414c })
  box(set, [1.63, 0.057, 0.52], { at: [1.04, 0.982, -2.57], color: 0x594a50 })
  box(set, [0.16, 0.93, 0.35], { at: [1.04, 0.465, -2.62], color: 0x52424b })
  panel(set, texture, { at: [1.04, 1.359, -2.57], width: 1.16, frame: true })
}
