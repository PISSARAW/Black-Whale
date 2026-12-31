import { tourHands } from './hands'
import * as T from 'three'
import {
  buildSupporting,
  type SupportingDesign,
  type CostumeContext,
} from '../../src/lib/scenery/meteor-city/cast/castModel'
import type { HairStyle, Signature } from '@black-whale/scene-kit/tour/humanProfiles'
import { settleOn } from '../succession-opening/onirique/contact'
import { clanTunic } from './supporting'

type Accessory = 'paper' | 'basket' | 'bag' | 'parcel' | 'apron' | 'scarf' | 'none' | 'cap'
type Entry = [
  id: string,
  label: string,
  hair: HairStyle,
  height: number,
  coat: number,
  prop: Accessory,
  signature?: Signature,
]
const clan: Entry[] = [
  ['examinateur', 'Examinateur aux lunettes', 'curtain', 1.03, 0x51458a, 'paper', 'glasses-round'],
  ['candidate', 'Candidate · cheveux relevés', 'bun', 0.91, 0x36a999, 'none'],
  ['candidat-clair', 'Candidat · cheveux clairs', 'spiked', 1.045, 0x8270b9, 'none'],
  ['candidat-brun', 'Candidat · cheveux courts', 'short', 0.99, 0x293f63, 'none'],
  ['voisine-panier', 'Villageoise au panier', 'long', 0.97, 0xaf6031, 'basket'],
  ['voisine-chignon', 'Villageoise au chignon', 'bun', 0.94, 0x7c4291, 'basket'],
  ['ancien-barbe', 'Ancien du clan', 'bald-crown', 0.93, 0x26589c, 'none', 'beard-full'],
  ['villageois-boucles', 'Villageois aux boucles', 'curly', 1.01, 0x257c71, 'none'],
  ['villageois-gilet', 'Villageois au gilet', 'swept', 0.95, 0x4969ab, 'parcel'],
  ['enfant-clan', 'Enfant du village', 'bob', 0.63, 0xd66c87, 'none'],
  ['cadet-clan', 'Cadet du village', 'bowl', 0.69, 0x217eb0, 'none'],
  ['ainee-clan', 'Aînée du clan', 'ponytail', 0.88, 0x714195, 'scarf'],
]
const witnesses: Entry[] = [
  ['temoin', 'Dame aux lunettes', 'bun', 0.81, 0x755567, 'scarf', 'glasses-rectangular'],
  ['accompagnatrice', 'Accompagnatrice de la dame', 'long', 0.98, 0x436d74, 'bag'],
  ['cliente-carre', 'Cliente au carré', 'bob', 0.93, 0xb65a43, 'bag'],
  ['client-bonnet', 'Client au bonnet', 'short', 0.97, 0x746046, 'cap'],
  ['cliente-frange', 'Cliente à la frange', 'hime', 0.95, 0x65638a, 'scarf'],
  ['passant-veste', 'Passant à la veste bleue', 'swept', 1.04, 0x33465d, 'paper'],
  ['riverain', 'Riverain à la moustache', 'military', 1, 0x735442, 'none', 'moustache'],
  ['voisine-rue', 'Riveraine au cabas', 'ponytail', 0.99, 0x907040, 'basket'],
  ['client-col', 'Client au col relevé', 'slicked-back', 1.07, 0x463d48, 'scarf'],
  ['adolescent', 'Jeune du quartier', 'curly', 0.87, 0x945736, 'none'],
  ['vendeur-jouets', 'Employé du rayon jouets', 'short', 1.01, 0x516362, 'apron'],
  ['cliente-parcel', 'Cliente au colis', 'bun', 0.92, 0x8e4764, 'parcel'],
]
const traders: Entry[] = [
  ['primeur', 'Marchand de fruits', 'curly', 1.02, 0x924936, 'apron'],
  ['marchande', 'Marchande de légumes', 'bun', 0.95, 0x395c68, 'apron'],
  ['livreur', 'Livreur de la place', 'military', 1.04, 0x596c51, 'parcel'],
  ['vendeur', 'Vendeur à la casquette', 'short', 0.97, 0x635175, 'cap'],
  ['vendeuse', 'Vendeuse au foulard', 'bob', 0.93, 0xa26738, 'scarf'],
  ['marche-enfant', 'Enfant du marché', 'bowl', 0.65, 0x8a4432, 'none'],
  ['marche-parent', 'Parent au panier', 'ponytail', 0.99, 0x455475, 'basket'],
  [
    'marche-lecteur',
    'Lecteur du journal',
    'slicked-back',
    1.015,
    0x52534e,
    'paper',
    'glasses-round',
  ],
  ['porteur', 'Porteur de caisses', 'shaved', 1.09, 0x315e60, 'parcel'],
  ['ecoliere', 'Écolière', 'bob', 0.7, 0xa65447, 'bag'],
  ['client-rue', 'Acheteur à la barbe', 'short', 0.98, 0x885d44, 'bag', 'goatee'],
  ['fleuriste', 'Marchande au panier', 'long', 0.95, 0x545e37, 'basket'],
]
const helpers: Entry[] = [
  ['aide-chale', 'Cliente au châle · côté Kurapika', 'bun', 0.95, 0x964f42, 'scarf'],
  [
    'aide-lunettes',
    'Client aux lunettes · côté Kurapika',
    'swept',
    1.04,
    0x445470,
    'none',
    'glasses-round',
  ],
  ['aide-tablier', 'Cliente au tablier · côté Pairo', 'bob', 0.96, 0x377566, 'apron'],
  ['aide-moustache', 'Client moustachu · côté Pairo', 'curly', 1.03, 0x996c39, 'none', 'moustache'],
  ['appel-rue', 'Habitant qui interpelle le groupe', 'ponytail', 1.01, 0x415c50, 'cap'],
  ['manche', 'Habitant au bâton', 'short', 0.91, 0x84624e, 'apron'],
  ['voyageuse-rapport', 'Voyageuse du rapport · étude hors champ', 'long', 0.97, 0x73546a, 'bag'],
]
const groups = [clan, witnesses, traders, helpers]
const hairColors = [
  0x3c2d26, 0x251f24, 0xd3a064, 0x513328, 0x7d4830, 0x282229, 0x938271, 0x553229, 0x342d31,
  0xb37440, 0x332427, 0x655241,
]
const tones = [0xe9bb91, 0xb97855, 0xf2ccaa, 0xcc9469, 0xb5805f, 0xe6b28c]
function accessory({ model, rig, profile }: CostumeContext, prop: Accessory, id: string) {
  const hand = model.joints.hands[0]
  const shape = (
    ...[into, geom, c, x, y, z, name]: [
      into: T.Object3D,
      geom: T.BufferGeometry,
      c: number,
      x: number,
      y: number,
      z: number,
      name: string,
    ]
  ) => {
    const m = new T.Mesh(geom, new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }))
    m.name = name
    m.position.set(x, y, z)
    into.add(m)
    return m
  }
  if (prop === 'none') return
  if (prop === 'scarf') {
    const ring = shape(
      rig.torso,
      new T.TorusGeometry(0.134, 0.048, 8, 28),
      profile.accent,
      0,
      0.273,
      0,
      'Écharpe',
    )
    ring.rotation.x = Math.PI / 2
    shape(
      rig.torso,
      new T.BoxGeometry(0.091, 0.302, 0.038),
      profile.accent,
      -0.063,
      0.139,
      0.147,
      'Pan de tissu',
    ).rotation.z = -0.2
  } else if (prop === 'apron') {
    shape(rig.torso, new T.BoxGeometry(0.247, 0.52, 0.032), 0xdbbf8d, 0, -0.035, 0.154, 'Bavette')
    for (const s of [-1, 1])
      shape(
        rig.torso,
        new T.BoxGeometry(0.035, 0.21, 0.03),
        0xbd9967,
        s * 0.084,
        0.245,
        0.132,
        'Bretelle',
      ).rotation.x = -0.37
    shape(rig.pelvis, new T.BoxGeometry(0.434, 0.412, 0.028), 0xccb286, 0, -0.071, 0.175, 'Tablier')
    shape(rig.pelvis, new T.BoxGeometry(0.24, 0.107, 0.026), 0x926946, 0, -0.135, 0.199, 'Poche')
  } else if (prop === 'cap') {
    shape(
      rig.head,
      new T.SphereGeometry(0.205, 20, 10, 0, Math.PI * 2, 0, 1.66),
      profile.accent,
      0,
      0.102,
      0,
      'Bonnet',
    ).scale.y = 0.87
    shape(
      rig.head,
      new T.CylinderGeometry(0.213, 0.21, 0.057, 24),
      profile.accent,
      0,
      0.103,
      0,
      'Revers',
    )
  } else if (prop === 'paper' || prop === 'parcel') {
    const paper = prop === 'paper'
    const g = new T.Group()
    hand.add(g)
    g.position.set(0.17, -0.045, 0.056)
    g.rotation.x = paper ? 0.65 : 1.45
    shape(
      g,
      new T.BoxGeometry(0.36, paper ? 0.026 : 0.222, 0.26),
      paper ? 0xf9edcb : 0xbd884e,
      0,
      0,
      0,
      paper ? 'Feuille' : 'Paquet',
    )
    if (paper)
      for (let k = 0; k < 6; k++)
        shape(
          g,
          new T.BoxGeometry(0.19 + 0.045 * Math.sin(k), 0.002, 0.007),
          0x60534b,
          0,
          0.014,
          k * 0.031 - 0.074,
          'Écriture',
        )
    else
      for (const s of [-1, 1])
        shape(g, new T.BoxGeometry(0.017, 0.226, 0.264), 0xffdc98, s * 0.093, 0, 0, 'Ficelle')
  } else {
    const g = new T.Group()
    hand.add(g)
    g.position.set(-0.05, -0.204, 0)
    const basket = prop === 'basket'
    shape(
      g,
      new T.TorusGeometry(0.134, 0.013, 6, 20, Math.PI),
      0x6c4026,
      0,
      0.045,
      0,
      'Anse',
    ).rotation.y = Math.PI / 2
    if (basket) {
      shape(g, new T.CylinderGeometry(0.183, 0.122, 0.177, 20), 0xb17b43, 0, -0.032, 0, 'Panier')
      for (let j = 0; j < 5; j++)
        shape(
          g,
          new T.TorusGeometry(0.128 + j * 0.014, 0.008, 6, 22),
          0xd29b5c,
          0,
          -0.105 + j * 0.036,
          0,
          'Osier',
        ).rotation.x = Math.PI / 2
      for (let j = 0; j < 6; j++)
        shape(
          g,
          new T.IcosahedronGeometry(0.056, 1),
          [0xc35d32, 0xc79942, 0x74843a][j % 3],
          0.109 * Math.cos(j * 1.05),
          0.079,
          0.109 * Math.sin(j * 1.05),
          'Fruit',
        )
    } else shape(g, new T.BoxGeometry(0.154, 0.274, 0.306), profile.accent, 0, -0.085, 0, 'Cabas')
  }
  if (id === 'temoin') rig.figure.rotation.x = 0.085
}
function design(entry: Entry, i: number, section: number): SupportingDesign {
  const [id, label, hairStyle, height, jacket, prop, signature] = entry
  const child = height < 0.75,
    old = ['temoin', 'ancien-barbe', 'ainee-clan', 'examinateur'].includes(id)
  const slim = section === 0 || child || [1, 2, 4, 7, 9, 11].includes(i)
  return {
    id,
    label,
    profile: {
      likeness: 'tome0-' + id,
      frame: child ? 'child' : 'adult',
      height,
      build: slim ? 'slim' : 'average',
      shoulders: slim ? 0.96 : 1.04,
      face: child || i % 3 === 1 ? 'round' : i % 3 === 0 ? 'narrow' : 'square',
      expression: old ? 'tired' : i % 4 === 0 ? 'severe' : 'neutral',
      hairStyle,
      hair: old ? 0xbcb2a0 : hairColors[(i + section * 3) % 12],
      skin: tones[(i + section * 2) % 6],
      jacket,
      shirt: section === 0 ? 0xfff8ea : 0xeadaac,
      trousers:
        section === 0
          ? [0x625e68, 0xf6ebd0, 0xc0ad81, 0xf4f1e7][i % 4]
          : [0x42353a, 0x555048, 0x343d49, 0x674936][i % 4],
      accent:
        section === 0
          ? [
              0xe8c369, 0xf6ce6b, 0x443765, 0xe4c36b, 0xf0c34b, 0xe3b3e8, 0xe4bc4c, 0x113e43,
              0xcddcf5, 0x913955, 0xf6cb61, 0xeabe57,
            ][i]
          : [0xc48854, 0xc4a97b, 0x798c73, 0x86453a][i % 4],
      signatures: signature ? [signature] : [],
      clothing: 'civilian',
      faceFeatures: {
        eyes: child ? 'round' : old ? 'heavy' : i % 3 ? 'almond' : 'narrow',
        brow: 0.85 + (i % 4) * 0.13,
      },
    },
    decorate(ctx) {
      if (!section) clanTunic(ctx, [1, 4, 5, 11].includes(i))
      else {
        const skirt =
          (section === 3 ? [0, 2, 6] : [0, 1, 2, 4, 7, 11]).includes(i) &&
          !child &&
          prop !== 'apron'
        const mesh = new T.Mesh(
          new T.LatheGeometry(
            [
              new T.Vector2(skirt ? 0.263 : 0.186, skirt ? -0.61 : -0.11),
              new T.Vector2(0.172, 0.033),
              new T.Vector2(0.161, 0.143),
            ],
            24,
          ),
          new T.MeshLambertMaterial({
            color: skirt ? ctx.profile.trousers : jacket,
            side: T.DoubleSide,
          }),
        )
        mesh.name = skirt ? 'Jupe' : 'Bas de veste'
        mesh.scale.set(1.19, 1, 0.9)
        ctx.rig.pelvis.add(mesh)
      }
      accessory(ctx, prop, id)
      if (id === 'manche') {
        const pole = new T.Mesh(
          new T.CylinderGeometry(0.025, 0.038, 1.31, 12),
          new T.MeshLambertMaterial({ color: 0x75462c }),
        )
        pole.name = 'Bâton'
        pole.rotation.z = -0.66
        pole.position.y = -0.065
        ctx.model.joints.hands[0].add(pole)
      }
      if (id === 'voyageuse-rapport') {
        const hat = new T.Mesh(
          new T.CylinderGeometry(0.22, 0.31, 0.082, 28),
          new T.MeshLambertMaterial({ color: 0xc19660 }),
        )
        hat.name = 'Chapeau de route'
        hat.position.y = 0.194
        ctx.rig.head.add(hat)
      }
    },
  }
}
const catalogue = groups.map((list, s) => list.map((entry, i) => design(entry, i, s)))
export type Mark = [index: number, x: number, z: number, yaw: number, level?: number]
export function castGroup(
  ...[p, section, marks, studio = false]: [
    p: T.Object3D,
    section: number,
    marks: Mark[],
    studio?: boolean,
  ]
) {
  for (const [index, x, z, yaw, level = 0] of marks) {
    const spec = catalogue[section][index],
      prop = groups[section][index][5]
    const { model, rig, profile } = buildSupporting(spec)
    const root = model.root
    root.name = spec.label
    root.userData = {
      ...root.userData,
      role: spec.id,
      rig: 'Tour',
      height: spec.profile!.height! * 1.98,
      level,
    }
    p.add(root)
    root.position.set(x, 0, z)
    model.animate(index * 0.27, 'idle')
    tourHands(root, profile)
    root.rotation.y = yaw
    const carry = prop === 'paper' || prop === 'parcel'
    rig.arms.forEach((a, j) => {
      a.rotation.z =
        (j ? 1 : -1) * (0.13 + (j === 0 && ['basket', 'bag'].includes(prop) ? 0.12 : 0))
      a.rotation.x = carry ? -0.47 : 0.02
      model.joints.elbows[j].rotation.x = carry ? -0.98 : j === 1 && index % 3 === 0 ? -0.44 : -0.15
      if (carry) a.rotation.z = j ? -0.075 : 0.075
    })
    if (!studio && !carry) {
      if (section === 1 && [0, 1, 6, 9].includes(index)) {
        const side = index === 1 ? 0 : 1
        rig.arms[side].rotation.x = index === 0 ? -1.28 : -0.79
        model.joints.elbows[side].rotation.x = index === 0 ? -0.3 : -0.7
      } else if (index % 3 === 1) {
        rig.arms[1].rotation.x = -0.53
        model.joints.elbows[1].rotation.x = -1.05
      } else if (index % 4 === 2) {
        rig.arms[0].rotation.z = -0.41
        model.joints.elbows[0].rotation.x = -0.82
      }
    }
    rig.head.rotation.y = studio ? 0 : Math.sin(index * 3.7) * 0.23
    rig.head.rotation.x = carry ? 0.17 : section === 1 && !studio ? 0.1 : 0
    root.traverse((m) => {
      if (m instanceof T.Mesh) m.castShadow = true
    })
    settleOn(root, model.joints.feet, level + 0.006)
    root.userData.baseY = root.position.y - level
  }
}
export function lineUp(p: T.Object3D, section: number) {
  const base = new T.Mesh(
    new T.BoxGeometry(7.5, 1.81, 1.42),
    new T.MeshLambertMaterial({ color: 0x485453 }),
  )
  base.position.set(0, 0.905, -0.86)
  base.name = 'Estrade'
  base.receiveShadow = true
  p.add(base)
  const marks: Mark[] = groups[section].map((_, i) => {
    const back = i < 6
    return [
      i,
      ((i % 6) - 2.5) * 1.045 + (back ? -0.22 : 0.22),
      back ? -0.88 : 0.61,
      0,
      back ? 1.81 : 0,
    ]
  })
  castGroup(p, section, marks, true)
}
