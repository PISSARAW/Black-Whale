import type * as T from 'three'
import { SetBuilder, linen, ink, red, palette, windowFrame } from './scenery'
function aisle(p: T.Object3D, x: number, side: number) {
  const b = new SetBuilder()
  b.block(0x455b59, [0, 1.41, -0.43], { size: [8.2, 2.82, 0.09] })
  for (let j = 0; j <= 4; j++)
    b.block(ink, [2.03 * j - 4.06, 1.42, -0.393], { size: [0.06, 2.84, 0.12] })
  for (let j = 0; j < 5; j++) {
    const y = 0.18 + j * 0.562
    b.block(linen, [0, y, 0], { size: [8.2, 0.068, 0.92] })
    b.block(red, [0, y, 0.461], { size: [8.2, 0.093, 0.027] })
    for (let k = 0; k < 16; k++) {
      const u = (k - 7.5) * 0.503,
        c = palette[(k + j * 3 + (side + 1)) % 6]
      b.block(0xffedcc, [u, y, 0.483], { size: [0.18, 0.059, 0.012] })
      if (j === 2 || (j === 0 && k % 3 === 0)) {
        b.block(c, [u, y + 0.163, 0.14], { size: [0.415, 0.187, 0.24] })
        b.block(c, [u + 0.034, y + 0.303, 0.14], { size: [0.24, 0.129, 0.232] })
        b.block(0xabc7c7, [u + 0.034, y + 0.312, 0.264], { size: [0.17, 0.085, 0.014] })
        for (const s of [-1, 1])
          b.post(ink, [u + s * 0.137, y + 0.11, 0.14], {
            radius: 0.066,
            height: 0.288,
            top: 0.066,
            rotation: [Math.PI / 2, 0, 0],
          })
      } else {
        const h = 0.31 + b.rand() * 0.17
        b.block(c, [u, y + 0.038 + h / 2, 0.132], { size: [0.464, h, 0.49] })
        b.block(linen, [u, y + 0.05 + h * 0.72, 0.382], { size: [0.37, 0.056, 0.02] })
        b.block(0xe4b958, [u, y + 0.05 + h * 0.32, 0.382], {
          size: [0.113, 0.113, 0.02],
          rotation: [0, 0, 0.785],
        })
      }
    }
  }
  b.mount(p, 'Rayon des jouets', { at: [x, 0, -0.7], yaw: (side * Math.PI) / 2 })
}
export function shopSet(p: T.Object3D, reverse = false, openDoor = false) {
  let b = new SetBuilder()
  buildShopInterior()
  function buildShopInterior() {
    for (let j = -10; j <= 10; j++)
      for (let k = -11; k <= 10; k++)
        b.block((j + k) % 2 ? 0xc2bbb0 : 0xe7ddc6, [j * 0.68, -0.046, k * 0.68], {
          size: [0.671, 0.09, 0.671],
        })
    b.block(0x9a8d75, [0, 2, -7], { size: [14, 4, 0.2] })
    for (let k = -3; k <= 3; k++)
      windowFrame(b, [k * 1.89, 2, -6.86], { width: 1.56, height: 2.93, lit: true })
    for (const s of [-1, 1]) {
      aisle(p, -s * 2.54, s)
      aisle(p, -s * 5.83, s)
      for (let i = 0; i < 5; i++) {
        b.glow(0xfff9df, [s * 1.34, 3.63, 3 - i * 2.17], [1.85, 0.074, 0.32])
        b.block(ink, [s * 1.34, 3.7, 3 - i * 2.17], { size: [1.91, 0.094, 0.37] })
      }
    }
  }

  if (reverse) {
    if (!openDoor) b.block(0x9a8d75, [0, 2, 6.7], { size: [14, 4, 0.18] })
    if (!openDoor)
      for (let k = -3; k <= 3; k++)
        windowFrame(b, [k * 1.89, 2, 6.53], { width: 1.56, height: 2.93, lit: true })
    b.block(0xe3dccd, [0, 3.83, 0], { size: [14, 0.12, 14] })
    b.mount(p, 'Nancha · architecture')
    b = new SetBuilder()
  }
  addShoppingCart()
  function addShoppingCart() {
    const x = -0.94,
      z = 0.61
    for (const s of [-1, 1]) {
      for (const t of [-1, 1])
        b.post(ink, [x + s * 0.31, 0.095, z + t * 0.42], {
          radius: 0.09,
          height: 0.06,
          top: 0.09,
          rotation: [0, 0, Math.PI / 2],
        })
      b.beam(
        ink,
        [
          [x + s * 0.31, 0.18, z - 0.42],
          [x + s * 0.31, 0.18, z + 0.46],
        ],
        0.025,
      )
      b.beam(
        ink,
        [
          [x + s * 0.31, 0.18, z + 0.42],
          [x + s * 0.31, 1.03, z + 0.54],
        ],
        0.026,
      )
      for (let j = 0; j < 11; j++)
        b.beam(
          0x697772,
          [
            [x + s * 0.315, 0.46, z - 0.5 + j * 0.094],
            [x + s * 0.315, 0.932, z - 0.5 + j * 0.094],
          ],
          0.009,
        )
      for (let j = 0; j < 9; j++)
        b.beam(
          0x697772,
          [
            [x - 0.31 + j * 0.078, 0.46, z + s * 0.47],
            [x - 0.31 + j * 0.078, 0.932, z + s * 0.47],
          ],
          0.009,
        )
      for (let j = 0; j < 6; j++) {
        const y = 0.46 + 0.093 * j
        b.beam(
          ink,
          [
            [x + s * 0.315, y, z - 0.5],
            [x + s * 0.315, y, z + 0.48],
          ],
          0.012,
        )
        b.beam(
          ink,
          [
            [x - 0.315, y, z + s * 0.47],
            [x + 0.315, y, z + s * 0.47],
          ],
          0.012,
        )
      }
    }
    b.beam(
      red,
      [
        [x - 0.36, 1.04, z + 0.54],
        [x + 0.36, 1.04, z + 0.54],
      ],
      0.044,
    )
    b.block(ink, [x, 0.445, z], { size: [0.64, 0.04, 0.96] })
    for (let i = 0; i < 4; i++)
      b.block(palette[i], [x + ((i % 2) - 0.5) * 0.29, 0.657, z + (i < 2 ? -0.21 : 0.21)], {
        size: [0.267, 0.386, 0.385],
      })
  }

  b.mount(p, 'Grand magasin · chariot et vitrines')
}
