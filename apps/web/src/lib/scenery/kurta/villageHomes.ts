import { form as f, group, line, arc, pi, type Parent, type XYZ } from './forms'
const oak = 0x503b30,
  straw = 0xcba875,
  trim = 0x805034,
  dark = 0x263e39
export function home(
  p: Parent,
  [x, z]: [number, number],
  { size, yaw, roof }: { size: number; yaw: number; roof: number },
) {
  const g = group(p, 'Maison', [x, 0, z])
  g.rotation.y = yaw
  g.scale.setScalar(size)
  f(g, 'rod', { colour: 0xc8ad85, at: [0, 1.04, 0], size: [2.42, 2.11, 2.42] })
  f(g, 'rod', { colour: 0x907755, at: [0, 0.17, 0], size: [2.51, 0.34, 2.51] })
  f(g, 'oval', { colour: roof, at: [0, 2, 0], size: [2.69, 2.21, 2.69] })
  for (let j = 0; j < 32; j++) {
    const gable = group(g, 'Chevrons')
    gable.rotation.y = (j * pi) / 16
    f(gable, 'box', { colour: oak, at: [0, 1.98, 2.52], size: [0.083, 0.115, 0.59] })
    for (let i = 0; i < 3; i++) {
      const brick = group(gable, 'Pierre')
      brick.rotation.y = ((i % 2) * pi) / 32
      f(brick, 'box', {
        colour: [0x847463, 0x72685a, 0x978775][(i + j) % 3],
        at: [0, 0.067 + 0.129 * i, 2.466],
        size: [0.467, 0.121, 0.11],
      })
    }
  }
  for (const s of [-1, 1]) {
    f(g, 'rod', { colour: oak, at: [s * 0.875, 1.15, 2.55], size: [0.069, 2.3, 0.069] })
    f(g, 'rod', { colour: straw, at: [s * 0.875, 1.68, 2.71], size: [0.123, 0.305, 0.123] })
    for (const y of [1.5, 1.86])
      f(g, 'rod', { colour: oak, at: [s * 0.875, y, 2.71], size: [0.147, 0.05, 0.147] })
  }
  addWindowFrames()
  function addWindowFrames() {
    for (let j = 0; j < 16; j++) {
      const a = (j * pi) / 8,
        part = group(g, 'Travée')
      part.rotation.y = a
      line(part, oak, { from: [0.49, 0.21, 2.36], to: [0.49, 2.14, 2.36], radius: 0.067 })
      if (j > 1 && j < 15 && j % 2 === 0) {
        f(part, 'oval', { colour: oak, at: [0, 1.21, 2.43], size: [0.384, 0.537, 0.073] })
        f(part, 'oval', { colour: dark, at: [0, 1.21, 2.47], size: [0.307, 0.455, 0.082] })
        f(part, 'box', { colour: straw, at: [0, 1.21, 2.56], size: [0.634, 0.06, 0.04] })
        f(part, 'box', { colour: straw, at: [0, 1.21, 2.56], size: [0.055, 0.87, 0.04] })
      }
      const pts: XYZ[] = []
      for (let k = 0; k <= 25; k++) {
        const angle = k * 0.31,
          r = 0.456 * (1 - k / 28),
          u = r * Math.cos(angle),
          v = 0.91 + r * Math.sin(angle)
        pts.push([u, 2 + v, 2.72 * Math.sqrt(1 - (v / 2.21) ** 2 - (u / 2.69) ** 2)])
      }
      arc(part, straw, { path: pts, radius: 0.035 })
    }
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
    arc(g, c, { path: pts, radius: 0.058 })
  }
  f(g, 'rod', { colour: oak, at: [0, 4.12, 0], size: [0.4, 0.35, 0.4] })
  f(g, 'tip', { colour: roof, at: [0, 4.52, 0], size: [0.56, 0.58, 0.56] })
  f(g, 'oval', { colour: straw, at: [0, 4.87, 0], size: [0.115, 0.145, 0.115] })
  f(g, 'box', { colour: oak, at: [0, 1, 2.51], size: [1.38, 2, 0.19] })
  f(g, 'oval', { colour: oak, at: [0, 1.96, 2.51], size: [0.694, 0.675, 0.109] })
  for (let j = -3; j <= 3; j++) {
    const h = 1.94 + Math.sqrt(0.34 - (j * 0.161) ** 2)
    f(g, 'box', {
      colour: j % 2 ? trim : 0x724532,
      at: [j * 0.161, h / 2, 2.615],
      size: [0.15, h, 0.056],
    })
  }
  f(g, 'oval', { colour: straw, at: [0.37, 1.01, 2.69], size: [0.062, 0.07, 0.07] })
  for (let j = 0; j < 2; j++)
    f(g, 'box', {
      colour: 0xad936d,
      at: [0, 0.07 + j * 0.105, 2.97 - j * 0.22],
      size: [1.91 - j * 0.21, 0.143, 0.53],
    })
}
export const homes = [
  [-1, -5, 1.21, 0.11, 0x476762],
  [-7.42, 0.01, 0.91, 1.05, 0x915c48],
  [6, -3.8, 0.87, -0.68, 0x917349],
  [4, -11, 0.82, -0.4, 0x498379],
] as const
export function villageHomes(land: Parent) {
  for (const [x, z, size, yaw, roof] of homes)
    home(land, [x, z], { size: size, yaw: yaw, roof: roof })
}

export function study(p: Parent) {
  f(p, 'rod', { colour: 0xb37e50, at: [0, -0.1, 0], size: [5.4, 0.2, 5.4] })
  addWallPanels()
  function addWallPanels() {
    for (let i = -6; i <= 6; i++) {
      const a = (i * pi) / 12,
        g = group(p, 'Panneau')
      g.rotation.y = a
      f(g, 'box', { colour: 0xbb996c, at: [0, 2.7, -5], size: [1.34, 5.4, 0.15] })
      f(g, 'box', { colour: oak, at: [0.65, 2.69, -4.88], size: [0.125, 5.4, 0.18] })
      for (const y of [0.23, 1, 3.98, 4.36])
        f(g, 'box', { colour: oak, at: [0, y, -4.88], size: [1.33, 0.102, 0.136] })
      if (Math.abs(i) === 3 || Math.abs(i) === 4) {
        f(g, 'box', { colour: dark, at: [0, 2.48, -4.86], size: [1.19, 2.7, 0.1] })
        f(g, 'box', { colour: 0xffe6a3, at: [0, 2.48, -4.77], size: [1.05, 2.52, 0.1] })
        for (const h of [1.73, 2.46, 3.19])
          f(g, 'box', { colour: oak, at: [0, h, -4.68], size: [1.19, 0.047, 0.1] })
        f(g, 'box', { colour: oak, at: [0, 2.48, -4.68], size: [0.06, 2.7, 0.1] })
      } else {
        for (const s of [-1, 1]) {
          const path: XYZ[] = []
          for (let j = 0; j < 32; j++) {
            const r = 0.49 - j * 0.014
            path.push([r * Math.cos(j * 0.27), 2.48 + s * (0.54 + r * Math.sin(j * 0.27)), -4.79])
          }
          arc(g, trim, { path: path, radius: 0.04 })
        }
      }
    }
  }

  for (const [r, c] of [
    [2.8, 0x773c35],
    [2.65, straw],
    [2.59, 0x376464],
    [2.45, 0x254545],
  ])
    f(p, 'rod', { colour: c, at: [0, 0.04 + (2.8 - r) * 0.08, 0], size: [r, 0.032, r] })
  f(p, 'box', { colour: oak, at: [0, 0.815, -0.85], size: [3.38, 0.162, 1.28] })
  f(p, 'box', { colour: straw, at: [0, 0.764, -0.85], size: [3.39, 0.033, 1.29] })
  for (const s of [-1, 1])
    for (const z of [-1.34, -0.39])
      f(p, 'cone', { colour: oak, at: [s * 1.37, 0.4, z], size: [0.134, 0.8, 0.134] })
  for (let i = 0; i < 5; i++)
    f(p, 'box', {
      colour: i % 2 ? trim : dark,
      at: [-1, 0.951 + i * 0.108, -0.92],
      size: [0.574, 0.103, 0.42],
    }).rotation.y = i * 0.16
  f(p, 'box', { colour: 0xffefcb, at: [0, 0.906, -0.87], size: [0.74, 0.018, 0.5] })
  f(p, 'oval', { colour: 0x39695e, at: [1.16, 1.026, -0.76], size: [0.116, 0.14, 0.116] })
  f(p, 'rod', { colour: oak, at: [1.16, 1.19, -0.76], size: [0.052, 0.095, 0.052] })
}
