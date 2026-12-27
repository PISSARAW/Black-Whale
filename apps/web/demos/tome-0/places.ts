import { elder } from './returnCast'
import { castGroup } from './crowd'
import { archive, villageDetail } from './dressing'
import { terrain, bend } from './terrain'
import { form as f, group, line, arc, batch, pi, type Parent, type XYZ } from './forms'
import { actor } from './cast'
const oak = 0x503b30,
  straw = 0xcba875,
  trim = 0x805034,
  dark = 0x263e39
let seed = 17
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
const pick = (a: number[]) => a[Math.floor(rand() * a.length)]
export function home(
  ...[p, x, z, size, yaw, roof]: [
    p: Parent,
    x: number,
    z: number,
    size: number,
    yaw: number,
    roof: number,
  ]
) {
  const g = group(p, 'Maison', x, 0, z)
  g.rotation.y = yaw
  g.scale.setScalar(size)
  f(g, 'rod', 0xc8ad85, 0, 1.04, 0, 2.42, 2.11, 2.42)
  f(g, 'rod', 0x907755, 0, 0.17, 0, 2.51, 0.34, 2.51)
  f(g, 'oval', roof, 0, 2, 0, 2.69, 2.21, 2.69)
  for (let j = 0; j < 32; j++) {
    const gable = group(g, 'Chevrons')
    gable.rotation.y = (j * pi) / 16
    f(gable, 'box', oak, 0, 1.98, 2.52, 0.083, 0.115, 0.59)
    for (let i = 0; i < 3; i++) {
      const brick = group(gable, 'Pierre')
      brick.rotation.y = ((i % 2) * pi) / 32
      f(
        brick,
        'box',
        [0x847463, 0x72685a, 0x978775][(i + j) % 3],
        0,
        0.067 + 0.129 * i,
        2.466,
        0.467,
        0.121,
        0.11,
      )
    }
  }
  for (const s of [-1, 1]) {
    f(g, 'rod', oak, s * 0.875, 1.15, 2.55, 0.069, 2.3, 0.069)
    f(g, 'rod', straw, s * 0.875, 1.68, 2.71, 0.123, 0.305, 0.123)
    for (const y of [1.5, 1.86]) f(g, 'rod', oak, s * 0.875, y, 2.71, 0.147, 0.05, 0.147)
  }
  for (let j = 0; j < 16; j++) {
    const a = (j * pi) / 8,
      part = group(g, 'Travée')
    part.rotation.y = a
    line(part, oak, [0.49, 0.21, 2.36], [0.49, 2.14, 2.36], 0.067)
    if (j > 1 && j < 15 && j % 2 === 0) {
      f(part, 'oval', oak, 0, 1.21, 2.43, 0.384, 0.537, 0.073)
      f(part, 'oval', dark, 0, 1.21, 2.47, 0.307, 0.455, 0.082)
      f(part, 'box', straw, 0, 1.21, 2.56, 0.634, 0.06, 0.04)
      f(part, 'box', straw, 0, 1.21, 2.56, 0.055, 0.87, 0.04)
    }
    const pts: XYZ[] = []
    for (let k = 0; k <= 25; k++) {
      const angle = k * 0.31,
        r = 0.456 * (1 - k / 28),
        u = r * Math.cos(angle),
        v = 0.91 + r * Math.sin(angle)
      pts.push([u, 2 + v, 2.72 * Math.sqrt(1 - (v / 2.21) ** 2 - (u / 2.69) ** 2)])
    }
    arc(part, straw, pts, 0.035)
  }
  for (const [y, r, c] of [
    [2.03, 2.73, oak],
    [2.16, 2.714, straw],
    [3.57, 1.934, straw],
    [0.37, 2.45, oak],
  ]) {
    const pts: XYZ[] = []
    for (let j = 0; j <= 56; j++)
      pts.push([r * Math.sin((j * pi) / 28), y, r * Math.cos((j * pi) / 28)])
    arc(g, c, pts, 0.058)
  }
  f(g, 'rod', oak, 0, 4.12, 0, 0.4, 0.35, 0.4)
  f(g, 'tip', roof, 0, 4.52, 0, 0.56, 0.58, 0.56)
  f(g, 'oval', straw, 0, 4.87, 0, 0.115, 0.145, 0.115)
  f(g, 'box', oak, 0, 1, 2.51, 1.38, 2, 0.19)
  f(g, 'oval', oak, 0, 1.96, 2.51, 0.694, 0.675, 0.109)
  for (let j = -3; j <= 3; j++) {
    const h = 1.94 + Math.sqrt(0.34 - (j * 0.161) ** 2)
    f(g, 'box', j % 2 ? trim : 0x724532, j * 0.161, h / 2, 2.615, 0.15, h, 0.056)
  }
  f(g, 'oval', straw, 0.37, 1.01, 2.69, 0.062, 0.07, 0.07)
  for (let j = 0; j < 2; j++)
    f(g, 'box', 0xad936d, 0, 0.07 + j * 0.105, 2.97 - j * 0.22, 1.91 - j * 0.21, 0.143, 0.53)
}
export function study(p: Parent) {
  f(p, 'rod', 0xb37e50, 0, -0.1, 0, 5.4, 0.2, 5.4)
  for (let i = -6; i <= 6; i++) {
    const a = (i * pi) / 12,
      g = group(p, 'Panneau')
    g.rotation.y = a
    f(g, 'box', 0xbb996c, 0, 2.7, -5, 1.34, 5.4, 0.15)
    f(g, 'box', oak, 0.65, 2.69, -4.88, 0.125, 5.4, 0.18)
    for (const y of [0.23, 1, 3.98, 4.36]) f(g, 'box', oak, 0, y, -4.88, 1.33, 0.102, 0.136)
    if (Math.abs(i) === 3 || Math.abs(i) === 4) {
      f(g, 'box', dark, 0, 2.48, -4.86, 1.19, 2.7, 0.1)
      f(g, 'box', 0xffe6a3, 0, 2.48, -4.77, 1.05, 2.52, 0.1)
      for (const h of [1.73, 2.46, 3.19]) f(g, 'box', oak, 0, h, -4.68, 1.19, 0.047, 0.1)
      f(g, 'box', oak, 0, 2.48, -4.68, 0.06, 2.7, 0.1)
    } else {
      for (const s of [-1, 1]) {
        const path: XYZ[] = []
        for (let j = 0; j < 32; j++) {
          const r = 0.49 - j * 0.014
          path.push([r * Math.cos(j * 0.27), 2.48 + s * (0.54 + r * Math.sin(j * 0.27)), -4.79])
        }
        arc(g, trim, path, 0.04)
      }
    }
  }
  for (const [r, c] of [
    [2.8, 0x773c35],
    [2.65, straw],
    [2.59, 0x376464],
    [2.45, 0x254545],
  ])
    f(p, 'rod', c, 0, 0.04 + (2.8 - r) * 0.08, 0, r, 0.032, r)
  f(p, 'box', oak, 0, 0.815, -0.85, 3.38, 0.162, 1.28)
  f(p, 'box', straw, 0, 0.764, -0.85, 3.39, 0.033, 1.29)
  for (const s of [-1, 1])
    for (const z of [-1.34, -0.39]) f(p, 'cone', oak, s * 1.37, 0.4, z, 0.134, 0.8, 0.134)
  for (let i = 0; i < 5; i++)
    f(p, 'box', i % 2 ? trim : dark, -1, 0.951 + i * 0.108, -0.92, 0.574, 0.103, 0.42).rotation.y =
      i * 0.16
  f(p, 'box', 0xffefcb, 0, 0.906, -0.87, 0.74, 0.018, 0.5)
  f(p, 'oval', 0x39695e, 1.16, 1.026, -0.76, 0.116, 0.14, 0.116)
  f(p, 'rod', oak, 1.16, 1.19, -0.76, 0.052, 0.095, 0.052)
}
export function place(p: Parent, id: number, opening = false) {
  seed = 1812
  const land = group(p, 'Décor')
  if (id === 3) {
    f(land, 'rod', 0x393e3d, 0, -0.101, 0, 6, 0.2, 6)
    for (let i = 0; i < 4; i++) actor(p, i, (i - 1.5) * 1.04, 0, -0.07)
  } else if (id === 2) {
    study(land)
    archive(p)
    castGroup(p, 0, [
      [0, -0.96, -1.92, 0.58, 0.08],
      [1, -2.62, -0.69, 1.08, 0.08],
      [2, -2.52, 0.25, 1.48, 0.08],
      [3, -2.26, 1.21, 1.97, 0.08],
    ])
    actor(p, 4, 1.95, -2.31, -0.67)
    actor(p, 5, 2.52, -1.74, -0.99)
    actor(p, 1, -1.28, 2.06, 2.79, 0.08)
    elder(p, 0, -1.92, 0.1).position.y += 0.08
    actor(p, 0, 0.66, 0.85, pi + 0.33, 0.08)
  } else {
    const water = id === 1
    terrain(p, water)
    if (water) {
      for (let j = 0; j < 215; j++) {
        const z = rand() * 30 - 17,
          x = bend(z) + (j % 2 ? 1 : -1) * (2.06 + rand() * 0.53)
        f(
          land,
          'rock',
          pick([0x7e806e, 0xaca78c, 0x667364]),
          x,
          opening && x < bend(z) && z > -4 && z < 3 ? -0.38 : 0.005,
          z,
          0.28 + rand() * 0.42,
          0.09 + rand() * 0.29,
          0.54,
        )
        f(
          land,
          'box',
          pick([0x78b7b2, 0xa6d3bf, 0x55999a]),
          bend(z) + (rand() - 0.5) * 3.52,
          -0.036,
          z,
          0.012,
          0.006,
          0.05 + rand() * 0.19,
        )
      }
      for (let j = 0; j < 5; j++)
        f(
          land,
          'rock',
          0x878675,
          bend(1) + (j - 2) * (opening ? 1.07 : 0.81),
          opening && (j === 2 || j === 0 || j === 4) ? -0.35 : 0.062,
          1 + Math.sin(j) * 0.25,
          0.44,
          0.158,
          0.48,
        )
      f(land, 'oval', 0x1e2926, -4.9, 0, -6, 2.36, 2.46, 0.78)
      for (let j = 0; j <= 10; j++) {
        const a = (j * pi) / 10
        for (let k = 0; k < 7; k++) {
          const r = 3 + rand() * 1.23
          f(
            land,
            'rock',
            pick([0x425537, 0x636347, 0x58613c, 0x404f37]),
            -4.9 + r * Math.cos(a),
            r * Math.sin(a),
            -6.46 + rand() * 0.82,
            0.42 + rand() * 0.78,
            0.57,
            0.84,
          )
        }
        f(
          land,
          'rock',
          j % 2 ? 0x606758 : 0x757862,
          -4.9 + 2.72 * Math.cos(a),
          2.68 * Math.sin(a),
          -6,
          0.78 + rand() * 0.51,
          1 + rand() * 0.35,
          1.22,
        )
      }
      actor(p, 0, -2.94, 0.37, -0.76)
      actor(p, 1, -3.66, 0.58, -0.54)
      actor(p, 2, -4.85, -4.52, 0.4)
    } else {
      villageDetail(p, opening)
      castGroup(p, 0, [
        [4, -1.54, 2.81, 1.38],
        [5, -0.88, 2.41, -0.89],
        [7, 2.22, 1.55, -1.9],
        [8, 1.76, 0.91, 0.71],
        [9, 1.94, -0.47, -1.6],
        [10, -1.69, 0.13, 1.55],
        [11, -3.15, -0.72, 0.87],
        [6, -3.84, 0.04, 2.11],
        [1, 1.2, -1.91, 0.56],
        [2, 1.87, -1.74, -0.97],
        [3, 2.65, -2.49, -0.55],
        [0, 2.24, -3.68, 0.22],
      ])
      home(land, -1, -5, 1.21, 0.11, 0x476762)
      home(land, -7.42, 0.01, 0.91, 1.05, 0x915c48)
      home(land, 6, -3.8, 0.87, -0.68, 0x917349)
      home(land, 4, -11, 0.82, -0.4, 0x498379)
      for (let i = 0; i < 185; i++) {
        const z = rand() * 15 - 4,
          x = 0.45 * Math.sin(z * 0.63) + 0.25

        f(
          land,
          'rock',
          pick([0xae8b5a, 0xebd197]),
          x + rand() * 3 - 1.5,
          0.018,
          z,
          0.038 + rand() * 0.1,
          0.024,
          0.062,
        )
      }
      actor(p, 0, -0.34, 1, 0.95)
      actor(p, 1, 0.76, 1.32, -1.13)
      elder(p, 0.06, -1.21, 0.15)
    }
  }
  batch(land)
}
