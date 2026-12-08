import * as T from 'three'
import { buildSupporting } from '../../meteor-city/cast/castModel'
import { cleanRangers } from '../../meteor-city/cast/cleanRangers'
import { cleaners, makeCleaner } from './heroes'
import { box, cable, group, oval, panel, torus, tube } from './geometry'

const enamel = 0xc3b7a3
const soot = 0x27232d
const tooth = 0xe9d8b7
const signal = 0xc65445

export function aerosol(parent: T.Object3D, name: string) {
  const prop = group(name, parent)
  tube(prop, 'corps-de-bombe', [0, -0.17, 0], [0, 0.14, 0], 0.075, 0.075, 0x76505c, 24)
  tube(prop, 'collerette-de-bombe', [0, 0.115, 0], [0, 0.171, 0], 0.075, 0.054, enamel, 24)
  box(prop, 'bouton-de-bombe', [0.059, 0.063, 0.05], [0, 0.191, 0.003], tooth, 0.012, 0.12)
  oval(prop, 'orifice-de-bombe', [0.012, 0.011, 0.008], [0, 0.199, 0.027], soot)
  panel(
    prop,
    'bande-oblique',
    [
      [-0.047, -0.103],
      [0.046, -0.057],
      [0.047, 0.015],
      [-0.046, -0.039],
    ],
    0.008,
    0xb55e69,
    [0, 0, 0.071],
  )
  return prop
}

function graffitiEye(
  head: T.Object3D,
  spec: { x: number; y: number; z: number; size: number; angle: number },
) {
  const { x, y, z, size, angle } = spec
  const eye = group('oeil-cuve', head, [x, y, z])
  eye.rotateY(angle)
  oval(eye, 'rebord-oculaire', [size * 1.23, size * 0.81, size * 0.35], [0, 0, 0], 0x7d635f, 0.38)
  oval(eye, 'sclerotique', [size, size * 0.65, size * 0.26], [0, 0, size * 0.14], tooth, 0.18)
  oval(eye, 'iris', [size * 0.54, size * 0.57, size * 0.19], [0, -0.013, size * 0.31], signal)
  oval(eye, 'pupille', [size * 0.39, size * 0.46, size * 0.16], [0, -0.012, size * 0.41], soot)
  oval(
    eye,
    'reflet',
    [size * 0.12, size * 0.14, size * 0.1],
    [-size * 0.14, size * 0.17, size * 0.52],
    0xffedc9,
  )
}

function grafinoFace(head: T.Object3D) {
  oval(head, 'cuve-arrondie', [0.65, 0.78, 0.51], [0, 0, 0.02], enamel, 0.21)
  const rim = torus(head, 'rebord-de-l-aerosol', 0.521, 0.072, [0, 0.56, 0.022], 0x9c8983, 0.48)
  rim.rotateX(Math.PI / 2)
  oval(head, 'epaulement-de-l-aerosol', [0.53, 0.2, 0.43], [0, 0.6, 0.004], enamel, 0.44)
  tube(head, 'embase-de-buse', [0, 0.65, 0.025], [0, 0.91, 0.025], 0.218, 0.145, 0xae9990, 22)
  box(head, 'buse-de-tete', [0.19, 0.25, 0.16], [0, 0.93, 0.03], 0xdac6a7, 0.039, 0.44)
  oval(head, 'pulverisateur-central', [0.042, 0.042, 0.024], [0, 0.963, 0.115], soot, 0.36)
  graffitiEye(head, { x: 0, y: 0.225, z: 0.493, size: 0.192, angle: 0 })
  graffitiEye(head, { x: -0.413, y: 0.329, z: 0.356, size: 0.163, angle: -0.35 })
  graffitiEye(head, { x: 0.413, y: 0.329, z: 0.356, size: 0.163, angle: 0.35 })
  oval(head, 'intérieur-bouche', [0.486, 0.365, 0.071], [0, -0.259, 0.492], soot, 0.06)
  const teeth = group('dentition-grafino', head)
  const count = 10
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * 0.083
    const u = Math.abs(x / 0.44)
    const z = 0.563 - 0.104 * u * u
    const hi = -0.09 + 0.071 * u * u
    const lo = -0.48 + 0.18 * u * u
    const a = box(
      teeth,
      'dent-haute',
      [0.076, 0.13 + 0.077 * (1 - u), 0.063],
      [x, hi, z],
      tooth,
      0.023,
    )
    const b = box(
      teeth,
      'dent-basse',
      [0.073, 0.092 + 0.07 * (1 - u), 0.061],
      [x, lo, z - 0.011],
      tooth,
      0.02,
    )
    a.rotateZ(0.2 * x)
    b.rotateZ(-0.25 * x)
  }
  cable(
    head,
    'joint-de-sourire',
    [
      [-0.45, -0.04, 0.395],
      [-0.27, -0.67, 0.445],
      [0, -0.69, 0.48],
      [0.27, -0.67, 0.445],
      [0.45, -0.04, 0.395],
    ],
    0.034,
    0x726260,
  )
}

function graffitiArm(body: T.Object3D, side: number) {
  const label = side < 0 ? 'left' : 'right'
  const shoulder = group('manga-shoulder-' + label, body, [side * 0.67, 0.51, 0])
  oval(shoulder, 'muscle-d-epaule', [0.34, 0.26, 0.33], [side * 0.12, 0, 0.065], 0xa89487, 0.24)
  oval(shoulder, 'gaine-de-bras', [0.225, 0.31, 0.234], [side * 0.36, -0.14, 0.11], enamel, 0.27)
  const elbow = group('manga-elbow-' + label, shoulder, [side * 0.52, -0.2, 0.14])
  oval(elbow, 'rotule-de-bras', [0.19, 0.18, 0.18], [0, 0, 0], 0x836c6e, 0.37)
  oval(elbow, 'avant-bras-de-grafino', [0.229, 0.22, 0.33], [side * 0.087, 0, 0.25], 0xc2aa99, 0.31)
  const claw = group('manga-hand-' + label, elbow, [side * 0.074, 0.01, 0.46])
  oval(claw, 'main-de-grafino', [0.19, 0.14, 0.118], [0, 0, 0], enamel, 0.22)
  const can = aerosol(claw, 'bombe-portee-' + label)
  can.position.set(side * 0.012, -0.11, 0.121)
  can.scale.setScalar(1.7)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.064
    cable(
      claw,
      'doigt-sur-la-bombe',
      [
        [x, 0.065, 0.09],
        [x * 1.05, 0.053, 0.17],
        [x * 0.87, -0.077, 0.219],
      ],
      0.027,
      0xaa9589,
    )
  }
  return { shoulder, elbow }
}

export function makeMangaGrafino() {
  const root = group('grafino-manga')
  const body = group('manga-torse-grafino', root, [0, 1.17, 0])
  oval(body, 'plastron-cuve', [0.654, 0.69, 0.43], [0, 0.27, 0], 0x938082, 0.42)
  oval(body, 'section-de-cuve', [0.48, 0.41, 0.42], [0, 0.031, 0.083], 0x69555d, 0.46)
  const head = group('manga-tete-grafino', body, [0, 0.7, 0.16])
  grafinoFace(head)
  const arms = [-1, 1].map((side) => graffitiArm(body, side))
  for (const side of [-1, 1]) {
    const hip = group('manga-jambe-grafino', root, [side * 0.4, 0.94, 0.045])
    oval(hip, 'cuisse-de-cuve', [0.25, 0.39, 0.255], [side * 0.06, -0.227, 0.023], 0x88737a, 0.37)
    oval(hip, 'genou-oculaire', [0.23, 0.2, 0.23], [side * 0.07, -0.48, 0.128], enamel, 0.33)
    oval(hip, 'insert-de-genou', [0.068, 0.068, 0.035], [side * 0.07, -0.48, 0.32], soot)
    box(hip, 'pied-de-cuve', [0.42, 0.25, 0.51], [side * 0.085, -0.79, 0.16], 0x746372, 0.061, 0.55)
  }
  return { root, head, arms, body }
}

export function makeMaskedVillain() {
  const { model, rig } = buildSupporting({
    id: 'masque-des-makuro',
    label: 'Figure masquée',
    profile: {
      hairStyle: 'long',
      hair: 0x735465,
      skin: 0xb6a194,
      jacket: 0x4a364b,
      trousers: 0x332334,
      shirt: 0x5b455f,
      clothing: 'ritual',
      likeness: null,
    },
  })
  const hair = group('crinière-du-masque', rig.head)
  for (const side of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const x = side * (0.107 + 0.012 * i)
      const length = 0.2 + i * 0.025
      cable(
        hair,
        'mèche-ébouriffée',
        [
          [x, 0.164, -0.04],
          [x + side * 0.051, 0.08, -0.044 - i * 0.013],
          [x + side * 0.046, -0.057, -0.054],
          [x + side * 0.104, -length, -0.086],
        ],
        0.024,
        i % 2 === 0 ? 0x5c3c4b : 0x735062,
      )
    }
  const mask = group('masque-au-sourire', rig.head, [0, 0, 0.147])
  oval(mask, 'masque-clair', [0.145, 0.195, 0.057], [0, -0.01, 0], 0xb8a099)
  for (const side of [-1, 1]) {
    oval(
      mask,
      'fente-du-masque',
      [0.041, 0.014, 0.013],
      [side * 0.053, 0.04, 0.051],
      soot,
    ).rotation.z = side * 0.29
    cable(
      mask,
      'sourire-fendu',
      [
        [0, -0.109, 0.061],
        [side * 0.056, -0.098, 0.058],
        [side * 0.098, -0.057, 0.041],
      ],
      0.009,
      soot,
    )
  }
  return model.root
}

export function makeMakuroCourt() {
  return ['king', 'queen'].map(
    (id) =>
      buildSupporting(cleanRangers.find((actor) => actor.id === 'clean-makuro-' + id)!).model.root,
  )
}

export function makeMinions(parent: T.Object3D) {
  return Array.from({ length: 10 }, (_, i) => {
    const cohort = group('bouseux-' + (i + 1), parent)
    const paint = i % 3 === 0 ? 0x493745 : i % 3 === 1 ? 0x362b48 : 0x423551
    const height = 0.37 + (i % 4) * 0.06
    oval(cohort, 'corps-silhouette', [0.15, height, 0.12], [0, height * 0.91, 0], paint)
    oval(cohort, 'tete-silhouette', [0.12, 0.15, 0.115], [0, height * 1.91, 0], paint)
    for (const side of [-1, 1]) {
      cable(
        cohort,
        'appendice-silhouette',
        [
          [side * 0.09, height * 1.37, 0],
          [side * 0.2, height * (1.29 + (i % 2) * 0.26), 0.005],
          [side * 0.25, height * (1.28 + (i % 3) * 0.23), 0.03],
        ],
        0.045,
        paint,
      )
      oval(
        cohort,
        'oeil-silhouette',
        [0.026, 0.018, 0.011],
        [side * 0.042, height * 1.96, 0.102],
        0xb37e6e,
      )
    }
    return cohort
  })
}

export function makePossessedPink() {
  const { root } = makeCleaner(
    cleaners.find((hero) => hero.id === 'pink')!,
    false,
  )
  const head = root.getObjectByName('head')!
  head.traverse((node) => {
    if (/^(face-eye|eye-pupil|eye-sclera|clash-iris|clash-pupil)/.test(node.name))
      node.visible = false
  })
  for (const side of [-1, 1]) {
    const x = side * 0.076
    oval(head, 'oeil-sous-emprise', [0.042, 0.046, 0.017], [x, 0.008, 0.151], 0xf1dfdc)
    const loop = Array.from({ length: 36 }, (_, i) => {
      const a = i / 35
      const angle = a * Math.PI * 5.2
      const r = a * 0.037
      return [x + Math.cos(angle) * r, 0.008 + Math.sin(angle) * r, 0.171] as [
        number,
        number,
        number,
      ]
    })
    cable(head, 'spirale-d-emprise', loop, 0.0032, 0x5c2c51)
    cable(
      head,
      'maquillage-souillé',
      [
        [x - side * 0.016, -0.038, 0.169],
        [x + side * 0.014, -0.062, 0.156],
        [x + side * 0.008, -0.099, 0.148],
      ],
      0.012,
      0x8e4873,
    )
  }
  return root
}
