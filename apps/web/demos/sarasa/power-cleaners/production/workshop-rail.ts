import * as T from 'three'
import { box, brass, cable, group, ivory, oval, steel, torus, tube } from '../models/geometry'
import { beam, cement, iron, navy, rust, slab, teal, type P } from './workshop-geometry'

export function railArc(
  radius = 18,
  start = -1.22,
  { end = 1.22, width = 3.1 }: { end?: number; width?: number },
) {
  const root = group('voie-elevée-courbe')
  const count = 21
  function at(a: number, y: number, offset = 0): P {
    return [Math.sin(a) * (radius + offset), y, Math.cos(a) * (radius + offset) - radius]
  }
  for (let i = 0; i < count; i++) {
    const a = T.MathUtils.lerp(start, end, i / count),
      b = T.MathUtils.lerp(start, end, (i + 1) / count)
    const mid = T.MathUtils.lerp(a, b, 0.5)
    beam(root, 'tablier-segment', {
      a: at(a, 5.25),
      b: at(b, 5.25),
      width,
      color: iron,
      depth: 0.45,
    })
    // Keep the slab horizontal while the rails continue along the curved chord.
    const deck = slab(root, 'dalle-courbe', {
      dimensions: [width, 0.24, radius * (b - a) * 1.025],
      at: at(mid, 5.65),
      color: cement,
    })
    deck.rotation.y = mid + Math.PI / 2
    for (const s of [-1, 1]) {
      beam(root, 'rail', {
        a: at(a, 5.86, s * 0.8),
        b: at(b, 5.86, s * 0.8),
        width: 0.067,
        color: steel,
      })
      beam(root, 'garde-corps', {
        a: at(a, 6.45, s * width * 0.49),
        b: at(b, 6.45, s * width * 0.49),
        width: 0.05,
        color: rust,
      })
      beam(root, 'montant', {
        a: at(a, 5.75, s * width * 0.49),
        b: at(a, 6.45, s * width * 0.49),
        width: 0.047,
        color: iron,
      })
    }
    if (i % 4 === 0) {
      const [x, , z] = at(mid, 0)
      slab(root, 'pile', { dimensions: [0.77, 5.26, 0.89], at: [x, 2.63, z], color: cement })
      slab(root, 'chapiteau', {
        dimensions: [2.45, 0.31, 1.08],
        at: [x, 5.16, z],
        color: iron,
      }).rotation.y = mid + Math.PI / 2
    }
  }
  return root
}

export function overheadLine() {
  const root = group('poteaux-et-lignes')
  for (const x of [-5, 0, 5]) {
    beam(root, 'poteau', { a: [x, 0, 0], b: [x, 7, 0], width: 0.17, color: rust })
    for (const y of [5.8, 6.55]) {
      beam(root, 'traverse', { a: [x - 1.1, y, 0], b: [x + 1.1, y, 0], width: 0.097, color: iron })
      for (const z of [-0.77, 0, 0.77])
        oval(root, 'isolateur', {
          radii: [0.081, 0.105, 0.069],
          at: [x + z, y + 0.09, 0],
          color: ivory,
        })
    }
  }
  for (const y of [5.9, 6.65])
    for (const offset of [-0.77, 0, 0.77]) {
      cable(root, 'fil-aerien', {
        points: [
          [-5 + offset, y, 0],
          [-2.5 + offset, y - 0.34, 0.06],
          [offset, y, 0],
          [2.5 + offset, y - 0.32, 0.06],
          [5 + offset, y, 0],
        ],
        radius: 0.018,
        color: navy,
      })
    }
  return root
}

function wheel(parent: T.Object3D, at: P, size: number) {
  const pivot = group('roue-a-rayons', parent, at)
  torus(pivot, 'bandage', { major: size, minor: size * 0.12, at: [0, 0, 0], color: navy })
  tube(pivot, 'moyeu', {
    a: [0, 0, -0.11],
    b: [0, 0, 0.14],
    ra: size * 0.25,
    rb: size * 0.25,
    color: steel,
  })
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    beam(pivot, 'rayon', {
      a: [0, 0, 0],
      b: [Math.cos(a) * size, Math.sin(a) * size, 0],
      width: 0.095,
      color: steel,
    })
  }
  return pivot
}

export function train() {
  const root = group('locomotive-lourde')
  box(root, 'longeron-principal', {
    size: [7.1, 0.42, 2.07],
    at: [0, 0.66, 0],
    color: navy,
    radius: 0.065,
    metal: 0.33,
  })
  const boiler = tube(root, 'chaudiere', {
    a: [-2.2, 1.62, 0],
    b: [3.1, 1.62, 0],
    ra: 0.82,
    rb: 0.81,
    color: teal,
    sides: 32,
  })
  boiler.name = 'chaudiere-a-cercles'
  for (let i = 0; i < 6; i++)
    torus(root, 'frettage', {
      major: 0.816,
      minor: 0.034,
      at: [i * 0.86 - 1.95, 1.62, 0],
      color: steel,
    }).rotation.y = Math.PI / 2
  box(root, 'cabine', {
    size: [1.6, 1.9, 2.02],
    at: [-2.55, 1.68, 0],
    color: 0x384f62,
    radius: 0.13,
    metal: 0.28,
  })
  box(root, 'toiture', {
    size: [1.89, 0.2, 2.3],
    at: [-2.55, 2.67, 0],
    color: navy,
    radius: 0.08,
    metal: 0.28,
  })
  for (const z of [-1.03, 1.03]) {
    box(root, 'baie', {
      size: [0.75, 0.71, 0.08],
      at: [-2.59, 2.07, z],
      color: 0x5d8291,
      radius: 0.058,
      metal: 0.24,
    })
    beam(root, 'tringle', {
      a: [0.65, 0.5, z * 1.04],
      b: [-2.66, 0.47, z * 1.04],
      width: 0.093,
      color: steel,
    })
    for (const x of [-2.56, -1.37, -0.18, 1.01, 2.2]) wheel(root, [x, 0.61, z], 0.513)
  }
  tube(root, 'cheminee', {
    a: [2.11, 2.04, 0],
    b: [2.11, 2.94, 0],
    ra: 0.2,
    rb: 0.263,
    color: navy,
    sides: 18,
  })
  tube(root, 'face-chaudiere', {
    a: [3.06, 1.62, 0],
    b: [3.22, 1.62, 0],
    ra: 0.62,
    rb: 0.61,
    color: navy,
    sides: 24,
  })
  tube(root, 'lampe-de-tete', {
    a: [3.18, 1.83, 0],
    b: [3.37, 1.83, 0],
    ra: 0.16,
    rb: 0.16,
    color: brass,
  })
  oval(root, 'optique', {
    radii: [0.04, 0.126, 0.126],
    at: [3.38, 1.83, 0],
    color: ivory,
    metal: 0.23,
  })
  return root
}

export function carShell() {
  const root = group('epave-carrosserie')
  box(root, 'soubassement-ecrase', {
    size: [3.9, 0.4, 1.83],
    at: [0, 0.39, 0],
    color: rust,
    radius: 0.17,
    metal: 0.35,
  })
  box(root, 'capot', {
    size: [1.25, 0.25, 1.86],
    at: [1.37, 0.68, 0],
    color: 0x8a6f54,
    radius: 0.07,
    metal: 0.29,
  }).rotation.z = -0.12
  box(root, 'toit', {
    size: [1.86, 0.12, 1.57],
    at: [-0.44, 1.51, 0],
    color: 0x9d816d,
    radius: 0.064,
    metal: 0.3,
  }).rotation.x = 0.075
  for (const s of [-1, 1]) {
    const z = s * 0.86
    beam(root, 'montant-parebrise', {
      a: [0.89, 0.72, z],
      b: [0.43, 1.49, z * 0.88],
      width: 0.104,
      color: rust,
    })
    beam(root, 'montant-central', {
      a: [-0.51, 0.64, z],
      b: [-0.5, 1.52, z * 0.89],
      width: 0.096,
      color: iron,
    })
    beam(root, 'montant-arriere', {
      a: [-1.83, 0.64, z],
      b: [-1.36, 1.48, z * 0.89],
      width: 0.112,
      color: rust,
    })
    beam(root, 'bas-de-caisse', {
      a: [-1.87, 0.49, z],
      b: [1.81, 0.59, z],
      width: 0.12,
      color: steel,
    })
    for (const x of [-1.27, 1.22]) wheel(root, [x, 0.3, z], 0.236)
  }
  return root
}
