import * as T from 'three'
import { SetBuilder, wood, brass, linen, ink, pine, palette, windowFrame } from './scenery'
export function facade(
  ...[p, x, z, yaw, i, store = false]: [
    p: T.Object3D,
    x: number,
    z: number,
    yaw: number,
    i: number,
    store?: boolean,
  ]
) {
  const b = new SetBuilder(),
    w = store ? 13 : 5.8,
    h = store ? 10.3 : 5.8 + (i % 3) * 1.31
  const paint = [0xc9ae87, 0xb7b2a1, 0xd3be96, 0xab8063, 0xe1cfab][i % 5]
  b.block(paint, 0, h / 2, -2.5, w, h, 5)
  for (const y of [0.22, 3.2, h - 0.3, h])
    b.block(y === 3.2 || y === h ? ink : linen, 0, y, -2.46, w + 0.14, 0.18, 5.34)
  const n = store ? 7 : 3
  for (let j = 0; j < n; j++) {
    const u = ((j - (n - 1) / 2) * (w - 0.5)) / n
    for (let a = 4.62; a < h - 0.63; a += 2.31) {
      windowFrame(b, u, a, 0, 1.16, 1.64)
      if (store) b.block(0x566461, u - 0.84, 6.53, 0.1, 0.135, 6.44, 0.22)
    }
    if (j === Math.floor(n / 2)) {
      b.block(ink, u, 1.41, 0.03, 1.59, 2.82, 0.17)
      for (const s of [-1, 1]) {
        b.block(0x6a8583, u + s * 0.365, 1.42, 0.15, 0.68, 2.55, 0.09)
        b.block(brass, u + s * 0.1, 1.23, 0.222, 0.036, 0.44, 0.08)
      }
    } else windowFrame(b, u, 1.61, 0, 1.39, 1.99)
  }
  if (store) {
    b.block(pine, 0, 3.17, 0.54, 6, 0.83, 1.52)
    for (let j = -2; j <= 2; j++) {
      b.block(brass, j * 0.61, 3.19, 1.316, 0.34, 0.34, 0.04, [0, 0, Math.PI / 4])
      b.block(pine, j * 0.61, 3.19, 1.35, 0.17, 0.17, 0.04, [0, 0, Math.PI / 4])
    }
    for (const s of [-1, 1]) b.post(ink, s * 2.7, 1.46, 1, 0.091, 2.92)
  } else {
    for (let k = 0; k < 12; k++)
      b.block(
        k % 2 ? linen : palette[i % 6],
        (k - 5.5) * 0.443,
        2.81,
        0.51,
        0.445,
        0.1,
        1.21,
        [0.32, 0, 0],
      )
    b.block(wood, 2.34, 1.3, 0.15, 0.12, 2.6, 0.15)
  }
  b.mount(p, store ? 'Grand magasin de Nancha' : 'Façade ' + i, x, 0, z, yaw)
}
function stall(...[p, x, z, i]: [p: T.Object3D, x: number, z: number, i: number]) {
  const b = new SetBuilder(),
    dye = palette[i % 6]
  for (const s of [-1, 1])
    for (const t of [-1, 1]) b.post(wood, s * 1.52, 1.16, t * 0.92, 0.047, 2.32)
  for (const s of [-1, 1]) {
    for (let k = 0; k < 10; k++) {
      const c = k % 2 ? linen : dye,
        u = (k - 4.5) * 0.36
      b.block(c, u, 2.56, s * 0.586, 0.362, 0.049, 1.36, [s * 0.48, 0, 0])
      b.block(c, u, 2.14, s * 1.18, 0.36, 0.23, 0.04)
    }
  }
  b.block(wood, 0, 0.79, 0.5, 3.16, 0.145, 0.92)
  for (let j = 0; j < 15; j++)
    b.block(j % 2 ? 0x915c35 : 0x805034, (j - 7) * 0.207, 0.38, 0.91, 0.2, 0.76, 0.063)
  for (let j = 0; j < 4; j++) {
    const u = (j - 1.5) * 0.77
    b.block(brass, u, 0.916, 0.52, 0.744, 0.14, 0.8)
    for (let a = 0; a < 4; a++)
      for (let k = 0; k < 4; k++)
        b.stone(
          [0xd04730, 0x91a440, 0xe59b30, 0x68465f][(j + i) % 4],
          u + (a - 1.5) * 0.167,
          1.016 + b.rand() * 0.061,
          0.52 + (k - 1.5) * 0.166,
          0.097,
          0.097,
          0.097,
          1,
        )
  }
  b.mount(p, 'Étal de primeurs', x, 0, z, x < 0 ? 0.95 : -0.95)
}
function streetLamp(b: SetBuilder, x: number, z: number) {
  b.post(ink, x, 1.53, z, 0.066, 3.06, 0.044)
  b.post(ink, x, 0.18, z, 0.14, 0.36, 0.09)
  b.post(ink, x, 3.04, z, 0.24, 0.14, 0.16)
  b.glow(0xffe3a8, x, 3.31, z, 0.29, 0.45, 0.29)
  b.post(ink, x, 3.67, z, 0.32, 0.27, 0.055)
}
export function marketSquare(p: T.Object3D) {
  const b = new SetBuilder()
  b.block(0x756d5e, 0, -0.16, 0, 45, 0.22, 46)
  for (let i = -15; i <= 15; i++)
    for (let j = -24; j <= 24; j++)
      b.block(
        [0xb4a38c, 0xa69b85, 0xb8ab94, 0xaba08b][Math.floor(b.rand() * 4)],
        i * 0.83 + (j % 2) * 0.41,
        -0.04,
        j * 0.51,
        0.818,
        0.08,
        0.497,
      )
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      facade(p, 10 * s, k * 5.96 - 8.5, (-s * Math.PI) / 2, 2 * k + (s + 1) / 2)
      stall(p, s * 4.85, -6 + k * 4.67, k * 2 + (s + 1) / 2)
    }
    for (const z of [-8, 1, 9]) streetLamp(b, s * 2.86, z)
  }
  for (const z of [-5, 3, 10]) {
    for (const side of [-1, 1]) b.post(ink, side * 9.24, 3.21, z, 0.049, 6.42)
    for (let j = 0; j < 28; j++) {
      const x = (j - 13.5) * 0.66,
        h = 5.1 + 0.014 * x * x
      b.beam(
        wood,
        [x - 0.33, 5.1 + 0.014 * (x - 0.33) ** 2, z],
        [x + 0.33, 5.1 + 0.014 * (x + 0.33) ** 2, z],
        0.014,
      )
      b.add(new T.ConeGeometry(0.235, 0.43, 3).rotateZ(Math.PI), {
        at: [x, h - 0.21, z],
        colour: palette[j % 6],
      })
    }
  }
  facade(p, 0, -11, 0, 2, true)
  for (const s of [-1, 1]) facade(p, 9.52 * s, -11, 0, s + 2)
  b.mount(p, 'Place · dallage et fanions')
}
