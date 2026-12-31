import * as T from 'three'
import {
  box,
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
import { debris, market, repairs } from '../models/sets'
import { grafino, motorcycle, wristSwitch } from '../models/machines'
import { buildCastModel } from '../../../../src/lib/scenery/meteor-city/cast/castModel'
import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import {
  amber,
  beam,
  bolt,
  instance,
  iron,
  navy,
  random,
  rust,
  slab,
  teal,
  type P,
} from './workshop-geometry'
import { carShell, facade, railArc, train } from './workshop-district'

export function detailWrist() {
  const root = wristSwitch()
  root.name = 'commande-poignet-macro'
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2
    const scale = i % 4 === 0 ? 0.025 : 0.014
    const mark = slab(root, 'graduation', {
      dimensions: [0.0028, scale * 0.46, 0.002],
      at: [Math.sin(angle) * 0.05, Math.cos(angle) * 0.05, 0.037],
      color: ink,
    })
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
    beam(rail, 'barreau-vertical', {
      a: [x, -0.098, 0.041],
      b: [x, 0.098, 0.041],
      width: 0.019,
      color: iron,
    })
  for (const y of [-0.1, 0, 0.1])
    beam(rail, 'barreau-horizontal', {
      a: [-0.174, y, 0.041],
      b: [0.174, y, 0.041],
      width: 0.017,
      color: iron,
    })
  for (const x of [-0.16, 0.16])
    beam(rail, 'tirant', { a: [x, 0.08, -0.13], b: [x, 0.1, 0.043], width: 0.022, color: steel })
  return root
}

export function dome() {
  const root = group('dome-protecteur-de-pink')
  const sphere = mesh(root, 'champ-hemispherique', {
    geometry: new T.SphereGeometry(2.3, 64, 28, 0, Math.PI * 2, 0, Math.PI / 2),
    color: 0xf654aa,
    at: [0, 0.08, 0],
    metal: 0,
  })
  sphere.material = new T.MeshStandardMaterial({
    color: 0xe75d9f,
    transparent: true,
    opacity: 0.22,
    emissive: 0xe5458d,
    emissiveIntensity: 0.58,
    side: T.DoubleSide,
    depthWrite: false,
  })
  torus(root, 'limite-du-champ', {
    major: 2.3,
    minor: 0.023,
    at: [0, 0.085, 0],
    color: 0xff94d0,
    metal: 0.21,
    glow: 1.85,
  }).rotation.x = Math.PI / 2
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
    cable(root, 'filament-champ', { points: path, radius: 0.009, color: 0xffa4d3 }).material =
      material(0xff9dd0, 0, 1.4)
  }
  return root
}

export function flightRing() {
  const root = group('balayeuse-annulaire-suspendue')
  for (const y of [-0.22, 0.13, 0.3])
    torus(root, 'anneau-structure', {
      major: 1.74 - (y > 0.28 ? 0.08 : 0),
      minor: 0.14,
      at: [0, y, 0],
      color: iron,
      metal: 0.42,
    }).rotation.x = Math.PI / 2
  torus(root, 'lumiere-sous-face', {
    major: 1.61,
    minor: 0.083,
    at: [0, -0.31, 0],
    color: amber,
    metal: 0.29,
    glow: 2.35,
  }).rotation.x = Math.PI / 2
  tube(root, 'moyeu-haut', {
    a: [0, -0.57, 0],
    b: [0, 0.76, 0],
    ra: 0.36,
    rb: 0.51,
    color: teal,
    sides: 18,
  })
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI
    beam(root, 'rayon-externe', {
      a: [0, 0.02, 0],
      b: [Math.cos(a) * 1.62, 0.11, Math.sin(a) * 1.62],
      width: 0.11,
      color: rust,
    })
  }
  return root
}

export function lamp() {
  const root = group('projecteur-industriel')
  const pivot = group('orientation-projecteur', root, [0, 1.15, 0])
  box(pivot, 'carter', {
    size: [0.69, 0.69, 0.65],
    at: [0, 0, 0],
    color: iron,
    radius: 0.132,
    metal: 0.38,
  })
  tube(pivot, 'abat-jour', {
    a: [0, 0, 0.17],
    b: [0, 0, 0.47],
    ra: 0.26,
    rb: 0.41,
    color: navy,
    sides: 24,
  })
  const lens = tube(pivot, 'optique', {
    a: [0, 0, 0.47],
    b: [0, 0, 0.495],
    ra: 0.359,
    rb: 0.358,
    color: ivory,
    sides: 40,
  })
  lens.material = material(0xffebc3, 0.13, 2.3)
  for (const s of [-1, 1])
    tube(root, 'jambe', {
      a: [s * 0.42, 0, -0.24],
      b: [s * 0.26, 1.12, -0.17],
      ra: 0.047,
      rb: 0.047,
      color: iron,
    })
  return root
}

export function adult(
  id: string,
  coat: number,
  { skin, hair = 'short' }: { skin: number; hair?: HumanProfile['hairStyle'] },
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
    const person = adult(`habitant-${i + 1}`, coat, {
      skin,
      hair: hair === 'wavy' ? 'curly' : hair,
    })
    instance(root, person, { at: [(i - 2) * 0.84, 0, 0] })
    if (i < 2) {
      const head = person.getObjectByName(`manga-head:habitant-${i + 1}`)
      if (head) {
        oval(head, 'casquette', { radii: [0.178, 0.05, 0.169], at: [0, 0.194, -0.02], color: coat })
        oval(head, 'visiere', { radii: [0.13, 0.017, 0.103], at: [0, 0.166, 0.134], color: coat })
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
    const shard = panel(torso, 'tôle-decarree', {
      points: [
        [-0.32, -0.22],
        [-0.24, 0.31],
        [0.05, 0.21],
        [0.29, 0.31],
        [0.32, 0.01],
        [0.13, -0.3],
      ],
      depth: 0.08,
      color: i % 4 ? iron : rust,
      at,
      bevel: 0.019,
    })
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
  instance(root, market(), { at: [-2.7, 0, -1.85] })
  instance(root, market(), { at: [2.62, 0, -1.6], scale: 0.91 })
  instance(root, railArc(25, -0.54, { end: 0.56 }), { at: [0.3, -0.1, -4.5] })
  instance(root, train(), { at: [1.4, 5.8, -6.12], scale: 0.99 })
  instance(root, facade(4.2, 6.8, {}), { at: [4.6, 0, -5.7] })
  instance(root, facade(4.9, 7.2, { d: 3.8, seed: 53 }), { at: [-5.7, 0, -7.1] })
  return root
}

export function toolBench() {
  const root = group('terrasse-et-moteurs')
  instance(root, repairs(), { at: [0, 0, -1.15] })
  box(root, 'etabli-exterieur', {
    size: [2.5, 0.15, 0.98],
    at: [-1.2, 0.87, 0.96],
    color: rust,
    radius: 0.038,
  })
  for (const x of [-2.26, -0.14])
    for (const z of [0.57, 1.36])
      beam(root, 'pied-etabli', { a: [x, 0.02, z], b: [x, 0.83, z], width: 0.085, color: iron })
  tube(root, 'turbine-noyau', {
    a: [-0.78, 1.15, 0.88],
    b: [-0.78, 1.15, 1.28],
    ra: 0.28,
    rb: 0.27,
    color: navy,
  })
  torus(root, 'turbine-corps', { major: 0.29, minor: 0.045, at: [-0.78, 1.15, 1.27], color: steel })
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2
    beam(root, 'aube', {
      a: [-0.78, 1.15, 1.31],
      b: [-0.78 + 0.273 * Math.cos(a), 1.15 + 0.273 * Math.sin(a), 1.265],
      width: 0.052,
      color: steel,
    })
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
  const cloth = mesh(root, 'serviette-plis', { geometry, color: ivory, at: [0, 0.44, 0] })
  cloth.material = new T.MeshStandardMaterial({ color: ivory, roughness: 0.94, side: T.DoubleSide })
  return root
}

export function salvageKit() {
  const root = group('kit-ferraille-et-epaves')
  instance(root, debris(), { at: [-1.8, 0, 1.1] })
  instance(root, carShell(), { at: [1.6, 0, -1.05], scale: 0.86, angle: 0.44 })
  instance(root, train(), { at: [2.37, 0, 1.12], scale: 0.45, angle: -0.29 })
  return root
}
