import type * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number]

const shell = '#e0e5d6'
const edge = '#8faeaa'
const ink = '#163438'
const inset = '#24494e'
const scan = '#8ae3d8'
const coin = '#eac473'

function stroke(
  { box }: Kit,
  color: string,
  {
    from,
    to,
    z,
    width,
  }: {
    from: Point
    to: Point
    z: number
    width: number
  },
) {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  box(
    color,
    [Math.hypot(dx, dy), width, 0.026],
    [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, z],
  ).rotation.z = Math.atan2(dy, dx)
}

function cabin({ box, tube, ovoid }: Kit) {
  const x = -0.92
  box(inset, [2.83, 3.75, 0.17], [x, 1.98, -0.91])
  box(ink, [2.03, 3.29, 0.035], [x, 1.88, -0.81])
  box(shell, [2.94, 0.31, 1.6], [x, 3.79, -0.24])
  box(edge, [2.61, 0.072, 0.06], [x, 3.77, 0.585])
  box(scan, [1.32, 0.042, 0.065], [x, 3.77, 0.6])

  for (const side of [-1, 1]) {
    const post = x + side * 1.25
    box(shell, [0.33, 3.52, 0.54], [post, 1.9, -0.59])
    box(edge, [0.17, 3.04, 0.065], [post, 1.91, -0.285])
    box(scan, [0.065, 2.74, 0.028], [post, 1.91, -0.24])
    for (const y of [0.56, 1.23, 1.91, 2.58, 3.25]) {
      box(edge, [0.18, 0.028, 0.03], [x + side * 0.83, y, -0.764])
    }
  }

  tube({ color: edge, top: 0.93, bottom: 1.02, height: 0.19, at: [x, 0.215, -0.06], sides: 36 })
  tube({ color: ink, top: 0.81, bottom: 0.81, height: 0.032, at: [x, 0.321, -0.06], sides: 36 })
  for (const side of [-1, 1]) {
    ovoid(scan, [0.125, 0.33, 0.095], { at: [x + side * 0.15, 0.97, -0.58] })
    ovoid(scan, [0.14, 0.06, 0.11], { at: [x + side * 0.15, 0.64, -0.55] })
    ovoid(scan, [0.092, 0.35, 0.083], { at: [x + side * 0.35, 1.86, -0.58] }).rotation.z =
      side * 0.21
  }
  ovoid(scan, [0.32, 0.55, 0.115], { at: [x, 1.71, -0.58] })
  ovoid(scan, [0.213, 0.246, 0.105], { at: [x, 2.57, -0.58] })
  box('#c1f0e2', [1.27, 0.047, 0.032], [x, 1.53, -0.43]).name = 'Bilan du corps entier'
}

function payment(kit: Kit, x: number) {
  const { box, tube } = kit
  box(inset, [1.63, 0.65, 0.085], [x, 1.08, 0.557]).name = 'Paiement · 500 J'
  tube({
    color: coin,
    top: 0.192,
    bottom: 0.192,
    height: 0.035,
    at: [x - 0.51, 1.08, 0.619],
    sides: 24,
  }).rotation.x = Math.PI / 2
  box('#795b30', [0.034, 0.217, 0.02], [x - 0.51, 1.08, 0.642]).rotation.z = -0.36

  const digits: readonly (readonly Point[])[] = [
    [
      [0.15, 0.28],
      [0, 0.28],
      [0, 0.14],
      [0.15, 0.14],
      [0.15, 0],
      [0, 0],
    ],
    [
      [0, 0],
      [0, 0.28],
      [0.15, 0.28],
      [0.15, 0],
      [0, 0],
    ],
    [
      [0, 0],
      [0, 0.28],
      [0.15, 0.28],
      [0.15, 0],
      [0, 0],
    ],
    [
      [0.15, 0.28],
      [0.15, 0.045],
      [0.112, 0],
      [0.038, 0],
      [0, 0.045],
    ],
  ]
  for (const [index, points] of digits.entries()) {
    const left = x - 0.19 + index * 0.23
    for (let point = 1; point < points.length; point += 1) {
      const [x0, y0] = points[point - 1]
      const [x1, y1] = points[point]
      stroke(kit, coin, {
        from: [left + x0, 0.94 + y0],
        to: [left + x1, 0.94 + y1],
        z: 0.615,
        width: 0.029,
      })
    }
  }
}

function results(kit: Kit, x: number) {
  const { box, tube } = kit
  box(ink, [1.83, 1.22, 0.13], [x, 2.5, 0.57]).name = 'Deux résultats possibles'
  for (const [dx, tint, name] of [
    [-0.43, '#a3dec7', 'Aucune anomalie détectée'],
    [0.43, coin, 'Anomalie détectée'],
  ] as const) {
    box(inset, [0.77, 0.94, 0.035], [x + dx, 2.5, 0.652])
    const icon = tube({
      color: tint,
      top: 0.31,
      bottom: 0.31,
      height: 0.035,
      at: [x + dx, 2.52, 0.689],
      sides: 32,
    })
    icon.rotation.x = Math.PI / 2
    icon.name = name
  }

  const check = x - 0.43
  stroke(kit, ink, {
    from: [check - 0.15, 2.52],
    to: [check - 0.045, 2.42],
    z: 0.725,
    width: 0.061,
  })
  stroke(kit, ink, {
    from: [check - 0.055, 2.42],
    to: [check + 0.16, 2.63],
    z: 0.725,
    width: 0.061,
  })
  box(ink, [0.075, 0.205, 0.029], [x + 0.43, 2.581, 0.724])
  box(ink, [0.075, 0.075, 0.029], [x + 0.43, 2.398, 0.724])
}

export function build(): THREE.Group {
  const kit = atlasKit()
  const { root, box } = kit
  root.name = 'Cabine de bilan médical · maquette conceptuelle'

  box(ink, [5.47, 0.26, 3.02], [0, -0.13, 0.12])
  box('#a2b3a7', [5.47, 0.12, 3.02], [0, 0.06, 0.12])
  box(edge, [5.28, 0.048, 0.031], [0, -0.08, 1.636])

  cabin(kit)
  const terminal = 1.46
  box(shell, [2.13, 3.37, 1.16], [terminal, 1.805, -0.07])
  box(edge, [1.93, 0.29, 1.23], [terminal, 0.276, -0.05])
  box(inset, [1.93, 0.098, 0.054], [terminal, 3.23, 0.539])
  payment(kit, terminal)
  results(kit, terminal)

  return root
}
