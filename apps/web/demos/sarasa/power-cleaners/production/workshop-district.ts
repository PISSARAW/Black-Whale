import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box, brass, cable, group, ink, material, steel, tube } from '../models/geometry'
import { tap, channel } from '../models/sets'
import {
  amber,
  beam,
  cement,
  instance,
  iron,
  navy,
  random,
  rust,
  slab,
  teal,
} from './workshop-geometry'
import { overheadLine, railArc } from './workshop-rail'

export { carShell, overheadLine, railArc, train } from './workshop-rail'

export function facade(w = 4, h = 7, { d = 3.1, seed = 7 }: { d?: number; seed?: number }) {
  const root = group('facade-empilee')
  const rng = random(seed)
  const tones = [0x675565, 0x737781, 0x9c6e5c, 0x61717a, 0x837066]
  const color = tones[Math.floor(rng() * tones.length)]
  slab(root, 'ossature', { dimensions: [w, h, d], at: [0, h / 2, 0], color })
  slab(root, 'corniche', { dimensions: [w * 1.08, 0.155, d * 1.1], at: [0, h, 0], color: iron })
  slab(root, 'socle', { dimensions: [w * 1.04, 0.21, d * 1.04], at: [0, 0.105, 0], color: rust })
  for (const z of [-d / 2 - 0.022, d / 2 + 0.022]) {
    const facing = group('baies', root, [0, 0, z])
    if (z < 0) facing.rotation.y = Math.PI
    const columns = Math.max(2, Math.floor(w / 0.94))
    for (let i = 0; i < columns; i++) {
      const x = ((i - (columns - 1) / 2) * w) / (columns + 0.48)
      for (let y = 0.74; y < h - 0.3; y += 1.13) {
        slab(facing, 'appui', {
          dimensions: [0.54, 0.06, 0.14],
          at: [x, y - 0.3, 0.05],
          color: cement,
        })
        slab(facing, 'encadrement', { dimensions: [0.54, 0.55, 0.069], at: [x, y, 0], color: navy })
        const window = slab(facing, 'vitrage', {
          dimensions: [0.43, 0.44, 0.036],
          at: [x, y, 0.04],
          color: rng() > 0.63 ? amber : 0x36505e,
        })
        if (window.material.color.getHex() === amber) window.material = material(amber, 0, 0.55)
        slab(facing, 'montant', {
          dimensions: [0.028, 0.45, 0.042],
          at: [x, y, 0.072],
          color: iron,
        })
      }
    }
  }
  for (const s of [-1, 1]) {
    const run = group('bandeau-toles', root, [(s * w) / 2, Math.min(h * 0.71, 3.8), 0])
    for (let i = 0; i < 12; i++)
      slab(run, 'nervure', {
        dimensions: [0.041, 0.6, 0.036],
        at: [s * 0.014, 0, (i - 5.5) * d * 0.067],
        color: i % 3 ? iron : rust,
      })
  }
  const cap = group('toit-technique', root, [w * 0.17, h, -d * 0.24])
  tube(cap, 'cuve', {
    a: [0, 0.03, 0],
    b: [0, w * 0.32, 0],
    ra: w * 0.17,
    rb: w * 0.17,
    color: teal,
    sides: 12,
  })
  tube(cap, 'couvercle', {
    a: [0, w * 0.32, 0],
    b: [0, w * 0.365, 0],
    ra: w * 0.18,
    rb: w * 0.1,
    color: steel,
    sides: 12,
  })
  beam(cap, 'aerien', {
    a: [w * -0.37, 0, 0],
    b: [w * -0.37, w * 0.45, 0],
    width: 0.027,
    color: navy,
  })
  return root
}

export function ladderTower(height = 9) {
  const root = group('pylone-treillis')
  const y = height
  const bottom = 1.0,
    top = 0.39
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      beam(root, 'montant', {
        a: [x * bottom, 0, z * bottom],
        b: [x * top, y, z * top],
        width: 0.1,
        color: rust,
      })
  for (let n = 0; n < 6; n++) {
    const a = n / 6,
      b = (n + 1) / 6
    const w = T.MathUtils.lerp(bottom, top, a),
      next = T.MathUtils.lerp(bottom, top, b)
    for (const s of [-1, 1]) {
      beam(root, 'traverse', {
        a: [-w, y * a, w * s],
        b: [w, y * a, w * s],
        width: 0.078,
        color: iron,
      })
      beam(root, 'diagonale', {
        a: [-w, y * a, w * s],
        b: [next, y * b, next * s],
        width: 0.057,
        color: rust,
      })
      beam(root, 'diagonale', {
        a: [w, y * a, w * s],
        b: [-next, y * b, next * s],
        width: 0.057,
        color: rust,
      })
      beam(root, 'flanc', {
        a: [w * s, y * a, -w],
        b: [next * s, y * b, next],
        width: 0.065,
        color: iron,
      })
    }
  }
  slab(root, 'plateforme', { dimensions: [1.48, 0.14, 1.48], at: [0, y, 0], color: steel })
  tube(root, 'balise', { a: [0, y, 0], b: [0, y + 0.34, 0], ra: 0.07, rb: 0.06, color: amber })
  return root
}

export function crane() {
  const root = group('grue-treillis-articulee')
  instance(root, ladderTower(11.5), {})
  const turret = group('rotation-tourelle', root, [0, 11.63, 0])
  tube(turret, 'couronne', {
    a: [0, -0.13, 0],
    b: [0, 0.1, 0],
    ra: 0.65,
    rb: 0.6,
    color: navy,
    sides: 14,
  })
  const arm = group('inclinaison-fleche', turret, [0, 0.36, 0])
  for (const z of [-0.34, 0.34]) {
    beam(arm, 'longeron-bas', { a: [-2, 0, z], b: [10.5, 0, z], width: 0.085, color: brass })
    beam(arm, 'longeron-haut', { a: [-2, 1.02, z], b: [10.5, 0.51, z], width: 0.08, color: brass })
    for (let i = 0; i < 12; i++) {
      const x = i - 2
      beam(arm, 'contreventement', {
        a: [x, 0, z],
        b: [x + 1, 0.98 - i * 0.04, z],
        width: 0.055,
        color: brass,
      })
      beam(arm, 'montant', { a: [x, 0, z], b: [x, 0.98 - i * 0.04, z], width: 0.05, color: rust })
    }
  }
  slab(arm, 'contrepoids', { dimensions: [1.38, 0.85, 0.77], at: [-1.88, 0.45, 0], color: navy })
  const cart = group('chariot-et-crochet', arm, [8.6, -0.07, 0])
  slab(cart, 'chariot', { dimensions: [0.71, 0.32, 0.8], at: [0, -0.12, 0], color: ink })
  cable(cart, 'cable-de-levage', {
    points: [
      [0, 0, 0],
      [0, -1.38, 0.03],
      [0, -3.3, 0.03],
    ],
    radius: 0.023,
    color: navy,
  })
  cable(cart, 'crochet', {
    points: [
      [0, -3.3, 0.03],
      [0, -3.67, 0.04],
      [0, -3.79, 0.27],
      [0, -3.57, 0.45],
    ],
    radius: 0.095,
    color: brass,
  })
  return root
}

export function tapStation() {
  const root = group('point-eau-medina')
  slab(root, 'muret', { dimensions: [2.7, 0.64, 0.55], at: [0, 0.32, 0], color: cement })
  box(root, 'vasque', { size: [1.56, 0.22, 0.71], at: [0, 0.72, 0.24], color: iron })
  slab(root, 'eau', { dimensions: [1.32, 0.031, 0.58], at: [0, 0.833, 0.24], color: 0x629ca2 })
  instance(root, tap(), { at: [0, 1.15, 0.22], scale: 0.83 })
  return root
}

function fuseFacade(root: T.Group) {
  const buffers = new Map<T.Material, T.BufferGeometry[]>()
  root.updateMatrixWorld(true)
  root.traverse((node) => {
    if (!(node instanceof T.Mesh) || Array.isArray(node.material)) return
    const input = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone()
    input.applyMatrix4(node.matrixWorld)
    const entries = buffers.get(node.material) ?? []
    entries.push(input)
    buffers.set(node.material, entries)
  })
  const building = group(root.name)
  for (const [surface, entries] of buffers) {
    const geometry = mergeGeometries(entries)
    for (const entry of entries) entry.dispose()
    geometry.computeBoundingSphere()
    const shell = new T.Mesh(geometry, surface)
    shell.name = 'surface-de-façade'
    building.add(shell)
  }
  return building
}

export function district(seed = 395) {
  const root = group('quartier-industriel-en-gradins')
  const rng = random(seed)
  for (let depth = 0; depth < 4; depth++) {
    for (let i = 0; i < 12; i++) {
      const w = 2 + rng() * 3.2,
        h = 2 + rng() * 8.4
      const x = (i - 5.5) * 4.3 + (rng() - 0.5) * 1.1,
        z = -7 - depth * 6.0 + rng() * 1.7,
        y = depth * 0.78
      instance(root, fuseFacade(facade(w, h, { d: 2.5 + rng() * 2, seed: rng() * 3500 })), {
        at: [x, y, z],
      })
      if ((i + depth) % 3 === 0)
        instance(root, facade(w * 0.62, h * 0.45, { d: 2, seed: rng() * 700 }), {
          at: [x + 0.24, y + h, z - 0.12],
          scale: 0.86,
        })
    }
  }
  instance(root, railArc(25, -1.47, { end: 1.2 }), { at: [0, 2.5, -13] })
  instance(root, crane(), { at: [-15, 0.1, -11], scale: 0.92, angle: 0.55 })
  instance(root, crane(), { at: [18, 1.5, -22], scale: 0.7, angle: -0.12 })
  instance(root, ladderTower(), { at: [12, 1, -9], scale: 0.8 })
  instance(root, overheadLine(), { at: [-12, 0, -8] })
  return root
}

export function circularTank() {
  const root = group('cuve-circulaire-deversoir')
  const r = 6.9,
    count = 32
  tube(root, 'radier', {
    a: [0, -0.85, 0],
    b: [0, -0.6, 0],
    ra: r,
    rb: r,
    color: cement,
    sides: 40,
  })
  tube(root, 'surface-eau', {
    a: [0, -0.57, 0],
    b: [0, -0.53, 0],
    ra: r * 0.978,
    rb: r * 0.978,
    color: 0x315e70,
    sides: 48,
  })
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const wall = slab(root, 'voussoir', {
      dimensions: [r * 0.2, 3.95, 0.49],
      at: [Math.cos(a) * r, 1.36, Math.sin(a) * r],
      color: i % 3 ? cement : 0x777782,
    })
    wall.rotation.y = Math.PI / 2 - a
    const rail = slab(root, 'couronnement', {
      dimensions: [r * 0.203, 0.2, 0.79],
      at: [Math.cos(a) * r, 3.38, Math.sin(a) * r],
      color: iron,
    })
    rail.rotation.y = wall.rotation.y
    if (i % 5 === 0) {
      const pour = group('chute-eau', root, [
        Math.cos(a) * r * 0.958,
        1.01,
        Math.sin(a) * r * 0.958,
      ])
      pour.rotation.y = wall.rotation.y
      for (let n = 0; n < 5; n++)
        cable(pour, 'rideau-eau', {
          points: [
            [n * 0.1 - 0.21, 1.03, 0],
            [n * 0.1 - 0.2, 0.43, -0.17],
            [n * 0.13 - 0.25, -1.54, -0.54],
          ],
          radius: 0.031,
          color: 0x9bd1db,
        })
    }
  }
  return root
}

export function spillway() {
  const root = group('deversoir-barrage')
  instance(root, channel(), { at: [0, 0, 0], scale: 1.7 })
  const back = group('mur-a-vannes', root, [0, 0, -7.2])
  slab(back, 'mur', { dimensions: [18, 5.7, 1.1], at: [0, 2.7, 0], color: cement })
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 2.65
    slab(back, 'vanne', { dimensions: [2.05, 3.45, 0.18], at: [x, 1.78, 0.628], color: navy })
    slab(back, 'linteau', { dimensions: [2.31, 0.37, 0.31], at: [x, 3.64, 0.72], color: iron })
    for (let n = 0; n < 5; n++) {
      cable(back, 'lame-eau', {
        points: [
          [x + (n - 2) * 0.34, 0.94, 0.77],
          [x + (n - 2) * 0.33, 0.25, 1.45],
          [x + (n - 2) * 0.45, 0.03, 2.69],
        ],
        radius: 0.049,
        color: 0xb6dce2,
      })
    }
  }
  instance(root, railArc(28, -0.43, { end: 0.43 }), { at: [0, 0.13, -6.8], scale: 1.32 })
  return root
}
