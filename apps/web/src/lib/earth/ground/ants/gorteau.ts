import { type SetPiece, iron, cream, red, wood, tau, tree, glass } from '../exam/kit'
import { avenue, clock } from './streets'

export function luonton(p: SetPiece) {
  avenue(p, 143, red)
  const color = 0x586348
  p.block([-1.85, 4], [2.4, 4.35])
  for (const x of [-3.45, -0.25]) {
    p.box([x, 0.68, 4], [0.84, 1.3, 7.3], 0x292c28)
    for (let j = 0; j < 7; j++)
      p.add('pole', [x + Math.sign(x + 1.85) * 0.43, 0.65, 1 + j], {
        size: [0.49, 0.09, 0.49],
        color,
        rotation: [0, 0, tau / 4],
      })
    for (let i = 0; i < 6; i++) p.box([x, 0.16 + i * 0.2, 0.32], [0.86, 0.07, 0.12], iron)
  }
  p.box([-1.85, 1.43, 4], [4.3, 0.9, 6.4], color)
  p.add('box', [-1.85, 1.5, 0.87], { size: [4.26, 0.42, 1.12], color, rotation: [-0.55, 0, 0] })
  p.add('round', [-1.85, 2.08, 4], { size: [2, 1.07, 2.4], color: 0x49573e })
  p.add('pole', [-2, 3.04, 4], { size: [0.67, 0.19, 0.67], color: iron })
  p.beam([-1.85, 2.46, 3], [0.5, 2.94, -3], { radius: 0.2, color })
  p.beam([0.24, 2.89, -2.36], [0.52, 2.95, -3.04], { radius: 0.28, color: iron })
  for (let j = 0; j < 6; j++) {
    const x = j * 2 - 5
    p.box([x, 0.65, 15], [1.9, 1.3, 0.86], 0x8c8272)
    p.add('box', [x, 0.9, 14.55], { size: [1.24, 0.4, 0.06], color: cream, rotation: [0, 0, 0.38] })
  }
  p.block([0, 15], [6.15, 0.65])
}
export function mandai(p: SetPiece) {
  avenue(p, 144, 0x356460)
  p.block([0, 10], [3.4, 3.4])
  for (let j = 0; j < 4; j++)
    p.box([0, 0.18 + j * 0.32, 10], [6.4 - j * 0.74, 0.36, 6.4 - j * 0.74], 0x908578)
  p.box([0, 6.2, 10], [4, 10, 4], 0xb2513f)
  for (const s of [-1, 1]) {
    p.box([s * 1.9, 6.2, 7.96], [0.31, 10, 0.35], cream)
    tree(p, [s * 6, 0, 5], 7)
  }
  for (const y of [6.9, 11.1]) p.box([0, y, 10], [5, 0.32, 5], cream)
  clock(p, 9, 7.92)
  p.add('cone', [0, 13, 10], { size: [4, 3.9, 4], color: 0x245650 })
  p.sign([0, 4.1, 7.92], 'MANDAI', { width: 3.5, bg: '#69322b', fg: '#f4e3b2' })
  for (const s of [-1, 1])
    for (const z of [-3, 3, 9]) {
      p.box([s * 4, 0.62, z], [1.15, 0.17, 3.3], wood)
      p.box([s * 4.5, 1.12, z], [0.18, 0.91, 3.3], wood)
      for (const t of [-1, 1]) p.box([s * 4, 0.29, z + t], [0.8, 0.57, 0.13], iron)
      p.block([s * 4, z], [0.83, 1.78])
    }
}
export function taba(p: SetPiece) {
  avenue(p, 145, 0xa04835)
  for (const s of [-1, 1])
    for (let i = -2; i <= 3; i++) {
      const x = s * 5,
        z = 10 * i
      p.beam([x, 0, z], [x, 7, z], { radius: 0.14, color: wood })
      p.block([x, z], [0.35, 0.35])
      p.box([x, 6.5, z], [2.5, 0.16, 0.18], iron)
      for (const a of [-1, 0, 1]) {
        p.beam([x + a, 6.6, z], [x + a, 5.9, z + 5], { radius: 0.025, color: iron })
        p.beam([x + a, 5.9, z + 5], [x + a, 6.6, z + 10], { radius: 0.025, color: iron })
      }
    }
  p.box([2, 1.43, 1], [1.7, 2.86, 0.2], 0x32564a)
  p.box([2, 2.95, 0.35], [2, 0.25, 1.8], 0x284e44)
  for (const s of [-1, 1]) p.box([2 + s * 0.79, 1.44, 0.3], [0.14, 2.89, 1.45], glass)
  p.sign([2, 2.94, -0.57], 'TEL', { width: 1.64, bg: '#204638', fg: '#ffffff' })
  p.block([2, 0.29], [1, 1])
  p.box([2, 1.48, 0.7], [0.77, 0.95, 0.37], 0xbcc4bb)
  p.box([1.74, 1.57, 0.43], [0.15, 0.62, 0.18], iron)
  for (let j = 0; j < 12; j++)
    p.box(
      [2.02 + (j % 3) * 0.096, 1.63 - Math.floor(j / 3) * 0.1, 0.5],
      [0.067, 0.067, 0.063],
      iron,
    )
}
