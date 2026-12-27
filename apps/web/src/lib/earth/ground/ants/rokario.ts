import { type SetPiece, iron, cream, glass, red, wood, hash } from '../exam/kit'
import { avenue, clock, bus } from './streets'

export function doli(p: SetPiece) {
  avenue(p, 133, 0x287274)
  bus(p, -3.15, 0x287274)
  p.box([0, 5.1, 18], [21, 10.2, 6], 0xd9b690)
  p.block(0, 18, 10.6, 3.3)
  for (let j = -4; j <= 4; j++) {
    p.box([j * 2.12, 2, 14.95], [1.85, 4, 0.15], glass)
    p.box([j * 2.12, 7.6, 14.95], [1.55, 3.2, 0.18], glass)
  }
  p.box([0, 4.3, 13.8], [20, 0.44, 3], 0x296760)
  p.box([0, 9.6, 14.8], [4.3, 6.2, 2], 0x895544)
  clock(p, 10.2, 13.65)
  p.sign([0, 5.45, 12.8], 'DOLI   •   STATION', 8, '#255052', '#fff3c6')
  for (let j = -4; j <= 4; j++) p.box([j, 0.05, 9], [0.56, 0.02, 2.9], cream)
}
export function ininge(p: SetPiece) {
  avenue(p, 135, 0x526783)
  for (const s of [-1, 1]) {
    p.box([s * 6, 3.5, 6], [1.1, 7, 4.1], 0x878787)
    p.block(s * 6, 6, 0.84, 2.3)
  }
  p.box([0, 6.5, 6], [22, 1, 5], iron)
  for (let j = -1; j <= 1; j++) {
    p.box([j * 8, 8.45, 6], [7.87, 2.85, 3.3], 0xddd8bd)
    p.box([j * 8, 7.65, 6], [7.89, 0.52, 3.4], 0x395478)
    for (let i = -2; i <= 2; i++) p.box([j * 8 + i * 1.43, 8.81, 4.31], [1.24, 1, 0.11], glass)
  }
  p.sign([0, 5.98, 3.36], 'ININGE', 5, '#233c55', '#eae8d2')
}
export function pata(p: SetPiece) {
  avenue(p, 136, 0xb05037)
  for (let j = -4; j <= 4; j++) p.box([j, 0.05, 2], [0.56, 0.02, 3.2], cream)
  for (const s of [-1, 1]) {
    p.beam([s * 5, 0, 6], [s * 5, 5.7, 6], 0.13, iron)
    p.beam([s * 5, 5.7, 6], [s * 1.7, 5.7, 6], 0.1, iron)
    p.box([s * 2, 5.21, 6], [1.8, 0.72, 0.45], iron)
    for (let i = -1; i <= 1; i++)
      p.add(
        'round',
        [s * 2 + i * 0.53, 5.21, 5.74],
        [0.22, 0.22, 0.1],
        [red, 0xefa332, 0x58ab75][i + 1]!,
      )
    for (let i = 0; i < 46; i++) {
      const x = s * (2 + hash(i, 11) * 3),
        z = hash(i, s) * 9 - 3
      p.add('round', [x, 0.12, z], [0.38, 0.22, 0.23], i % 2 ? 0x928670 : iron, [0, i, 0])
    }
    p.block(s * 5, 6, 0.35, 0.35)
  }
  p.sign([0, 4.63, 18.9], 'PATA', 5, '#962d22', '#ffffff')
  p.box([0, 4.62, 19.1], [20, 1, 0.35], iron)
}
export function quen(p: SetPiece) {
  avenue(p, 137, 0x47835c)
  bus(p, 3.3, 0xc4822e)
  p.box([-6.6, 3.34, 3], [5, 0.3, 12], 0x376b57)
  for (const z of [-2, 3, 8]) {
    p.box([-8, 1.67, z], [0.22, 3.33, 0.22], iron)
    p.box([-6.67, 0.51, z], [0.88, 0.24, 3], wood)
    p.block(-6.7, z, 1.6, 1.75)
  }
  p.sign([-6.6, 3.25, -3.1], 'QUEN', 4.9, '#285648', '#ffffdb')
}
export function quant(p: SetPiece) {
  avenue(p, 138, 0xbe6b43)
  for (const s of [-1, 1])
    for (const z of [6, 12]) {
      p.beam([s * 4, 0, z], [s * 2.4, 10, z], 0.23, iron)
      p.beam([s * 4, 0, z], [-s * 2.6, 9, z], 0.09, iron)
    }
  p.block(0, 9, 4.4, 3.3)
  p.add('pole', [0, 11.8, 9], [4.5, 5, 4.5], 0xb66647)
  for (let i = 0; i < 4; i++) p.add('pole', [0, 9.5 + 1.53 * i, 9], [4.57, 0.12, 4.57], iron)
  p.add('cone', [0, 15.3, 9], [4.95, 2.2, 4.95], 0x496a6d)
  p.sign([0, 11.85, 4.4], 'QUANT', 5, '#863d30', '#fff0bc')
}
export function setl(p: SetPiece) {
  avenue(p, 139, 0x47767a)
  for (const s of [-1, 1])
    for (let j = -3; j <= 4; j++) {
      const z = j * 8
      p.box([s * 6, 2.5, z], [0.75, 5, 0.75], 0xba895e)
      p.block(s * 6, z, 0.56, 0.56)
      p.box([s * 7.9, 5, z], [4.6, 0.25, 8.2], 0x8c4f30)
      for (let k = 0; k < 8; k++)
        p.box([s * 7.9, 4.61, z - 3.5 + k], [4.7, 0.16, 1.03], k % 2 ? cream : 0x31818a)
      for (const a of [-1, 1]) p.beam([s * 6, 3.12, z], [s * 6, 4.8, z + a * 2], 0.13, wood)
    }
  for (let j = -1; j <= 2; j++)
    for (let i = -6; i <= 6; i++)
      p.box([i, 5.6 + Math.abs(i) * 0.15, j * 8], [1.02, 0.09, 3.4], j % 2 ? 0xbc633c : 0xedb460, [
        0,
        0,
        Math.sign(i) * 0.15,
      ])
  marketStalls(p)
}
function marketStalls(p: SetPiece) {
  for (const s of [-1, 1]) {
    for (const z of [-8, 0, 8, 16]) {
      p.beam([s * 6, 5, z], [s * 6, 6.6, z], 0.07, wood)
      p.box([s * 4.5, 0.52, z], [1.7, 1, 3.8], wood)
      p.block(s * 4.5, z, 1.02, 2.11)
      for (let i = 0; i < 42; i++)
        p.add(
          'round',
          [s * 4.5 + ((i % 6) - 2.5) * 0.25, 1.13, z + (Math.floor(i / 6) - 3) * 0.49],
          [0.135, 0.18, 0.195],
          i % 3 ? 0xc55330 : 0xebac46,
        )
    }
    p.beam([s * 2, 4.96, 6.28], [s * 2, 6, 6.28], 0.035, wood)
  }
  p.sign([0, 4.8, 6.25], 'SETL', 5, '#28595b', '#ffe3bd')
}
