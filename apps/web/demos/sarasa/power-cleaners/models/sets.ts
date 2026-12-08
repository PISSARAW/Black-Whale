import * as T from 'three'
import {
  box,
  brass,
  cable,
  group,
  ink,
  ivory,
  mesh,
  oval,
  panel,
  steel,
  torus,
  tube,
} from './geometry'

const iron = 0x555a64
const brick = 0x886354
const navy = 0x344354
const ochre = 0xba8851

function bolts(parent: T.Object3D, x: number, y: number, z: number) {
  for (const s of [-1, 1])
    oval(parent, 'rivet', [0.052, 0.052, 0.022], [x + s * 0.117, y, z], steel, 0.46)
}

export function gantry() {
  const root = group('gantry-module')
  box(root, 'bridge-threshold', [8.9, 0.26, 3.8], [0, 2.77, 0], iron, 0.045, 0.36)
  for (let i = 0; i < 16; i++) {
    box(
      root,
      'deck-plate',
      [0.48, 0.088, 3.58],
      [i * 0.55 - 4.1, 2.92, 0],
      i % 3 === 0 ? navy : iron,
      0.016,
      0.3,
    )
  }
  for (const z of [-1.76, 1.76]) {
    box(root, 'longeron', [9.16, 0.41, 0.13], [0, 2.69, z], navy, 0.03, 0.43)
    tube(root, 'guardrail-top', [-4.5, 3.94, z], [4.5, 3.94, z], 0.05, 0.05, ochre)
    tube(root, 'guardrail-mid', [-4.5, 3.52, z], [4.5, 3.52, z], 0.035, 0.035, iron)
    for (let i = 0; i < 9; i++) {
      const x = i * 1.08 - 4.32
      tube(root, 'guardrail-upright', [x, 2.92, z], [x, 3.95, z], 0.047, 0.047, iron)
      if (i < 8)
        tube(root, 'under-deck-truss', [x, 2.64, z], [x + 1.08, 1.74, z], 0.043, 0.043, iron, 4)
      bolts(root, x, 2.69, z + 0.07)
    }
    for (const x of [-3.35, 3.35]) {
      box(root, 'gantry-leg', [0.316, 2.7, 0.31], [x, 1.34, z], navy, 0.037, 0.39)
      box(root, 'gantry-foot', [0.62, 0.18, 0.61], [x, 0.14, z], brick, 0.04, 0.22)
      tube(
        root,
        'cross-brace',
        [x, 0.15, z],
        [x > 0 ? 0.77 : -0.77, 2.68, z],
        0.077,
        0.077,
        iron,
        4,
      )
    }
  }
  return root
}

export function repairs() {
  const root = group('repair-shop-module')
  box(root, 'raised-slab', [5.3, 0.2, 4.0], [0, 0.1, 0], 0x7b6d65, 0.035)
  box(root, 'corrugated-back-wall', [5.18, 3.33, 0.16], [0, 1.78, -1.89], navy, 0.028)
  for (let i = 0; i < 28; i++)
    box(
      root,
      'wall-corrugation',
      [0.066, 3.31, 0.1],
      [i * 0.18 - 2.46, 1.79, -1.765],
      i % 5 === 0 ? ochre : iron,
      0.015,
      0.29,
    )
  box(root, 'lintel', [5.45, 0.23, 0.26], [0, 3.39, -1.54], brick, 0.04, 0.35)
  for (const x of [-2.4, 2.4])
    box(root, 'bay-post', [0.18, 3.38, 0.22], [x, 1.85, -1.51], ochre, 0.03, 0.3)
  box(root, 'workbench-top', [2.15, 0.16, 0.76], [-0.78, 1.03, -1.04], ochre, 0.043)
  for (const x of [-1.72, 0.13])
    for (const z of [-1.35, -0.73])
      box(root, 'workbench-leg', [0.126, 0.83, 0.126], [x, 0.574, z], iron, 0.025)
  for (let n = 0; n < 3; n++) {
    box(root, 'shelf', [1.21, 0.085, 0.48], [1.68, 0.78 + n * 0.7, -1.47], ochre, 0.022)
    for (const x of [1.12, 2.24])
      box(root, 'shelf-brace', [0.104, 0.42, 0.33], [x, 0.55 + n * 0.7, -1.52], iron, 0.016)
    for (let i = 0; i < 3; i++)
      box(
        root,
        'salvaged-electronics',
        [0.24, 0.18, 0.29],
        [1.26 + i * 0.37, 0.92 + n * 0.7, -1.43],
        (n + i) % 2 ? brick : navy,
        0.027,
        0.23,
      )
  }
  cable(
    root,
    'work-lamp-stem',
    [
      [-1.42, 1.11, -1.1],
      [-1.42, 1.6, -1.1],
      [-1.02, 1.92, -1.08],
      [-0.83, 1.82, -0.94],
    ],
    0.024,
    iron,
  )
  tube(root, 'work-lamp-shade', [-0.83, 1.86, -0.94], [-0.83, 1.68, -0.94], 0.043, 0.17, ochre)
  return root
}

export function market() {
  const root = group('market-module')
  box(root, 'pavement', [4.8, 0.17, 4.2], [0, 0.087, 0], 0x807367, 0.035)
  box(root, 'market-front', [4.56, 3.86, 0.24], [0, 1.99, -1.96], brick, 0.033)
  box(root, 'stall-opening', [3.65, 2.64, 0.1], [0, 1.44, -1.8], 0x3c393d, 0.032)
  box(root, 'counter', [3.82, 0.16, 0.92], [0, 1.07, -1.49], ochre, 0.043)
  for (const x of [-1.88, 1.88])
    tube(root, 'awning-stay', [x, 3.26, -1.79], [x, 2.69, -0.45], 0.04, 0.04, steel)
  for (let i = 0; i < 10; i++) {
    const strip = box(
      root,
      'awning-cloth',
      [0.39, 0.075, 1.42],
      [(i - 4.5) * 0.381, 2.96, -1.1],
      i % 2 ? 0xa7504d : ivory,
      0.027,
    )
    strip.rotation.x = 0.395
  }
  for (const [x, z] of [
    [-1.42, -0.557],
    [-1.48, -0.02],
    [1.23, -0.27],
  ]) {
    box(root, 'produce-crate', [0.71, 0.42, 0.55], [x, 0.34, z], ochre, 0.037)
    for (const sign of [-1, 1])
      box(
        root,
        'crate-brace',
        [0.67, 0.059, 0.046],
        [x, 0.4 + sign * 0.073, z + 0.282],
        brick,
        0.018,
      )
    for (let n = 0; n < 4; n++)
      oval(
        root,
        'produce',
        [0.11, 0.105, 0.099],
        [x - 0.23 + n * 0.15, 0.561, z],
        n % 2 ? 0xb85d41 : 0x9a953c,
      )
  }
  return root
}

export function channel() {
  const root = group('flood-channel-module')
  const base = box(root, 'water-bed', [9.0, 0.07, 10.2], [0, 0.055, 0], 0x284b5b, 0.03, 0.49)
  base.material.roughness = 0.3
  for (const s of [-1, 1]) {
    const wall = box(
      root,
      'sloped-retaining-wall',
      [2.3, 0.43, 10.4],
      [s * 4.04, 0.96, 0],
      0x796c67,
      0.05,
    )
    wall.rotation.z = s * 0.61
    box(root, 'walkway', [0.85, 0.29, 10.45], [s * 5.15, 1.7, 0], iron, 0.038, 0.18)
    for (let i = 0; i < 10; i++) {
      const z = i * 1.02 - 4.59
      box(root, 'buttress', [0.33, 1.1, 0.2], [s * 4.9, 1.16, z], navy, 0.032, 0.17)
      tube(root, 'path-railing-post', [s * 4.86, 1.71, z], [s * 4.86, 2.47, z], 0.037, 0.037, ochre)
    }
    tube(root, 'path-railing', [s * 4.86, 2.46, -5.17], [s * 4.86, 2.46, 5.17], 0.047, 0.047, ochre)
  }
  for (let i = 0; i < 11; i++) {
    const streak = oval(
      root,
      'painted-surface-ripple',
      [0.12, 0.014, 1 + i * 0.086],
      [(i % 5) * 1.3 - 2.45, 0.099, i * 0.68 - 3.71],
      i % 2 ? 0x477779 : 0x375d6d,
      0.1,
    )
    streak.rotation.y = ((i % 3) - 1) * 0.18
  }
  return root
}

export function debris() {
  const root = group('scrap-debris-kit')
  const colors = [navy, brick, ochre, 0x646e6a, iron]
  for (let i = 0; i < 12; i++) {
    const x = ((i % 4) - 1.5) * 1.12
    const z = (Math.floor(i / 4) - 1) * 1.03
    const base = group(`debris-piece-${i + 1}`, root, [x, 0.24, z])
    base.rotation.set(((i % 3) - 1) * 0.35, i * 0.77, ((i % 4) - 1.5) * 0.12)
    if (i % 4 === 0) {
      const hoop = torus(base, 'discarded-tire', 0.34, 0.1, [0, 0, 0], ink, 0.09)
      hoop.rotation.x = 0.68
      torus(base, 'inner-rim', 0.28, 0.031, [0, 0, 0.032], steel, 0.5)
    } else if (i % 4 === 1) {
      panel(
        base,
        'broken-hull',
        [
          [-0.44, -0.14],
          [-0.28, 0.17],
          [-0.08, 0.12],
          [0.36, 0.34],
          [0.51, 0.06],
          [0.24, -0.26],
        ],
        0.058,
        colors[i % 5],
        [0, 0, 0],
        0.014,
      )
      for (let j = 0; j < 3; j++) bolts(base, -0.25 + j * 0.21, -0.055, 0.079)
    } else if (i % 4 === 2) {
      box(base, 'relay-housing', [0.62, 0.43, 0.58], [0, 0, 0], colors[i % 5], 0.048, 0.34)
      box(base, 'service-grille', [0.43, 0.3, 0.043], [0, 0, 0.298], ink, 0.032, 0.25)
      for (let j = 0; j < 4; j++)
        box(
          base,
          'chassis-fin',
          [0.38, 0.027, 0.036],
          [0, j * 0.06 - 0.082, 0.319],
          steel,
          0.009,
          0.43,
        )
    } else {
      cable(
        base,
        'collapsed-tube',
        [
          [-0.37, -0.08, -0.13],
          [-0.16, 0.17, 0.12],
          [0.05, 0.06, 0.2],
          [0.29, -0.1, 0.11],
          [0.31, -0.23, -0.15],
        ],
        0.061,
        colors[i % 5],
      )
    }
  }
  return root
}

export function tap() {
  const root = group('market-water-tap')
  tube(root, 'main-riser', [0, -0.7, 0], [0, 0.35, 0], 0.096, 0.092, iron)
  tube(root, 'collar', [0, -0.065, 0], [0, 0.058, 0], 0.138, 0.134, brass, 8)
  cable(
    root,
    'spout',
    [
      [0, 0.31, 0],
      [0, 0.48, 0],
      [0, 0.53, 0.19],
      [0, 0.49, 0.33],
      [0, 0.339, 0.36],
    ],
    0.052,
    steel,
  )
  const handle = group('tap-valve', root, [0, 0.494, 0.135])
  tube(handle, 'stem', [0, 0, 0], [0, 0.16, 0], 0.029, 0.026, brass)
  const ring = torus(handle, 'valve-wheel', 0.105, 0.019, [0, 0.15, 0], brick, 0.39)
  ring.rotation.x = Math.PI / 2
  for (const x of [-0.059, 0.059])
    tube(handle, 'spoke', [0, 0.15, 0], [x, 0.15, 0.07], 0.012, 0.012, brass)
  return root
}

export function playBall() {
  const root = group('market-play-ball')
  oval(root, 'stitched-ball', [0.15, 0.15, 0.15], [0, 0, 0], 0xa37e59, 0.04)
  for (let i = 0; i < 3; i++) {
    const seam = torus(root, 'stitched-seam', 0.147, 0.003, [0, 0, 0], 0x615044, 0.03)
    seam.rotation.set(0.51 + i * 0.94, i * 1.07, 0)
  }
  return root
}

export function dog() {
  const root = group('stray-dog')
  const coat = 0x9c7658
  const body = group('spine', root, [0, 0.43, 0])
  oval(body, 'ribcage', [0.2, 0.21, 0.38], [0, 0, 0], coat)
  oval(body, 'breast', [0.19, 0.25, 0.23], [0, -0.01, 0.22], ivory)
  oval(body, 'back-saddle', [0.198, 0.138, 0.3], [0, 0.083, -0.065], 0x765540)
  const head = group('head', body, [0, 0.18, 0.4])
  oval(head, 'skull', [0.151, 0.155, 0.16], [0, 0, 0], coat)
  oval(head, 'muzzle', [0.114, 0.087, 0.133], [0, -0.05, 0.137], ivory)
  oval(head, 'nose', [0.067, 0.054, 0.038], [0, -0.022, 0.244], ink)
  for (const s of [-1, 1]) {
    const ear = oval(head, 'ear', [0.067, 0.152, 0.073], [s * 0.121, 0.018, -0.015], 0x624b3e)
    ear.rotation.z = s * 0.29
    oval(head, 'eye', [0.024, 0.027, 0.013], [s * 0.073, 0.026, 0.13], ink)
    for (const z of [-0.24, 0.24]) {
      const leg = group(z < 0 ? 'rear-leg' : 'front-leg', body, [s * 0.125, -0.08, z])
      tube(leg, 'leg', [0, 0, 0], [0, -0.32, -0.02], 0.068, 0.039, coat)
      oval(leg, 'paw', [0.068, 0.039, 0.096], [0, -0.328, 0.023], ivory)
    }
  }
  const tail = group('tail', body, [0, 0.09, -0.326])
  cable(
    tail,
    'tail-shape',
    [
      [0, 0, 0],
      [0, 0.065, -0.14],
      [0.04, 0.215, -0.33],
      [0.093, 0.326, -0.38],
    ],
    0.036,
    coat,
  )
  return root
}

export function waterBowl() {
  const root = group('dog-water-bowl')
  const ring = [
    new T.Vector2(0, 0),
    new T.Vector2(0.143, 0),
    new T.Vector2(0.198, 0.09),
    new T.Vector2(0.193, 0.097),
    new T.Vector2(0.177, 0.093),
    new T.Vector2(0.129, 0.021),
    new T.Vector2(0, 0.021),
  ]
  mesh(root, 'enamel-bowl', new T.LatheGeometry(ring, 32), 0x6a8da4, [0, 0, 0], 0.21)
  const surface = tube(
    root,
    'water-surface',
    [0, 0.065, 0],
    [0, 0.071, 0],
    0.167,
    0.167,
    0x668faa,
    32,
  )
  surface.material = surface.material.clone()
  surface.material.roughness = 0.13
  return root
}
