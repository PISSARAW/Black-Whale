import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  box,
  brass,
  cable,
  group,
  ink,
  ivory,
  material,
  mesh,
  oval,
  panel,
  steel,
  torus,
  tube,
} from '../models/geometry'
import { tap, debris, gantry, channel, market, repairs } from '../models/sets'
import {
  flywheel,
  grafino,
  motorcycle,
  rescueVehicle,
  wristSwitch,
  winch,
} from '../models/machines'
import { buildCastModel } from '../../meteor-city/cast/castModel'
import type { HumanProfile } from '$lib/tour/humanProfiles'

export type P = [number, number, number]
export const rust = 0x8e5846
export const iron = 0x4c5868
export const amber = 0xffae56
export const teal = 0x407d76
export const cement = 0x9b8982
export const navy = 0x233349

export function random(seed: number) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function instance(
  parent: T.Object3D,
  root: T.Object3D,
  at: P = [0, 0, 0],
  scale = 1,
  angle = 0,
) {
  parent.add(root)
  root.position.set(...at)
  root.scale.setScalar(scale)
  root.rotation.y = angle
  return root
}

const unit = new T.BoxGeometry()
export function slab(parent: T.Object3D, name: string, dimensions: P, at: P, color: number) {
  const part = mesh(parent, name, unit, color, at, 0.21)
  part.scale.set(...dimensions)
  return part
}

export function beam(
  parent: T.Object3D,
  name: string,
  a: P,
  b: P,
  width: number,
  color = iron,
  depth = width,
) {
  const delta = new T.Vector3(...b).sub(new T.Vector3(...a))
  const piece = slab(parent, name, [width, delta.length(), depth], a, color)
  piece.position.addScaledVector(delta, 0.5)
  piece.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
  return piece
}

export function bolt(parent: T.Object3D, at: P, size = 0.04) {
  return tube(
    parent,
    'rivet-hexagonal',
    at,
    [at[0], at[1], at[2] + size * 0.42],
    size,
    size,
    steel,
    6,
  )
}

export function facade(w = 4, h = 7, d = 3.1, seed = 7) {
  const root = group('facade-empilee')
  const rng = random(seed)
  const tones = [0x675565, 0x737781, 0x9c6e5c, 0x61717a, 0x837066]
  const color = tones[Math.floor(rng() * tones.length)]
  slab(root, 'ossature', [w, h, d], [0, h / 2, 0], color)
  slab(root, 'corniche', [w * 1.08, 0.155, d * 1.1], [0, h, 0], iron)
  slab(root, 'socle', [w * 1.04, 0.21, d * 1.04], [0, 0.105, 0], rust)
  for (const z of [-d / 2 - 0.022, d / 2 + 0.022]) {
    const facing = group('baies', root, [0, 0, z])
    if (z < 0) facing.rotation.y = Math.PI
    const columns = Math.max(2, Math.floor(w / 0.94))
    for (let i = 0; i < columns; i++) {
      const x = ((i - (columns - 1) / 2) * w) / (columns + 0.48)
      for (let y = 0.74; y < h - 0.3; y += 1.13) {
        slab(facing, 'appui', [0.54, 0.06, 0.14], [x, y - 0.3, 0.05], cement)
        slab(facing, 'encadrement', [0.54, 0.55, 0.069], [x, y, 0], navy)
        const window = slab(
          facing,
          'vitrage',
          [0.43, 0.44, 0.036],
          [x, y, 0.04],
          rng() > 0.63 ? amber : 0x36505e,
        )
        if (window.material.color.getHex() === amber) window.material = material(amber, 0, 0.55)
        slab(facing, 'montant', [0.028, 0.45, 0.042], [x, y, 0.072], iron)
      }
    }
  }
  for (const s of [-1, 1]) {
    const run = group('bandeau-toles', root, [(s * w) / 2, Math.min(h * 0.71, 3.8), 0])
    for (let i = 0; i < 12; i++)
      slab(
        run,
        'nervure',
        [0.041, 0.6, 0.036],
        [s * 0.014, 0, (i - 5.5) * d * 0.067],
        i % 3 ? iron : rust,
      )
  }
  const cap = group('toit-technique', root, [w * 0.17, h, -d * 0.24])
  tube(cap, 'cuve', [0, 0.03, 0], [0, w * 0.32, 0], w * 0.17, w * 0.17, teal, 12)
  tube(cap, 'couvercle', [0, w * 0.32, 0], [0, w * 0.365, 0], w * 0.18, w * 0.1, steel, 12)
  beam(cap, 'aerien', [w * -0.37, 0, 0], [w * -0.37, w * 0.45, 0], 0.027, navy)
  return root
}

export function ladderTower(height = 9) {
  const root = group('pylone-treillis')
  const y = height
  const bottom = 1.0,
    top = 0.39
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      beam(root, 'montant', [x * bottom, 0, z * bottom], [x * top, y, z * top], 0.1, rust)
  for (let n = 0; n < 6; n++) {
    const a = n / 6,
      b = (n + 1) / 6
    const w = T.MathUtils.lerp(bottom, top, a),
      next = T.MathUtils.lerp(bottom, top, b)
    for (const s of [-1, 1]) {
      beam(root, 'traverse', [-w, y * a, w * s], [w, y * a, w * s], 0.078, iron)
      beam(root, 'diagonale', [-w, y * a, w * s], [next, y * b, next * s], 0.057, rust)
      beam(root, 'diagonale', [w, y * a, w * s], [-next, y * b, next * s], 0.057, rust)
      beam(root, 'flanc', [w * s, y * a, -w], [next * s, y * b, next], 0.065, iron)
    }
  }
  slab(root, 'plateforme', [1.48, 0.14, 1.48], [0, y, 0], steel)
  tube(root, 'balise', [0, y, 0], [0, y + 0.34, 0], 0.07, 0.06, amber)
  return root
}

export function crane() {
  const root = group('grue-treillis-articulee')
  instance(root, ladderTower(11.5))
  const turret = group('rotation-tourelle', root, [0, 11.63, 0])
  tube(turret, 'couronne', [0, -0.13, 0], [0, 0.1, 0], 0.65, 0.6, navy, 14)
  const arm = group('inclinaison-fleche', turret, [0, 0.36, 0])
  for (const z of [-0.34, 0.34]) {
    beam(arm, 'longeron-bas', [-2, 0, z], [10.5, 0, z], 0.085, brass)
    beam(arm, 'longeron-haut', [-2, 1.02, z], [10.5, 0.51, z], 0.08, brass)
    for (let i = 0; i < 12; i++) {
      const x = i - 2
      beam(arm, 'contreventement', [x, 0, z], [x + 1, 0.98 - i * 0.04, z], 0.055, brass)
      beam(arm, 'montant', [x, 0, z], [x, 0.98 - i * 0.04, z], 0.05, rust)
    }
  }
  slab(arm, 'contrepoids', [1.38, 0.85, 0.77], [-1.88, 0.45, 0], navy)
  const cart = group('chariot-et-crochet', arm, [8.6, -0.07, 0])
  slab(cart, 'chariot', [0.71, 0.32, 0.8], [0, -0.12, 0], ink)
  cable(
    cart,
    'cable-de-levage',
    [
      [0, 0, 0],
      [0, -1.38, 0.03],
      [0, -3.3, 0.03],
    ],
    0.023,
    navy,
  )
  cable(
    cart,
    'crochet',
    [
      [0, -3.3, 0.03],
      [0, -3.67, 0.04],
      [0, -3.79, 0.27],
      [0, -3.57, 0.45],
    ],
    0.095,
    brass,
  )
  return root
}

export function railArc(radius = 18, start = -1.22, end = 1.22, width = 3.1) {
  const root = group('voie-elevée-courbe')
  const count = 21
  function at(a: number, y: number, offset = 0): P {
    return [Math.sin(a) * (radius + offset), y, Math.cos(a) * (radius + offset) - radius]
  }
  for (let i = 0; i < count; i++) {
    const a = T.MathUtils.lerp(start, end, i / count),
      b = T.MathUtils.lerp(start, end, (i + 1) / count)
    const mid = T.MathUtils.lerp(a, b, 0.5)
    beam(root, 'tablier-segment', at(a, 5.25), at(b, 5.25), width, iron, 0.45)
    // Keep the slab horizontal while the rails continue along the curved chord.
    const deck = slab(
      root,
      'dalle-courbe',
      [width, 0.24, radius * (b - a) * 1.025],
      at(mid, 5.65),
      cement,
    )
    deck.rotation.y = mid + Math.PI / 2
    for (const s of [-1, 1]) {
      beam(root, 'rail', at(a, 5.86, s * 0.8), at(b, 5.86, s * 0.8), 0.067, steel)
      beam(
        root,
        'garde-corps',
        at(a, 6.45, s * width * 0.49),
        at(b, 6.45, s * width * 0.49),
        0.05,
        rust,
      )
      beam(
        root,
        'montant',
        at(a, 5.75, s * width * 0.49),
        at(a, 6.45, s * width * 0.49),
        0.047,
        iron,
      )
    }
    if (i % 4 === 0) {
      const [x, , z] = at(mid, 0)
      slab(root, 'pile', [0.77, 5.26, 0.89], [x, 2.63, z], cement)
      slab(root, 'chapiteau', [2.45, 0.31, 1.08], [x, 5.16, z], iron).rotation.y = mid + Math.PI / 2
    }
  }
  return root
}

export function overheadLine() {
  const root = group('poteaux-et-lignes')
  for (const x of [-5, 0, 5]) {
    beam(root, 'poteau', [x, 0, 0], [x, 7, 0], 0.17, rust)
    for (const y of [5.8, 6.55]) {
      beam(root, 'traverse', [x - 1.1, y, 0], [x + 1.1, y, 0], 0.097, iron)
      for (const z of [-0.77, 0, 0.77])
        oval(root, 'isolateur', [0.081, 0.105, 0.069], [x + z, y + 0.09, 0], ivory)
    }
  }
  for (const y of [5.9, 6.65])
    for (const offset of [-0.77, 0, 0.77]) {
      cable(
        root,
        'fil-aerien',
        [
          [-5 + offset, y, 0],
          [-2.5 + offset, y - 0.34, 0.06],
          [offset, y, 0],
          [2.5 + offset, y - 0.32, 0.06],
          [5 + offset, y, 0],
        ],
        0.018,
        navy,
      )
    }
  return root
}

function wheel(parent: T.Object3D, at: P, size: number) {
  const pivot = group('roue-a-rayons', parent, at)
  torus(pivot, 'bandage', size, size * 0.12, [0, 0, 0], navy)
  tube(pivot, 'moyeu', [0, 0, -0.11], [0, 0, 0.14], size * 0.25, size * 0.25, steel)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    beam(pivot, 'rayon', [0, 0, 0], [Math.cos(a) * size, Math.sin(a) * size, 0], 0.095, steel)
  }
  return pivot
}

export function train() {
  const root = group('locomotive-lourde')
  box(root, 'longeron-principal', [7.1, 0.42, 2.07], [0, 0.66, 0], navy, 0.065, 0.33)
  const boiler = tube(root, 'chaudiere', [-2.2, 1.62, 0], [3.1, 1.62, 0], 0.82, 0.81, teal, 32)
  boiler.name = 'chaudiere-a-cercles'
  for (let i = 0; i < 6; i++)
    torus(root, 'frettage', 0.816, 0.034, [i * 0.86 - 1.95, 1.62, 0], steel).rotation.y =
      Math.PI / 2
  box(root, 'cabine', [1.6, 1.9, 2.02], [-2.55, 1.68, 0], 0x384f62, 0.13, 0.28)
  box(root, 'toiture', [1.89, 0.2, 2.3], [-2.55, 2.67, 0], navy, 0.08, 0.28)
  for (const z of [-1.03, 1.03]) {
    box(root, 'baie', [0.75, 0.71, 0.08], [-2.59, 2.07, z], 0x5d8291, 0.058, 0.24)
    beam(root, 'tringle', [0.65, 0.5, z * 1.04], [-2.66, 0.47, z * 1.04], 0.093, steel)
    for (const x of [-2.56, -1.37, -0.18, 1.01, 2.2]) wheel(root, [x, 0.61, z], 0.513)
  }
  tube(root, 'cheminee', [2.11, 2.04, 0], [2.11, 2.94, 0], 0.2, 0.263, navy, 18)
  tube(root, 'face-chaudiere', [3.06, 1.62, 0], [3.22, 1.62, 0], 0.62, 0.61, navy, 24)
  tube(root, 'lampe-de-tete', [3.18, 1.83, 0], [3.37, 1.83, 0], 0.16, 0.16, brass)
  oval(root, 'optique', [0.04, 0.126, 0.126], [3.38, 1.83, 0], ivory, 0.23)
  return root
}

export function carShell() {
  const root = group('epave-carrosserie')
  box(root, 'soubassement-ecrase', [3.9, 0.4, 1.83], [0, 0.39, 0], rust, 0.17, 0.35)
  box(root, 'capot', [1.25, 0.25, 1.86], [1.37, 0.68, 0], 0x8a6f54, 0.07, 0.29).rotation.z = -0.12
  box(root, 'toit', [1.86, 0.12, 1.57], [-0.44, 1.51, 0], 0x9d816d, 0.064, 0.3).rotation.x = 0.075
  for (const s of [-1, 1]) {
    const z = s * 0.86
    beam(root, 'montant-parebrise', [0.89, 0.72, z], [0.43, 1.49, z * 0.88], 0.104, rust)
    beam(root, 'montant-central', [-0.51, 0.64, z], [-0.5, 1.52, z * 0.89], 0.096, iron)
    beam(root, 'montant-arriere', [-1.83, 0.64, z], [-1.36, 1.48, z * 0.89], 0.112, rust)
    beam(root, 'bas-de-caisse', [-1.87, 0.49, z], [1.81, 0.59, z], 0.12, steel)
    for (const x of [-1.27, 1.22]) wheel(root, [x, 0.3, z], 0.236)
  }
  return root
}

export function tapStation() {
  const root = group('point-eau-medina')
  slab(root, 'muret', [2.7, 0.64, 0.55], [0, 0.32, 0], cement)
  box(root, 'vasque', [1.56, 0.22, 0.71], [0, 0.72, 0.24], iron)
  slab(root, 'eau', [1.32, 0.031, 0.58], [0, 0.833, 0.24], 0x629ca2)
  instance(root, tap(), [0, 1.15, 0.22], 0.83)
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
      instance(root, fuseFacade(facade(w, h, 2.5 + rng() * 2, rng() * 3500)), [x, y, z])
      if ((i + depth) % 3 === 0)
        instance(
          root,
          facade(w * 0.62, h * 0.45, 2, rng() * 700),
          [x + 0.24, y + h, z - 0.12],
          0.86,
        )
    }
  }
  instance(root, railArc(25, -1.47, 1.2), [0, 2.5, -13])
  instance(root, crane(), [-15, 0.1, -11], 0.92, 0.55)
  instance(root, crane(), [18, 1.5, -22], 0.7, -0.12)
  instance(root, ladderTower(), [12, 1, -9], 0.8)
  instance(root, overheadLine(), [-12, 0, -8])
  return root
}

export function circularTank() {
  const root = group('cuve-circulaire-deversoir')
  const r = 6.9,
    count = 32
  tube(root, 'radier', [0, -0.85, 0], [0, -0.6, 0], r, r, cement, 40)
  tube(root, 'surface-eau', [0, -0.57, 0], [0, -0.53, 0], r * 0.978, r * 0.978, 0x315e70, 48)
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const wall = slab(
      root,
      'voussoir',
      [r * 0.2, 3.95, 0.49],
      [Math.cos(a) * r, 1.36, Math.sin(a) * r],
      i % 3 ? cement : 0x777782,
    )
    wall.rotation.y = Math.PI / 2 - a
    const rail = slab(
      root,
      'couronnement',
      [r * 0.203, 0.2, 0.79],
      [Math.cos(a) * r, 3.38, Math.sin(a) * r],
      iron,
    )
    rail.rotation.y = wall.rotation.y
    if (i % 5 === 0) {
      const pour = group('chute-eau', root, [
        Math.cos(a) * r * 0.958,
        1.01,
        Math.sin(a) * r * 0.958,
      ])
      pour.rotation.y = wall.rotation.y
      for (let n = 0; n < 5; n++)
        cable(
          pour,
          'rideau-eau',
          [
            [n * 0.1 - 0.21, 1.03, 0],
            [n * 0.1 - 0.2, 0.43, -0.17],
            [n * 0.13 - 0.25, -1.54, -0.54],
          ],
          0.031,
          0x9bd1db,
        )
    }
  }
  return root
}

export function spillway() {
  const root = group('deversoir-barrage')
  instance(root, channel(), [0, 0, 0], 1.7)
  const back = group('mur-a-vannes', root, [0, 0, -7.2])
  slab(back, 'mur', [18, 5.7, 1.1], [0, 2.7, 0], cement)
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 2.65
    slab(back, 'vanne', [2.05, 3.45, 0.18], [x, 1.78, 0.628], navy)
    slab(back, 'linteau', [2.31, 0.37, 0.31], [x, 3.64, 0.72], iron)
    for (let n = 0; n < 5; n++) {
      cable(
        back,
        'lame-eau',
        [
          [x + (n - 2) * 0.34, 0.94, 0.77],
          [x + (n - 2) * 0.33, 0.25, 1.45],
          [x + (n - 2) * 0.45, 0.03, 2.69],
        ],
        0.049,
        0xb6dce2,
      )
    }
  }
  instance(root, railArc(28, -0.43, 0.43), [0, 0.13, -6.8], 1.32)
  return root
}

export function scrapVortex() {
  const root = group('cyclone-ferraille')
  const rng = random(551)
  const sources = [debris(), carShell(), train()]
  for (let i = 0; i < 75; i++) {
    const n = i / 75
    const a = i * 0.76,
      r = 2.44 - n * 1.12
    const body = sources[i % 9 === 0 ? 2 : i % 3 === 0 ? 1 : 0].clone(true)
    instance(
      root,
      body,
      [Math.sin(a) * r, n * 8.86, Math.cos(a) * r],
      (0.22 + rng() * 0.16) * (i % 9 === 0 ? 0.85 : 1),
      a,
    )
    body.rotation.x = 0.21 + rng() * 1.15
    body.rotation.z = rng() * 0.8 - 0.4
  }
  return root
}

export function couplingStation() {
  const root = group('couplage-coaxial-macro')
  const core = group('cage-rotor', root, [0, 1.57, 0])
  for (let n = 0; n < 5; n++) {
    const ring = torus(
      core,
      'couronne-concentrique',
      1.06 + n * 0.18,
      0.074,
      [0, 0, (n - 2) * 0.17],
      n % 2 ? steel : brass,
    )
    ring.rotation.y = Math.PI / 2
  }
  for (const s of [-1, 1]) {
    const assembly = group(s < 0 ? 'coupleur-orange' : 'coupleur-violet', core, [s * 1.35, 0, 0])
    tube(
      assembly,
      'logement',
      [0, 0, 0],
      [s * 0.89, 0, 0],
      0.49,
      0.46,
      s < 0 ? 0xc16537 : 0x684d93,
      12,
    )
    const glass = tube(
      assembly,
      'douille-transparente',
      [0, 0, 0],
      [-s * 0.52, 0, 0],
      0.29,
      0.29,
      amber,
      32,
    )
    glass.material = new T.MeshPhysicalMaterial({
      color: 0xffb56b,
      transparent: true,
      opacity: 0.38,
      metalness: 0.15,
      roughness: 0.13,
      emissive: 0xfd7e29,
      emissiveIntensity: 0.42,
    })
    tube(assembly, 'axe-interne', [-s * 0.56, 0, 0], [s * 0.57, 0, 0], 0.128, 0.128, iron)
    for (let i = 0; i < 5; i++) {
      const ring = torus(
        assembly,
        'spire-incandescente',
        0.278,
        0.018,
        [-s * 0.108 * i, 0, 0],
        amber,
        0.4,
        2.4,
      )
      ring.rotation.y = Math.PI / 2
    }
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2
      tube(
        assembly,
        'boulon-de-bride',
        [s * 0.08, Math.cos(a) * 0.379, Math.sin(a) * 0.379],
        [-s * 0.03, Math.cos(a) * 0.379, Math.sin(a) * 0.379],
        0.046,
        0.043,
        steel,
        6,
      )
    }
    cable(
      assembly,
      'flexible-coupleur',
      [
        [s * 0.53, -0.3, 0.26],
        [s * 0.79, -0.67, 0.33],
        [s * 1.04, -0.94, 0.09],
        [s * 1.39, -1.11, -0.28],
      ],
      0.064,
      navy,
    )
  }
  return root
}

export function industrialWheel(radius = 4.3) {
  const root = group('rotor-architectural-six-branches')
  const wheel = group('rotor-mobile', root, [0, radius + 0.19, 0])
  for (let i = 0; i < 4; i++)
    torus(
      wheel,
      'jante-gorge',
      radius - i * 0.084,
      0.116,
      [0, 0, 0.24 - i * 0.195],
      i % 2 ? rust : brass,
      0.55,
    )
  for (let i = 0; i < 6; i++) {
    const spoke = group(`branche-${i + 1}`, wheel)
    spoke.rotation.z = (i * Math.PI) / 3
    box(
      spoke,
      'âme-de-branche',
      [0.49, radius - 0.46, 0.36],
      [0, radius * 0.51, 0.17],
      rust,
      0.065,
      0.37,
    )
    for (const s of [-1, 1]) {
      beam(
        spoke,
        'bord-de-branche',
        [s * 0.24, 0.44, 0.38],
        [s * 0.24, radius - 0.2, 0.38],
        0.062,
        brass,
      )
      for (let n = 0; n < 10; n++) bolt(spoke, [s * 0.22, 0.6 + n * radius * 0.082, 0.38], 0.028)
    }
  }
  for (let i = 0; i < 4; i++)
    torus(
      wheel,
      'moyeu-fretté',
      radius * (0.21 - i * 0.042),
      0.073,
      [0, 0, 0.34 + i * 0.024],
      i % 2 ? steel : rust,
    )
  tube(wheel, 'palier-axe', [0, 0, -0.89], [0, 0, 0.53], radius * 0.14, radius * 0.125, steel)
  const frame = group('carter-fixe', root)
  torus(frame, 'anneau-stator', radius + 0.52, 0.3, [0, radius + 0.19, -0.46], iron, 0.49)
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2
    const light = oval(
      frame,
      'voyant',
      [0.069, 0.069, 0.069],
      [Math.cos(a) * (radius + 0.43), radius + 0.19 + Math.sin(a) * (radius + 0.43), -0.16],
      amber,
    )
    light.material = material(amber, 0, 1.75)
  }
  return root
}

export function wheelHall() {
  const root = group('hall-du-grand-rotor')
  instance(root, industrialWheel())
  slab(root, 'dalle-basse', [16, 0.31, 12], [0, -0.18, 2], navy)
  for (const s of [-1, 1]) {
    const x = s * 5.4
    for (const y of [1.01, 2.71, 5.75]) {
      slab(root, 'coursive', [2, 0.2, 9], [x, y, 1.9], iron)
      beam(
        root,
        'rambarde',
        [x - s * 0.98, y + 0.75, -2.61],
        [x - s * 0.98, y + 0.75, 6.38],
        0.06,
        brass,
      )
      for (let i = 0; i < 7; i++)
        beam(
          root,
          'potelet',
          [x - s * 0.98, y, -2.64 + i * 1.49],
          [x - s * 0.98, y + 0.75, -2.64 + i * 1.49],
          0.059,
          iron,
        )
    }
    beam(root, 'poteau', [x, 0, -0.39], [x, 10.7, -0.39], 0.34, rust)
    beam(root, 'contreventement', [x, 2.56, 2.82], [x, 10.45, -1.25], 0.21, rust)
  }
  slab(root, 'fond-hall', [15.4, 11.38, 0.22], [0, 5.6, -2.62], 0x293044)
  return root
}

export function cab() {
  const root = group('cabine-grue-portes-et-commandes')
  slab(root, 'plancher', [2.91, 0.17, 2.6], [0, -0.16, 0], iron)
  slab(root, 'plafond', [2.96, 0.21, 2.72], [0, 2.14, 0], rust)
  for (const x of [-1.4, 1.4])
    for (const z of [-1.21, 1.21])
      beam(root, 'montant-vitre', [x, -0.08, z], [x, 2.12, z], 0.13, brass)
  for (const s of [-1, 1]) {
    const z = s * 1.23
    slab(root, 'allège', [2.78, 0.44, 0.1], [0, 0.05, z], teal)
    beam(root, 'traverse-vitre', [-1.42, 0.61, z], [1.42, 0.61, z], 0.094, brass)
    beam(root, 'battement-vitre', [0.39, 0.62, z], [0.39, 2.1, z], 0.075, iron)
  }
  const door = group('porte-ouvrante', root, [-1.4, 0, 0.48])
  beam(door, 'cadre-porte', [0, 0, 0], [0, 2.01, 0], 0.101, brass)
  beam(door, 'cadre-porte', [0, 1.99, 0], [0, 1.99, 0.73], 0.099, brass)
  beam(door, 'cadre-porte', [0, 0.21, 0.73], [0, 1.99, 0.73], 0.099, brass)
  box(door, 'poignee', [0.135, 0.49, 0.09], [0.074, 0.96, 0.53], brass, 0.04, 0.31)
  box(root, 'coussin', [0.69, 0.13, 0.61], [-0.4, 0.41, -0.36], ink, 0.049)
  const back = box(root, 'dossier', [0.6, 0.91, 0.16], [-0.4, 0.92, -0.65], navy, 0.073)
  back.rotation.x = 0.15
  box(root, 'tableau-commandes', [0.64, 0.52, 0.62], [0.74, 0.47, 0.47], iron, 0.048, 0.28)
  for (let i = 0; i < 9; i++) {
    const led = oval(
      root,
      'voyant-commandes',
      [0.035, 0.035, 0.035],
      [0.5 + (i % 3) * 0.17, 0.746, 0.3 + Math.floor(i / 3) * 0.115],
      i % 3 === 0 ? 0xf66b45 : 0x9acdae,
    )
    led.material = material(i % 3 === 0 ? 0xf66b45 : 0x9acdae, 0, 0.74)
  }
  const lever = group('levier-articule', root, [0.1, 0.6, 0.63])
  tube(lever, 'tige-levier', [0, 0, 0], [0.04, 0.45, 0.06], 0.043, 0.038, steel)
  oval(lever, 'poignee-levier', [0.094, 0.083, 0.073], [0.043, 0.473, 0.064], ink)
  return root
}

export function rescueTwin() {
  const root = rescueVehicle()
  root.name = 'grue-balayeuse-monumentale'
  const body = root.getObjectByName('chassis')!
  const original = root.getObjectByName('spinning-sweeper')!
  original.position.x = -2.24
  original.scale.set(0.74, 1.12, 1.18)
  const secondary = original.clone(true)
  secondary.name = 'seconde-brosse-independante'
  secondary.position.x = 2.24
  root.add(secondary)
  const turret = body.getObjectByName('crane-slew')!
  turret.visible = false
  const head = group('fleche-superieure-articulee', body, [-1.4, 2.62, -0.44])
  const lift = crane().getObjectByName('rotation-tourelle')!.clone(true)
  instance(head, lift, [0, 0, 0], 0.76, Math.PI)
  instance(body, cab(), [-1.59, 1.18, 1.53], 0.71, 0.13)
  for (const x of [-1.85, 1.85]) {
    const cage = group('carter-et-coursive', body, [x, 0.42, -0.49])
    torus(cage, 'joint-circulaire', 0.84, 0.13, [0, 0, 0], brass).rotation.y = Math.PI / 2
    slab(cage, 'coursive-service', [0.62, 0.16, 2.34], [x * 0.21, 0.65, 0.42], iron)
    for (let i = 0; i < 4; i++)
      beam(
        cage,
        'barreau',
        [x * 0.23, 0.66, i * 0.55 - 0.38],
        [x * 0.23, 1.18, i * 0.55 - 0.38],
        0.055,
        steel,
      )
  }
  return root
}

export function slitBridge() {
  const root = group('pont-fissure-ferraillage')
  const left = gantry()
  left.scale.x = 0.73
  left.position.x = -3.48
  root.add(left)
  const right = gantry()
  right.scale.x = 0.56
  right.position.x = 3.1
  right.rotation.z = -0.064
  root.add(right)
  const gap = group('béton-arraché', root, [0.04, 2.89, 0])
  panel(
    gap,
    'rive-fracturee',
    [
      [-0.83, 0.08],
      [-0.51, -0.08],
      [-0.33, 0.05],
      [-0.14, -0.27],
      [0.02, -0.16],
      [0.27, -0.49],
      [0.67, -0.39],
      [0.84, 0.06],
    ],
    0.23,
    cement,
    [0, 0, 1.05],
    0.027,
  )
  for (let i = 0; i < 9; i++) {
    const x = i * 0.17 - 0.74
    cable(
      gap,
      'armature-tordue',
      [
        [x, 0.02, 1.03],
        [x + 0.07, -0.17 - (i % 3) * 0.1, 1.29],
        [x - 0.03, -0.39 - (i % 3) * 0.14, 1.57],
      ],
      0.027,
      rust,
    )
  }
  return root
}

export function electricalShop() {
  const root = repairs()
  root.name = 'atelier-electrique-charge'
  const rng = random(129)
  for (let i = 0; i < 10; i++) {
    const x = (i % 5) * 0.81 - 1.71,
      y = 1.28 + Math.floor(i / 5) * 0.69
    box(
      root,
      'testeur-a-facade',
      [0.62, 0.43, 0.33],
      [x, y, -1.62],
      i % 2 ? 0x5b625b : rust,
      0.032,
      0.31,
    )
    slab(root, 'fenetre-de-mesure', [0.23, 0.17, 0.036], [x - 0.122, y + 0.036, -1.432], navy)
    for (const s of [-1, 1])
      tube(
        root,
        'potentiometre',
        [x + 0.16, y + s * 0.085, -1.44],
        [x + 0.16, y + s * 0.085, -1.388],
        0.048,
        0.043,
        steel,
      )
    if (i % 2 === 0)
      cable(
        root,
        'fils-de-mesure',
        [
          [x, y - 0.22, -1.39],
          [x + 0.19, y - 0.49, -1.31],
          [x - 0.22, y - 0.71, -1.48],
        ],
        0.019,
        i % 4 ? brass : 0x9e4b46,
      )
  }
  const lamp = group('suspension', root, [1.09, 2.81, -0.43])
  tube(lamp, 'cable-lampe', [0, 0, 0], [0, 0.87, 0], 0.025, 0.025, ink)
  tube(lamp, 'abat-jour', [0, -0.17, 0], [0, 0, 0], 0.4, 0.104, steel, 22)
  const bulb = oval(lamp, 'ampoule-chaude', [0.119, 0.066, 0.119], [0, -0.186, 0], ivory)
  bulb.material = material(0xffcb72, 0, 1.41)
  for (let i = 0; i < 9; i++) {
    const x = rng() * 4.1 - 2
    cable(
      root,
      'nappe-suspendue',
      [
        [x, 3.54, -1.74],
        [x + rng() * 0.16, 3.21, -1.28],
        [x - 0.16, 2.48, -1.53],
        [x + 0.06, 1.75, -1.59],
      ],
      0.015,
      i % 2 ? rust : navy,
    )
  }
  return root
}

export function detailWrist() {
  const root = wristSwitch()
  root.name = 'commande-poignet-macro'
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2
    const scale = i % 4 === 0 ? 0.025 : 0.014
    const mark = slab(
      root,
      'graduation',
      [0.0028, scale * 0.46, 0.002],
      [Math.sin(angle) * 0.05, Math.cos(angle) * 0.05, 0.037],
      ink,
    )
    mark.rotation.z = -angle
  }
  for (const s of [-1, 1]) for (const y of [-0.043, 0.043]) bolt(root, [s * 0.063, y, 0.024], 0.005)
  return root
}

export function bikeCage() {
  const root = motorcycle()
  root.name = 'moto-jaune-projecteur-protege'
  const rail = group('cage-optique', root, [0, 1.126, 0.925])
  for (const x of [-0.166, -0.077, 0.077, 0.166])
    beam(rail, 'barreau-vertical', [x, -0.098, 0.041], [x, 0.098, 0.041], 0.019, iron)
  for (const y of [-0.1, 0, 0.1])
    beam(rail, 'barreau-horizontal', [-0.174, y, 0.041], [0.174, y, 0.041], 0.017, iron)
  for (const x of [-0.16, 0.16])
    beam(rail, 'tirant', [x, 0.08, -0.13], [x, 0.1, 0.043], 0.022, steel)
  return root
}

export function dome() {
  const root = group('dome-protecteur-de-pink')
  const sphere = mesh(
    root,
    'champ-hemispherique',
    new T.SphereGeometry(2.3, 64, 28, 0, Math.PI * 2, 0, Math.PI / 2),
    0xf654aa,
    [0, 0.08, 0],
    0,
  )
  sphere.material = new T.MeshStandardMaterial({
    color: 0xe75d9f,
    transparent: true,
    opacity: 0.22,
    emissive: 0xe5458d,
    emissiveIntensity: 0.58,
    side: T.DoubleSide,
    depthWrite: false,
  })
  torus(root, 'limite-du-champ', 2.3, 0.023, [0, 0.085, 0], 0xff94d0, 0.21, 1.85).rotation.x =
    Math.PI / 2
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    const path: P[] = Array.from({ length: 15 }, (_, j) => {
      const theta = 0.19 + (j / 14) * 1.35,
        az = a + Math.sin(theta * 4 + i) * 0.16
      return [
        2.305 * Math.sin(theta) * Math.cos(az),
        0.08 + 2.305 * Math.cos(theta),
        2.305 * Math.sin(theta) * Math.sin(az),
      ]
    })
    cable(root, 'filament-champ', path, 0.009, 0xffa4d3).material = material(0xff9dd0, 0, 1.4)
  }
  return root
}

export function flightRing() {
  const root = group('balayeuse-annulaire-suspendue')
  for (const y of [-0.22, 0.13, 0.3])
    torus(
      root,
      'anneau-structure',
      1.74 - (y > 0.28 ? 0.08 : 0),
      0.14,
      [0, y, 0],
      iron,
      0.42,
    ).rotation.x = Math.PI / 2
  torus(root, 'lumiere-sous-face', 1.61, 0.083, [0, -0.31, 0], amber, 0.29, 2.35).rotation.x =
    Math.PI / 2
  tube(root, 'moyeu-haut', [0, -0.57, 0], [0, 0.76, 0], 0.36, 0.51, teal, 18)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI
    beam(
      root,
      'rayon-externe',
      [0, 0.02, 0],
      [Math.cos(a) * 1.62, 0.11, Math.sin(a) * 1.62],
      0.11,
      rust,
    )
  }
  return root
}

export function lamp() {
  const root = group('projecteur-industriel')
  const pivot = group('orientation-projecteur', root, [0, 1.15, 0])
  box(pivot, 'carter', [0.69, 0.69, 0.65], [0, 0, 0], iron, 0.132, 0.38)
  tube(pivot, 'abat-jour', [0, 0, 0.17], [0, 0, 0.47], 0.26, 0.41, navy, 24)
  const lens = tube(pivot, 'optique', [0, 0, 0.47], [0, 0, 0.495], 0.359, 0.358, ivory, 40)
  lens.material = material(0xffebc3, 0.13, 2.3)
  for (const s of [-1, 1])
    tube(root, 'jambe', [s * 0.42, 0, -0.24], [s * 0.26, 1.12, -0.17], 0.047, 0.047, iron)
  return root
}

export function adult(
  id: string,
  coat: number,
  skin: number,
  hair: HumanProfile['hairStyle'] = 'short',
) {
  const cast = buildCastModel({
    identity: id,
    design: {
      profile: {
        frame: 'adult',
        likeness: id,
        skin,
        hair: 0x302c35,
        hairStyle: hair,
        jacket: coat,
        trousers: navy,
        shirt: ivory,
        expression: 'neutral',
        face: 'square',
        faceFeatures: { eyes: 'almond', mouth: 0.055 },
      },
    },
  })
  cast.model.root.name = id
  return cast.model.root
}

export function crowd() {
  const root = group('figurants-du-quartier')
  for (const [i, coat, skin, hair] of [
    [0, 0x64526d, 0xc58b66, 'short'],
    [1, 0x47535f, 0x9d694b, 'military'],
    [2, 0xa47855, 0xd7a176, 'slicked-back'],
    [3, 0x834c52, 0xbf866b, 'ponytail'],
    [4, 0x617b70, 0xb87e59, 'wavy'],
  ] as const) {
    const person = adult(`habitant-${i + 1}`, coat, skin, hair === 'wavy' ? 'curly' : hair)
    instance(root, person, [(i - 2) * 0.84, 0, 0])
    if (i < 2) {
      const head = person.getObjectByName(`manga-head:habitant-${i + 1}`)
      if (head) {
        oval(head, 'casquette', [0.178, 0.05, 0.169], [0, 0.194, -0.02], coat)
        oval(head, 'visiere', [0.13, 0.017, 0.103], [0, 0.166, 0.134], coat)
      }
    }
  }
  return root
}

export function grafinoScrap() {
  const root = grafino()
  root.name = 'grafino-empilement-ferraille'
  const rng = random(307)
  const torso = root.getObjectByName('waist')!
  for (let i = 0; i < 17; i++) {
    const a = i * 0.39,
      at: P = [Math.cos(a) * (0.65 - rng() * 0.13), 0.44 + (i % 4) * 0.26, Math.sin(a) * 0.51]
    const shard = panel(
      torso,
      'tôle-decarree',
      [
        [-0.32, -0.22],
        [-0.24, 0.31],
        [0.05, 0.21],
        [0.29, 0.31],
        [0.32, 0.01],
        [0.13, -0.3],
      ],
      0.08,
      i % 4 ? iron : rust,
      at,
      0.019,
    )
    shard.rotation.set(0.21 + rng() - 0.5, a, 0.3 - rng() * 0.58)
  }
  for (const side of ['left', 'right']) {
    const claw = root.getObjectByName('claw-' + side)
    if (claw) {
      claw.scale.set(1.37, 1.29, 1.5)
      claw.rotation.z = side === 'left' ? 0.16 : -0.31
    }
  }
  return root
}

export function elevatedMarket() {
  const root = group('marche-sous-la-voie')
  instance(root, market(), [-2.7, 0, -1.85])
  instance(root, market(), [2.62, 0, -1.6], 0.91)
  instance(root, railArc(25, -0.54, 0.56), [0.3, -0.1, -4.5])
  instance(root, train(), [1.4, 5.8, -6.12], 0.99)
  instance(root, facade(4.2, 6.8), [4.6, 0, -5.7])
  instance(root, facade(4.9, 7.2, 3.8, 53), [-5.7, 0, -7.1])
  return root
}

export function toolBench() {
  const root = group('terrasse-et-moteurs')
  instance(root, repairs(), [0, 0, -1.15])
  box(root, 'etabli-exterieur', [2.5, 0.15, 0.98], [-1.2, 0.87, 0.96], rust, 0.038)
  for (const x of [-2.26, -0.14])
    for (const z of [0.57, 1.36]) beam(root, 'pied-etabli', [x, 0.02, z], [x, 0.83, z], 0.085, iron)
  tube(root, 'turbine-noyau', [-0.78, 1.15, 0.88], [-0.78, 1.15, 1.28], 0.28, 0.27, navy)
  torus(root, 'turbine-corps', 0.29, 0.045, [-0.78, 1.15, 1.27], steel)
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2
    beam(
      root,
      'aube',
      [-0.78, 1.15, 1.31],
      [-0.78 + 0.273 * Math.cos(a), 1.15 + 0.273 * Math.sin(a), 1.265],
      0.052,
      steel,
    )
  }
  return root
}

export function fabricProp() {
  const root = group('serviette-et-tissus')
  const geometry = new T.PlaneGeometry(0.57, 0.84, 20, 22)
  const pos = geometry.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i)
    pos.setXYZ(i, x, y, 0.045 * Math.cos(x * 32 + y * 6) + 0.06 * Math.sin((y + 0.42) * 3.9))
  }
  geometry.computeVertexNormals()
  const cloth = mesh(root, 'serviette-plis', geometry, ivory, [0, 0.44, 0])
  cloth.material = new T.MeshStandardMaterial({ color: ivory, roughness: 0.94, side: T.DoubleSide })
  return root
}

export function salvageKit() {
  const root = group('kit-ferraille-et-epaves')
  instance(root, debris(), [-1.8, 0, 1.1])
  instance(root, carShell(), [1.6, 0, -1.05], 0.86, 0.44)
  instance(root, train(), [2.37, 0, 1.12], 0.45, -0.29)
  return root
}
