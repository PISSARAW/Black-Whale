import type { SetPiece } from '../exam/kit'

const steel = 0x42474a,
  enamel = 0xe1d8be
function grate(p: SetPiece, x: number, z: number) {
  p.box([x, 0.036, z], [0.43, 0.016, 0.79], steel)
  for (let i = -4; i <= 4; i++) p.box([x, 0.046, z + i * 0.078], [0.35, 0.007, 0.041], 0x181d22)
}
export function kerbs(p: SetPiece, width: number, level: number) {
  for (const s of [-1, 1]) {
    for (let i = -17; i <= 19; i++) {
      const z = 2 * i
      p.box([s * (width + 0.08), 0.035, z], [0.19, 0.095, 1.98], i % 4 ? 0xb7b2a5 : 0x9d998e)
      p.box([s * (width - 0.31), level + 0.003, z], [0.086, 0.005, 1.997], 0xd2cbbc)
      if (i % 7 === 0) grate(p, s * (width - 0.65), z)
    }
  }
  for (const z of [-24, -10, 11, 30]) {
    const x = z % 3 === 0 ? 1.31 : -1.27
    p.add('pole', [x, level, z], { size: [0.38, 0.014, 0.38], color: 0x282e31 })
    p.add('pole', [x, level + 0.009, z], { size: [0.34, 0.009, 0.34], color: steel })
    for (let i = -3; i <= 3; i++)
      p.box([x, level + 0.015, z + i * 0.072], [0.57 - 0.024 * i * i, 0.004, 0.014], 0x202629)
  }
}
export function storefront(p: SetPiece, [side, z]: [number, number], accent: number) {
  for (const sign of [-1, 1]) {
    p.box([side * 9.79, 1.07, z + sign * 0.82], [0.12, 2.14, 0.079], steel)
    p.box([side * 9.72, 1.03, z + sign * 0.105], [0.075, 0.59, 0.041], 0xb79b62)
    p.box([side * 9.78, 0.145, z + sign * 1.83], [0.145, 0.29, 1.93], steel)
  }
  p.box([side * 9.79, 1.06, z], [0.13, 2.12, 0.047], steel)
  p.box([side * 9.78, 2.47, z], [0.15, 0.42, 1.74], accent)
  p.box([side * 9.56, 2.68, z], [0.58, 0.075, 1.92], enamel)
  blade(p, [side * 9.86, z + 3.45], accent)
}
// Suspended double-sided enamel signs sit above the walkable area.
export function blade(p: SetPiece, [x, z]: [number, number], accent: number) {
  const s = Math.sign(x)
  p.box([x - s * 0.74, 3.98, z], [1.68, 0.084, 0.085], steel)
  for (const d of [0.42, 1.31]) p.box([x - s * d, 3.81, z], [0.048, 0.36, 0.048], steel)
  p.box([x - s * 0.86, 3.28, z], [1.32, 0.82, 0.16], steel)
  p.box([x - s * 0.86, 3.28, z], [1.22, 0.72, 0.18], accent)
  p.add('box', [x - s * 0.86, 3.28, z], {
    size: [0.36, 0.36, 0.2],
    color: enamel,
    rotation: [0, 0, Math.PI / 4],
  })
  p.add('box', [x - s * 0.86, 3.28, z], {
    size: [0.21, 0.21, 0.21],
    color: accent,
    rotation: [0, 0, Math.PI / 4],
  })
}
