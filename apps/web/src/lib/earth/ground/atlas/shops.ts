import { Mesh, PlaneGeometry, MeshLambertMaterial } from 'three'
import { type SetPiece, cream, wood, iron, glass, tiles, tau } from '../exam/kit'
import { claret, gilt, jade, ink } from '../york/city'
import { avenue } from '../ants/streets'
import { zaban } from '../exam/streets'

export function tsubashi(p: SetPiece) {
  zaban(p, 23)
  p.sign([0, 5.25, -6], 'TSUBASHI   2 · 5 · 10', { width: 7, bg: '#265662', fg: '#ffe6ab' })
  for (const x of [-4, 4]) {
    p.block([x, -6], [0.42, 0.42])
    p.box([x, 3, -6], [0.32, 6, 0.32], wood)
    p.box([x, 4, -6], [0.8, 1.52, 0.8], claret)
  }
  p.box([0, 5.93, -6], [9.1, 0.22, 0.65], wood)
}
export function hall(p: SetPiece, color: number, height = 6) {
  p.indoor = true
  tiles(p, [10, 13], wood)
  p.limit = (x, z) => Math.abs(x) < 9.45 && Math.abs(z) < 12.5
  for (const s of [-1, 1]) {
    p.box([s * 10, height / 2, 0], [0.38, height, 26], color)
    p.box([0, height / 2, s * 13], [20, height, 0.38], color)
    for (let j = -2; j <= 2; j++) {
      const z = j * 5
      p.box([s * 9.72, height / 2, z], [0.28, height, 0.44], wood)
      p.box([s * 9.63, height / 2, z + 2], [0.14, height * 0.52, 2.4], glass)
      p.box([s * 9.51, height / 2, z + 2], [0.13, height * 0.52, 0.11], cream)
      p.box([0, height - 0.16, z], [20, 0.32, 0.34], wood)
    }
  }
  const ceiling = new Mesh(new PlaneGeometry(20, 26), new MeshLambertMaterial({ color }))
  ceiling.position.y = height
  ceiling.rotation.x = Math.PI / 2
  p.root.add(ceiling)
}
export function sengi(p: SetPiece) {
  hall(p, 0x68484a)
  for (const x of [-6.6, 6.6]) {
    p.block([x, 4], [2.5, 3.8])
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 7; j++) {
        p.box([x + (i - 2) * 0.84, 0.53 + j * 0.57, 0.6], [0.79, 0.54, 1.2], iron)
        p.box([x + (i - 2) * 0.84, 0.53 + j * 0.57, -0.02], [0.33, 0.09, 0.1], cream)
      }
  }
  p.block([0, 4], [4.76, 1.24])
  p.box([0, 0.66, 4], [9, 1.3, 1.7], wood)
  p.box([0, 1.34, 4], [9.4, 0.12, 2], jade)
  for (let j = -6; j <= 6; j++)
    if (Math.abs(j) > 1) p.box([j * 0.7, 3.6, 4], [0.06, 4.5, 0.06], gilt)
  for (const x of [-2, 1.6]) p.box([x, 1.61, 3.6], [1.1, 0.38, 0.74], cream)
  p.sign([0, 4.1, 4], 'SENGI', { width: 4, bg: '#28212a', fg: '#ecc471' })
}
export function wig(p: SetPiece) {
  avenue(p, 156, claret)
  p.limit = (x, z) => Math.abs(x) < 9.5 && z > -35 && z < 5.4
  p.box([0, 5, 9], [20, 10, 6], 0x984f40)
  p.box([0, 2.6, 5.9], [16, 5.2, 0.28], glass)
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.41
    p.add('box', [x, 4.8, 5], {
      size: [1.43, 0.17, 2.56],
      color: i % 2 ? claret : cream,
      rotation: [-0.26, 0, 0],
    })
    if (Math.abs(i) < 2) continue
    p.box([x, 2.36, 5.68], [1.2, 1.8, 0.04], i % 2 ? 0xd4a265 : cream)
    p.add('box', [x, 2.61, 5.63], {
      size: [0.57, 0.57, 0.04],
      color: i % 2 ? jade : claret,
      rotation: [0, 0, 0.7],
    })
    for (let j = 0; j < 3; j++) p.box([x, 1.69 + j * 0.14, 5.64], [0.82, 0.054, 0.02], ink)
  }
  p.box([0, 1.9, 5.65], [3.32, 3.8, 0.15], wood)
  p.sign([0, 6.5, 5.84], 'WIG & PEN', { width: 8, bg: '#41272a', fg: '#ffe2ac' })
}
export function caveau(p: SetPiece) {
  hall(p, 0xe6b574)
  for (const x of [-4, 4])
    for (let i = -2; i <= 2; i++) {
      const z = i * 4.8
      p.block([x, z], [2.14, 2])
      p.box([x, 0.54, z], [0.47, 1.08, 0.49], wood)
      p.box([x, 1, z], [3.8, 0.18, 2.46], claret)
      for (const s of [-1, 1]) {
        p.box([x, 0.41, z + s * 1.6], [2.65, 0.8, 0.56], wood)
        p.add('pole', [x + s * 1.32, 1.44, z], { size: [0.16, 0.69, 0.16], color: jade })
      }
      p.add('pole', [x, 1.14, z], { size: [0.93, 0.12, 0.93], color: cream })
      for (let j = 0; j < 18; j++) {
        const a = (j * tau) / 18
        p.add('round', [x + Math.sin(a) * 0.4, 1.26, z + Math.cos(a) * 0.4], {
          size: [0.24, 0.14, 0.28],
          color: 0xffca52,
        })
      }
      p.add('round', [x, 1.39, z], { size: [0.47, 0.22, 0.47], color: 0xbc4327 })
    }
  p.sign([0, 3.64, 12.76], 'CAVEAU DE RIQUEWIHR', { width: 10, bg: '#672831', fg: '#ffe3aa' })
}
export function cards(p: SetPiece, id: number) {
  const spell = id === 158,
    color = spell ? 0x58427b : id === 157 ? jade : 0x994827
  hall(p, color)
  p.block([0, 5], [7.52, 1.46])
  p.box([0, 0.64, 5], [14.5, 1.28, 2.26], wood)
  p.box([0, 1.27, 5], [14.62, 0.13, 2.45], gilt)
  displayCards(p, color)
  for (const s of [-1, 1]) rack(p, s, color)
  if (id === 159) coinTables(p)
  p.sign(
    [0, 4.11, 5],
    spell ? 'SPELL CARDS' : id === 157 ? 'ANTOKIBA  ·  TRADE' : 'MASADORA  ·  TRADE',
    { width: 8, bg: '#241c2a', fg: '#ffde89' },
  )
  if (spell)
    for (const x of [-1, 0, 1])
      p.add('round', [x, 3, 5], { size: [0.26, 0.26, 0.26], color: 0x7be6ed })
}
function displayCards(p: SetPiece, color: number) {
  for (let i = -6; i <= 6; i++) {
    const x = i * 1.1
    p.add('box', [x, 1.96, 4.6], { size: [0.8, 1.15, 0.08], color: cream, rotation: [-0.22, 0, 0] })
    p.add('box', [x, 2.01, 4.53], {
      size: [0.6, 0.63, 0.07],
      color: i % 2 ? color : ink,
      rotation: [-0.22, 0, 0],
    })
    p.add('box', [x, 2.03, 4.47], {
      size: [0.26, 0.26, 0.07],
      color: gilt,
      rotation: [-0.22, 0, 0.75],
    })
  }
}
function coinTables(p: SetPiece) {
  for (const s of [-1, 1]) {
    const x = s * 4
    p.block([x, -1], [1.5, 1.5])
    p.add('pole', [x, 0.83, -1], { size: [1.2, 1.66, 1.2], color: wood })
    p.add('pole', [x, 1.72, -1], { size: [1.35, 0.15, 1.35], color: gilt })
    for (let j = 0; j < 6; j++)
      p.add('pole', [x + Math.cos(j) * 0.68, 1.96, -1 + Math.sin(j) * 0.68], {
        size: [0.24, 0.37, 0.24],
        color: gilt,
      })
  }
}
function rack(p: SetPiece, s: number, c: number) {
  p.block([8.7 * s, 0], [1, 11])
  for (let y = 1; y <= 4; y++) {
    p.box([8.7 * s, y, 0], [1.6, 0.13, 21], wood)
    for (let i = -20; i <= 20; i++)
      p.box([8.45 * s, y + 0.38, i * 0.49], [0.86, 0.68, 0.4], i % 3 ? c : gilt)
  }
}
export function treasury(p: SetPiece) {
  hall(p, 0x294457, 8)
  for (const x of [-6, 6])
    for (const z of [-8, -2, 4, 10]) {
      p.block([x, z], [0.9, 0.9])
      p.add('pole', [x, 4, z], { size: [0.59, 8, 0.59], color: cream })
      for (const y of [0.6, 7.4])
        p.add('pole', [x, y, z], { size: [0.79, 0.47, 0.79], color: gilt })
    }
  p.block([0, 5], [3.9, 1.4])
  p.box([0, 0.62, 5], [7, 1.24, 2.2], ink)
  p.box([0, 1.28, 5], [7.24, 0.14, 2.36], gilt)
  p.box([0, 1.42, 5], [6.91, 0.17, 2.18], claret)
  for (const x of [-2, 2]) p.box([x, 1.83, 5], [0.25, 0.76, 0.74], wood)
  p.sign([0, 4.2, 12.76], 'YUL', { width: 6, bg: '#14283d', fg: '#ffdc78' })
}
