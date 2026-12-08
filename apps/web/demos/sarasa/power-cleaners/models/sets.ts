import * as T from 'three'
import { box, brass, cable, group, ink, ivory, oval, panel, steel, torus, tube } from './geometry'

export { dog, playBall, waterBowl } from './neighborhood-props'

const iron = 0x555a64

const brick = 0x886354

const navy = 0x344354

const ochre = 0xba8851

function bolts(parent: T.Object3D, x: number, { y, z }: { y: number; z: number }) {
  for (const s of [-1, 1])
    oval(parent, 'rivet', {
      radii: [0.052, 0.052, 0.022],
      at: [x + s * 0.117, y, z],
      color: steel,
      metal: 0.46,
    })
}

export function gantry() {
  const root = group('gantry-module')
  box(root, 'bridge-threshold', {
    size: [8.9, 0.26, 3.8],
    at: [0, 2.77, 0],
    color: iron,
    radius: 0.045,
    metal: 0.36,
  })
  for (let i = 0; i < 16; i++) {
    box(root, 'deck-plate', {
      size: [0.48, 0.088, 3.58],
      at: [i * 0.55 - 4.1, 2.92, 0],
      color: i % 3 === 0 ? navy : iron,
      radius: 0.016,
      metal: 0.3,
    })
  }
  for (const z of [-1.76, 1.76]) {
    box(root, 'longeron', {
      size: [9.16, 0.41, 0.13],
      at: [0, 2.69, z],
      color: navy,
      radius: 0.03,
      metal: 0.43,
    })
    tube(root, 'guardrail-top', {
      a: [-4.5, 3.94, z],
      b: [4.5, 3.94, z],
      ra: 0.05,
      rb: 0.05,
      color: ochre,
    })
    tube(root, 'guardrail-mid', {
      a: [-4.5, 3.52, z],
      b: [4.5, 3.52, z],
      ra: 0.035,
      rb: 0.035,
      color: iron,
    })
    for (let i = 0; i < 9; i++) {
      const x = i * 1.08 - 4.32
      tube(root, 'guardrail-upright', {
        a: [x, 2.92, z],
        b: [x, 3.95, z],
        ra: 0.047,
        rb: 0.047,
        color: iron,
      })
      if (i < 8)
        tube(root, 'under-deck-truss', {
          a: [x, 2.64, z],
          b: [x + 1.08, 1.74, z],
          ra: 0.043,
          rb: 0.043,
          color: iron,
          sides: 4,
        })
      bolts(root, x, { y: 2.69, z: z + 0.07 })
    }
    for (const x of [-3.35, 3.35]) {
      box(root, 'gantry-leg', {
        size: [0.316, 2.7, 0.31],
        at: [x, 1.34, z],
        color: navy,
        radius: 0.037,
        metal: 0.39,
      })
      box(root, 'gantry-foot', {
        size: [0.62, 0.18, 0.61],
        at: [x, 0.14, z],
        color: brick,
        radius: 0.04,
        metal: 0.22,
      })
      tube(root, 'cross-brace', {
        a: [x, 0.15, z],
        b: [x > 0 ? 0.77 : -0.77, 2.68, z],
        ra: 0.077,
        rb: 0.077,
        color: iron,
        sides: 4,
      })
    }
  }
  return root
}

export function repairs() {
  const root = group('repair-shop-module')
  box(root, 'raised-slab', {
    size: [5.3, 0.2, 4.0],
    at: [0, 0.1, 0],
    color: 0x7b6d65,
    radius: 0.035,
  })
  box(root, 'corrugated-back-wall', {
    size: [5.18, 3.33, 0.16],
    at: [0, 1.78, -1.89],
    color: navy,
    radius: 0.028,
  })
  for (let i = 0; i < 28; i++)
    box(root, 'wall-corrugation', {
      size: [0.066, 3.31, 0.1],
      at: [i * 0.18 - 2.46, 1.79, -1.765],
      color: i % 5 === 0 ? ochre : iron,
      radius: 0.015,
      metal: 0.29,
    })
  box(root, 'lintel', {
    size: [5.45, 0.23, 0.26],
    at: [0, 3.39, -1.54],
    color: brick,
    radius: 0.04,
    metal: 0.35,
  })
  for (const x of [-2.4, 2.4])
    box(root, 'bay-post', {
      size: [0.18, 3.38, 0.22],
      at: [x, 1.85, -1.51],
      color: ochre,
      radius: 0.03,
      metal: 0.3,
    })
  box(root, 'workbench-top', {
    size: [2.15, 0.16, 0.76],
    at: [-0.78, 1.03, -1.04],
    color: ochre,
    radius: 0.043,
  })
  for (const x of [-1.72, 0.13])
    for (const z of [-1.35, -0.73])
      box(root, 'workbench-leg', {
        size: [0.126, 0.83, 0.126],
        at: [x, 0.574, z],
        color: iron,
        radius: 0.025,
      })
  for (let n = 0; n < 3; n++) {
    box(root, 'shelf', {
      size: [1.21, 0.085, 0.48],
      at: [1.68, 0.78 + n * 0.7, -1.47],
      color: ochre,
      radius: 0.022,
    })
    for (const x of [1.12, 2.24])
      box(root, 'shelf-brace', {
        size: [0.104, 0.42, 0.33],
        at: [x, 0.55 + n * 0.7, -1.52],
        color: iron,
        radius: 0.016,
      })
    for (let i = 0; i < 3; i++)
      box(root, 'salvaged-electronics', {
        size: [0.24, 0.18, 0.29],
        at: [1.26 + i * 0.37, 0.92 + n * 0.7, -1.43],
        color: (n + i) % 2 ? brick : navy,
        radius: 0.027,
        metal: 0.23,
      })
  }
  cable(root, 'work-lamp-stem', {
    points: [
      [-1.42, 1.11, -1.1],
      [-1.42, 1.6, -1.1],
      [-1.02, 1.92, -1.08],
      [-0.83, 1.82, -0.94],
    ],
    radius: 0.024,
    color: iron,
  })
  tube(root, 'work-lamp-shade', {
    a: [-0.83, 1.86, -0.94],
    b: [-0.83, 1.68, -0.94],
    ra: 0.043,
    rb: 0.17,
    color: ochre,
  })
  return root
}

export function market() {
  const root = group('market-module')
  box(root, 'pavement', {
    size: [4.8, 0.17, 4.2],
    at: [0, 0.087, 0],
    color: 0x807367,
    radius: 0.035,
  })
  box(root, 'market-front', {
    size: [4.56, 3.86, 0.24],
    at: [0, 1.99, -1.96],
    color: brick,
    radius: 0.033,
  })
  box(root, 'stall-opening', {
    size: [3.65, 2.64, 0.1],
    at: [0, 1.44, -1.8],
    color: 0x3c393d,
    radius: 0.032,
  })
  box(root, 'counter', {
    size: [3.82, 0.16, 0.92],
    at: [0, 1.07, -1.49],
    color: ochre,
    radius: 0.043,
  })
  for (const x of [-1.88, 1.88])
    tube(root, 'awning-stay', {
      a: [x, 3.26, -1.79],
      b: [x, 2.69, -0.45],
      ra: 0.04,
      rb: 0.04,
      color: steel,
    })
  for (let i = 0; i < 10; i++) {
    const strip = box(root, 'awning-cloth', {
      size: [0.39, 0.075, 1.42],
      at: [(i - 4.5) * 0.381, 2.96, -1.1],
      color: i % 2 ? 0xa7504d : ivory,
      radius: 0.027,
    })
    strip.rotation.x = 0.395
  }
  for (const [x, z] of [
    [-1.42, -0.557],
    [-1.48, -0.02],
    [1.23, -0.27],
  ]) {
    box(root, 'produce-crate', {
      size: [0.71, 0.42, 0.55],
      at: [x, 0.34, z],
      color: ochre,
      radius: 0.037,
    })
    for (const sign of [-1, 1])
      box(root, 'crate-brace', {
        size: [0.67, 0.059, 0.046],
        at: [x, 0.4 + sign * 0.073, z + 0.282],
        color: brick,
        radius: 0.018,
      })
    for (let n = 0; n < 4; n++)
      oval(root, 'produce', {
        radii: [0.11, 0.105, 0.099],
        at: [x - 0.23 + n * 0.15, 0.561, z],
        color: n % 2 ? 0xb85d41 : 0x9a953c,
      })
  }
  return root
}

export function channel() {
  const root = group('flood-channel-module')
  const base = box(root, 'water-bed', {
    size: [9.0, 0.07, 10.2],
    at: [0, 0.055, 0],
    color: 0x284b5b,
    radius: 0.03,
    metal: 0.49,
  })
  base.material.roughness = 0.3
  for (const s of [-1, 1]) {
    const wall = box(root, 'sloped-retaining-wall', {
      size: [2.3, 0.43, 10.4],
      at: [s * 4.04, 0.96, 0],
      color: 0x796c67,
      radius: 0.05,
    })
    wall.rotation.z = s * 0.61
    box(root, 'walkway', {
      size: [0.85, 0.29, 10.45],
      at: [s * 5.15, 1.7, 0],
      color: iron,
      radius: 0.038,
      metal: 0.18,
    })
    for (let i = 0; i < 10; i++) {
      const z = i * 1.02 - 4.59
      box(root, 'buttress', {
        size: [0.33, 1.1, 0.2],
        at: [s * 4.9, 1.16, z],
        color: navy,
        radius: 0.032,
        metal: 0.17,
      })
      tube(root, 'path-railing-post', {
        a: [s * 4.86, 1.71, z],
        b: [s * 4.86, 2.47, z],
        ra: 0.037,
        rb: 0.037,
        color: ochre,
      })
    }
    tube(root, 'path-railing', {
      a: [s * 4.86, 2.46, -5.17],
      b: [s * 4.86, 2.46, 5.17],
      ra: 0.047,
      rb: 0.047,
      color: ochre,
    })
  }
  for (let i = 0; i < 11; i++) {
    const streak = oval(root, 'painted-surface-ripple', {
      radii: [0.12, 0.014, 1 + i * 0.086],
      at: [(i % 5) * 1.3 - 2.45, 0.099, i * 0.68 - 3.71],
      color: i % 2 ? 0x477779 : 0x375d6d,
      metal: 0.1,
    })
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
      const hoop = torus(base, 'discarded-tire', {
        major: 0.34,
        minor: 0.1,
        at: [0, 0, 0],
        color: ink,
        metal: 0.09,
      })
      hoop.rotation.x = 0.68
      torus(base, 'inner-rim', {
        major: 0.28,
        minor: 0.031,
        at: [0, 0, 0.032],
        color: steel,
        metal: 0.5,
      })
    } else if (i % 4 === 1) {
      panel(base, 'broken-hull', {
        points: [
          [-0.44, -0.14],
          [-0.28, 0.17],
          [-0.08, 0.12],
          [0.36, 0.34],
          [0.51, 0.06],
          [0.24, -0.26],
        ],
        depth: 0.058,
        color: colors[i % 5],
        at: [0, 0, 0],
        bevel: 0.014,
      })
      for (let j = 0; j < 3; j++) bolts(base, -0.25 + j * 0.21, { y: -0.055, z: 0.079 })
    } else if (i % 4 === 2) {
      box(base, 'relay-housing', {
        size: [0.62, 0.43, 0.58],
        at: [0, 0, 0],
        color: colors[i % 5],
        radius: 0.048,
        metal: 0.34,
      })
      box(base, 'service-grille', {
        size: [0.43, 0.3, 0.043],
        at: [0, 0, 0.298],
        color: ink,
        radius: 0.032,
        metal: 0.25,
      })
      for (let j = 0; j < 4; j++)
        box(base, 'chassis-fin', {
          size: [0.38, 0.027, 0.036],
          at: [0, j * 0.06 - 0.082, 0.319],
          color: steel,
          radius: 0.009,
          metal: 0.43,
        })
    } else {
      cable(base, 'collapsed-tube', {
        points: [
          [-0.37, -0.08, -0.13],
          [-0.16, 0.17, 0.12],
          [0.05, 0.06, 0.2],
          [0.29, -0.1, 0.11],
          [0.31, -0.23, -0.15],
        ],
        radius: 0.061,
        color: colors[i % 5],
      })
    }
  }
  return root
}

export function tap() {
  const root = group('market-water-tap')
  tube(root, 'main-riser', { a: [0, -0.7, 0], b: [0, 0.35, 0], ra: 0.096, rb: 0.092, color: iron })
  tube(root, 'collar', {
    a: [0, -0.065, 0],
    b: [0, 0.058, 0],
    ra: 0.138,
    rb: 0.134,
    color: brass,
    sides: 8,
  })
  cable(root, 'spout', {
    points: [
      [0, 0.31, 0],
      [0, 0.48, 0],
      [0, 0.53, 0.19],
      [0, 0.49, 0.33],
      [0, 0.339, 0.36],
    ],
    radius: 0.052,
    color: steel,
  })
  const handle = group('tap-valve', root, [0, 0.494, 0.135])
  tube(handle, 'stem', { a: [0, 0, 0], b: [0, 0.16, 0], ra: 0.029, rb: 0.026, color: brass })
  const ring = torus(handle, 'valve-wheel', {
    major: 0.105,
    minor: 0.019,
    at: [0, 0.15, 0],
    color: brick,
    metal: 0.39,
  })
  ring.rotation.x = Math.PI / 2
  for (const x of [-0.059, 0.059])
    tube(handle, 'spoke', {
      a: [0, 0.15, 0],
      b: [x, 0.15, 0.07],
      ra: 0.012,
      rb: 0.012,
      color: brass,
    })
  return root
}
