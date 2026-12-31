import { type District, claret, gilt, horizon, ink } from './city'
import { cream, iron, wood, tau, tiles, tree } from '../exam/kit'
export function hall(p: District) {
  p.indoor = true
  p.limit = (x, z) => Math.abs(x) < 15.6 && Math.abs(z) < 18
  p.base(claret)
  p.box([0, 13, 0], [34, 0.4, 39], 0x643a36)
  for (const i of [-1, 1]) {
    p.box([i * 16.1, 6.45, 0], [0.5, 13, 39], wood)
    p.box([0, 6.45, i * 18.62], [32, 13, 0.4], 0x4c2631)
    for (let j = -3; j <= 3; j++) {
      p.add('pole', [i * 15.51, 6.4, j * 5], { size: [0.45, 12.8, 0.45], color: gilt })
      p.add('round', [i * 14.8, 4.8, j * 5], { size: [0.43, 0.88, 0.43], color: 0xffdea1 })
    }
    p.box([i * 13.9, 6.85, 0], [4.4, 0.51, 38], 0xd7b68a)
    p.box([i * 11.87, 7.63, 0], [0.23, 1.3, 38], gilt)
    for (let j = 0; j < 7; j++)
      p.add('pole', [i * (6.55 + j * 0.83), 6.53, 15], {
        size: [0.58, 12.6, 0.59],
        color: j % 2 ? 0x86192e : 0xbd3841,
      })
  }
  p.box([0, 0.65, 13.7], [26, 1.3, 8.6], wood)
  p.block([0, 13.7], [13.3, 4.66])
  p.box([0, 5.93, 15.72], [13, 9.13, 0.37], 0x1e3547)
  p.sign([0, 8.38, 15.47], 'SOUTHERNPIECE', { width: 11.9, bg: '#1c3446', fg: '#ffdb84' })
  p.box([0, 2.1, 10.6], [2, 1.66, 1.3], wood)
  p.box([0, 3, 10.6], [2.43, 0.22, 1.53], gilt)
  p.add('round', [0, 2.23, 9.9], { size: [0.44, 0.44, 0.07], color: gilt })
  for (let i = 0; i < 20; i++) {
    const a = (tau * i) / 20,
      x = 3.1 * Math.sin(a),
      z = 3.1 * Math.cos(a)
    p.beam([0, 12.8, 0], [x, 10.43, z], { radius: 0.05, color: gilt })
    p.add('round', [x, 10.32, z], { size: [0.2, 0.46, 0.2], color: cream })
  }
  seats(p)
}
function seats(p: District) {
  for (const s of [-1, 1])
    for (let j = 0; j < 10; j++) {
      const z = 6 - j * 1.94
      p.block([s * 7, z], [5.4, 0.87])
      for (let i = 0; i < 8; i++) {
        const x = s * (2.5 + i * 1.31)
        p.box([x, 0.49, z], [1.08, 0.32, 1.08], 0xb04741)
        p.box([x, 0.91, z - 0.54], [1.14, 1.38, 0.22], 0x681b28)
        p.box([x, 1.56, z - 0.54], [1.14, 0.08, 0.25], gilt)
        p.box([x, 0.26, z], [0.6, 0.52, 0.71], wood)
      }
    }
  for (const s of [-1, 1]) p.box([s * 1.48, 0.018, -2], [0.071, 0.029, 28], gilt)
}
export function cemetery(p: District) {
  horizon(p)
  tiles(p, [44, 47], 0xaca4a1)
  p.block([0, 20], [17.4, 11.3])
  p.high([0, 18, 20], [34, 36, 22], 0x786f71)
  for (let j = 0; j < 4; j++) {
    p.high([0, 37 + j * 4, 20], [30 - j * 4, 5, 20 - j * 2], 0x817871)
    p.box([0, 39.5 + j * 4, 20], [31 - j * 4, 0.45, 21 - j * 2], 0xb4ada4)
  }
  p.box([0, 6, 8.7], [34.6, 12, 0.84], 0x514b51)
  for (let i = -5; i <= 5; i++) {
    const x = i * 3.1
    p.box([x, 19, 8.3], [0.58, 34, 0.88], 0xa49b93)
    p.box([x, 7, 7.81], [0.22, 10, 0.21], gilt)
  }
  p.box([0, 2.52, 7.58], [11, 5.1, 0.36], ink)
  p.box([0, 5.35, 5.73], [16, 0.56, 6], 0x664347)
  p.sign([0, 6.66, 2.68], 'CEMETERY', { width: 12.46, bg: '#312b30', fg: '#f0cd94' })
  p.box([0, 0.028, -2], [4.48, 0.036, 20], claret)
  for (const s of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const z = 4 - j * 2.7
      p.add('pole', [s * 2.44, 0.6, z], { size: [0.07, 1.18, 0.07], color: gilt })
      p.add('round', [s * 2.44, 1.25, z], { size: [0.14, 0.14, 0.14], color: gilt })
      if (j) p.beam([s * 2.44, 1, z], [s * 2.44, 1, z + 2.7], { radius: 0.047, color: claret })
    }
  graveyard(p)
}
function graveyard(p: District) {
  for (const s of [-1, 1]) {
    p.box([s * 26, 0.04, -9], [29, 0.08, 43], 0x577052)
    for (let i = -10; i < 15; i++)
      p.add('pole', [s * 11.4, 1.2, i * 1.57 - 9], { size: [0.052, 2.4, 0.052], color: iron })
    p.box([s * 11.4, 1.96, -5], [0.1, 0.11, 39], iron)
    p.block([s * 11.4, -5], [0.3, 19.5])
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 8; j++) {
        const x = s * (14 + i * 3.68),
          z = j * 4.5 - 26
        p.box([x, 0.85, z], [1.14, 1.7, 0.45], 0x898581)
        p.add('round', [x, 1.69, z], { size: [0.58, 0.48, 0.22], color: 0x898581 })
        p.block([x, z], [0.81, 0.54])
      }
    for (let i = -2; i <= 1; i++) tree(p, [s * 10.4, 0, i * 9], 8)
  }
}
export function vault(p: District) {
  p.indoor = true
  p.limit = (x, z) => Math.abs(x) < 8.26 && Math.abs(z) < 13
  tiles(p, [10, 14], 0x596573)
  for (const s of [-1, 1]) {
    p.box([s * 9, 5, 0], [0.36, 10, 28], iron)
    p.box([0, 5, s * 13.65], [18, 10, 0.57], 0x485563)
    for (let j = -8; j < 9; j++)
      for (let k = 0; k < 8; k++) {
        p.box([s * 8.7, 0.67 + k * 1.18, j * 1.5], [0.31, 1.09, 1.41], k % 2 ? 0x74838b : 0x82929a)
        p.box([s * 8.51, 0.67 + k * 1.18, j * 1.5], [0.08, 0.18, 0.46], gilt)
      }
  }
  p.box([0, 10, 0], [19, 0.3, 28], iron)
  for (let j = -3; j <= 3; j++) p.box([0, 9.75, j * 3.6], [5, 0.18, 0.55], 0xfff9d1)
  safeDoor(p)
}
function safeDoor(p: District) {
  for (let j = 0; j < 5; j++)
    p.add('pole', [0, 4.85, 13 - j * 0.21], {
      size: [4.78 - j * 0.45, 0.45, 4.78 - j * 0.45],
      color: j % 2 ? ink : 0x8898a3,
      rotation: [Math.PI / 2, 0, 0],
    })
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24
    p.add('pole', [4.06 * Math.sin(a), 4.85 + 4.06 * Math.cos(a), 12.43], {
      size: [0.155, 0.24, 0.155],
      color: gilt,
      rotation: [Math.PI / 2, 0, 0],
    })
    if (i % 3 === 0)
      p.beam([0, 4.85, 11.72], [Math.sin(a) * 2, 4.85 + Math.cos(a) * 2, 11.72], {
        radius: 0.096,
        color: ink,
      })
    p.add('box', [2 * Math.sin(a), 4.85 + 2 * Math.cos(a), 11.72], {
      size: [0.55, 0.18, 0.19],
      color: gilt,
      rotation: [0, 0, -a],
    })
  }
  p.add('pole', [0, 4.85, 11.57], {
    size: [0.45, 0.64, 0.45],
    color: iron,
    rotation: [Math.PI / 2, 0, 0],
  })
  p.block([0, 12.4], [5, 1.4])
  for (const x of [-5, 5])
    for (let j = -2; j <= 2; j++) {
      const z = j * 4
      p.box([x, 0.64, z], [2.46, 1.28, 2.6], 0x574437)
      for (const s of [-1, 1]) p.box([x + s * 0.79, 0.66, z], [0.11, 1.33, 2.63], gilt)
      p.block([x, z], [1.48, 1.58])
    }
}
