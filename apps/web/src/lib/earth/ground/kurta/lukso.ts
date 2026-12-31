import type { Group } from 'three'
import { SetBuilder, book } from '$lib/scenery/kurta/scenery'
import { terrain, bend, trailHeight } from '$lib/scenery/kurta/terrain'
import type { Layout } from './site'
import type { Point } from '../metres'

function fern(b: SetBuilder, x: number, z: number) {
  const s = Math.sign(x)
  const h = trailHeight(x, z)
  b.beam(
    0x46602b,
    [
      [x, h, z],
      [x, h + 0.78, z],
    ],
    0.032,
  )
  for (let j = 0; j < 6; j++) {
    const y = h + 0.13 + j * 0.095
    b.beam(
      0x71893e,
      [
        [x, y, z],
        [x + s * (j % 2 ? 1 : -1) * 0.25, y + 0.13, z + 0.06],
      ],
      0.044,
    )
  }
  const tip = (i: number): [number, number, number] => {
    const a = i * 0.37,
      r = 0.25 - i * 0.008
    return [x + s * (0.25 - r * Math.cos(a)), h + 0.78 + r * Math.sin(a), z]
  }
  for (let i = 0; i < 27; i++) b.beam(0x94a64f, [tip(i), tip(i + 1)], 0.025)
}
function grotto(b: SetBuilder) {
  b.stone(0x162620, [-4.9, 0, -6], { size: [2.52, 2.7, 0.82], detail: 2 })
  for (let j = 0; j <= 12; j++) {
    const a = (j * Math.PI) / 12
    for (let k = 0; k < 4; k++) {
      const r = 2.82 + k * 0.43
      b.stone(
        [0x626454, 0x59604a, 0x485438, 0x3c5230][k]!,
        [-4.9 + r * Math.cos(a), r * Math.sin(a), -6 - k * 0.38],
        { size: [1.05, 0.89, 1.14], detail: 1 },
      )
    }
  }
  b.stone(0x827769, [-5.4, 0.16, -3.69], { size: [0.85, 0.46, 0.75], detail: 1 })
  book(b, [-5.35, 0.59, -3.67], { colour: 0x77372e, yaw: 0.26 })
}
function bank({ x, z }: Point) {
  if (z < -4.25 || z > 7 || x < -6.1 || x > 5.9) return false
  if (Math.hypot(x - 4, z + 1) < 1.17 || Math.hypot(x + 5.4, z + 3.69) < 1) return false
  return Math.abs(x - bend(z)) > 2.12 || Math.abs(z - 1) < 0.38
}
export function lukso(root: Group): Layout {
  terrain(root, true)
  const b = new SetBuilder()
  for (let i = 0; i < 165; i++) {
    const z = b.rand() * 25 - 14,
      s = i % 2 ? 1 : -1
    if (Math.abs(z - 1) > 0.62)
      b.stone(0x82806a, [bend(z) + s * (1.9 + b.rand() * 0.22), -0.065, z], {
        size: [0.19, 0.18, 0.28],
      })
    b.block(0x88b4a9, [bend(z) + b.rand() * 3.2 - 1.6, -0.032, z], { size: [0.028, 0.008, 0.21] })
  }
  for (let j = -3; j <= 3; j++)
    b.stone(0x928e78, [bend(1) + j * 0.79, -0.025, 1 + 0.05 * Math.sin(j)], {
      size: [0.55, 0.19, 0.62],
      detail: 1,
    })
  for (const s of [-1, 1])
    for (let i = 0; i < 15; i++) fern(b, s * (4.9 + b.rand() * 1.8), b.rand() * 14 - 6)
  grotto(b)
  b.mount(root, 'Lukso · gué et refuge')
  return {
    source: 'lukso',
    extent: 55,
    accepts: bank,
    floor: ({ x, z }) =>
      Math.abs(z - 1) < 0.45 && Math.abs(x - bend(1)) < 2.8 ? 0.13 : trailHeight(x, z),
    stops: [
      { label: ['Stream', 'Ruisseau'], x: -3.25, z: 5.7, yaw: 2.68, look: 0.21 },
      { label: ['Ford', 'Gué'], x: 3.58, z: 1, yaw: -Math.PI / 2, look: 0.26 },
      { label: ['Shelter', 'Refuge'], x: -4.6, z: 0.7, yaw: Math.PI + 0.08, look: 0.07 },
    ],
  }
}
