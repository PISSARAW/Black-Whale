import type * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function build(): THREE.Group {
  const { root, box, tube, ovoid } = atlasKit()
  root.name = 'Studio photo des souvenirs · maquette conceptuelle'

  const base = '#253b42'
  const bronze = '#be8c59'
  const paper = '#f2e7cb'
  const ink = '#25383e'
  const jacket = '#326f73'
  const scarf = '#b95e42'
  const skin = '#cf9d78'

  box(base, [7.6, 0.3, 4.5], [0, -0.15, 0])
  box('#c1aca0', [7.6, 0.08, 4.5], [0, 0.04, 0])
  box(bronze, [7.45, 0.05, 0.04], [0, -0.12, 2.26])
  box('#897d79', [0.026, 0.006, 4.5], [-0.91, 0.083, 0])

  // La silhouette et les tirages partagent le même foulard.
  tube({
    color: '#6a827d',
    top: 1.05,
    bottom: 1.05,
    height: 0.12,
    at: [-2.27, 0.14, 0.4],
    sides: 36,
  })
  tube({
    color: '#abb5a2',
    top: 0.92,
    bottom: 0.92,
    height: 0.018,
    at: [-2.27, 0.204, 0.4],
    sides: 36,
  })
  for (const x of [-2.42, -2.12]) {
    ovoid(ink, [0.125, 0.1, 0.21], { at: [x, 0.29, 0.45] })
    ovoid('#52646b', [0.11, 0.39, 0.105], { at: [x, 0.66, 0.4] })
  }
  ovoid(jacket, [0.35, 0.43, 0.18], { at: [-2.27, 1.21, 0.4] })
  for (const side of [-1, 1]) {
    const x = -2.27 + side * 0.32
    ovoid(jacket, [0.09, 0.26, 0.09], { at: [x, 1.18, 0.42] }).rotation.z = side * 0.19
    ovoid(skin, [0.066, 0.09, 0.063], { at: [x + side * 0.05, 0.94, 0.43] })
  }
  ovoid(scarf, [0.19, 0.088, 0.145], { at: [-2.27, 1.57, 0.4] })
  box(scarf, [0.11, 0.28, 0.03], [-2.17, 1.43, 0.551]).rotation.z = 0.18
  ovoid(ink, [0.217, 0.236, 0.19], { at: [-2.27, 1.84, 0.365] })
  ovoid(skin, [0.175, 0.211, 0.155], { at: [-2.27, 1.815, 0.452] })
  ovoid('#828584', [0.19, 0.068, 0.158], { at: [-2.27, 1.999, 0.433] }).rotation.z = -0.14

  // Calendrier et cadran symbolisent le choix de la date et de l’heure.
  box(ink, [2.41, 1.22, 0.11], [-2.22, 1.07, -1.61])
  for (const x of [-3.15, -1.29]) {
    box(ink, [0.09, 0.38, 0.12], [x, 0.27, -1.61])
  }
  box(paper, [0.85, 0.84, 0.042], [-2.77, 1.07, -1.535])
  box(scarf, [0.85, 0.21, 0.035], [-2.77, 1.38, -1.5])
  for (const x of [-3.02, -2.52]) {
    box(bronze, [0.061, 0.16, 0.055], [x, 1.49, -1.485])
  }

  function hangFramedPhotographs() {
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        box(
          row === 1 && column === 2 ? scarf : '#9a9685',
          [0.091, 0.088, 0.024],
          [-3.04 + column * 0.18, 0.81 + row * 0.162, -1.5],
        )
      }
    }
  }
  hangFramedPhotographs()
  tube({
    color: bronze,
    top: 0.442,
    bottom: 0.442,
    height: 0.057,
    at: [-1.66, 1.07, -1.525],
    sides: 36,
  }).rotation.x = Math.PI / 2
  tube({
    color: paper,
    top: 0.389,
    bottom: 0.389,
    height: 0.019,
    at: [-1.66, 1.07, -1.491],
    sides: 36,
  }).rotation.x = Math.PI / 2
  for (let hour = 0; hour < 12; hour += 1) {
    const angle = (hour * Math.PI) / 6
    box(
      ink,
      [0.022, 0.063, 0.018],
      [-1.66 + Math.sin(angle) * 0.32, 1.07 + Math.cos(angle) * 0.32, -1.47],
    ).rotation.z = -angle
  }
  box(ink, [0.039, 0.23, 0.022], [-1.603, 1.16, -1.456]).rotation.z = -0.6
  box(ink, [0.22, 0.033, 0.025], [-1.75, 1.045, -1.45]).rotation.z = 0.27

  function portrait({
    x,
    y,
    z,
    scale,
    tint,
    tilt,
  }: {
    x: number
    y: number
    z: number
    scale: number
    tint: string
    tilt: number
  }) {
    box(paper, [1.32 * scale, 1.59 * scale, 0.065], [x, y, z])
    box(tint, [1.12 * scale, 1.14 * scale, 0.016], [x, y + 0.105 * scale, z + 0.04])
    ovoid(jacket, [0.42 * scale, 0.22 * scale, 0.033], { at: [x, y - 0.24 * scale, z + 0.058] })
    ovoid(scarf, [0.19 * scale, 0.076 * scale, 0.025], { at: [x, y - 0.115 * scale, z + 0.084] })
    const headX = x + tilt * 0.16 * scale
    ovoid(ink, [0.24 * scale, 0.305 * scale, 0.026], {
      at: [headX, y + 0.207 * scale, z + 0.067],
    }).rotation.z = tilt
    ovoid(skin, [0.182 * scale, 0.235 * scale, 0.028], {
      at: [headX, y + 0.176 * scale, z + 0.09],
    }).rotation.z = tilt
    ovoid(ink, [0.21 * scale, 0.077 * scale, 0.023], {
      at: [headX, y + 0.361 * scale, z + 0.112],
    }).rotation.z = tilt - 0.12
  }

  box(ink, [3.23, 3.32, 0.16], [1.49, 1.74, -1.59])
  box(bronze, [3.05, 3.13, 0.06], [1.49, 1.74, -1.486])
  portrait({ x: 1.49, y: 1.74, z: -1.423, scale: 1.86, tint: '#bca887', tilt: -0.09 })

  // Trois tirages voisins montrent les prises successives du même portrait.
  box(base, [3.92, 0.12, 0.52], [1.42, 0.14, 0.78])
  box(ink, [3.82, 1.34, 0.12], [1.42, 0.87, 0.63])
  for (const [x, tint, tilt] of [
    [0.25, '#bca887', -0.18],
    [1.42, '#c7b694', 0],
    [2.59, '#bca887', 0.19],
  ] as const) {
    portrait({ x, y: 0.87, z: 0.726, scale: 0.74, tint, tilt })
  }

  return root
}
