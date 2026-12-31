import { kurapikaSurfacePanel } from '@black-whale/scene-kit/tour/kurapikaGeometry'
import * as T from 'three'
import type {
  CostumeContext,
  SupportingDesign,
} from '../../src/lib/scenery/meteor-city/cast/castModel'
import { mangaChestSurface } from '@black-whale/scene-kit/tour/mangaBody'
import { profileFrameShape } from '@black-whale/scene-kit/tour/humanProfiles'
type V = [number, number, number]
function piece(
  ...[p, name, c, g, at]: [p: T.Object3D, name: string, c: number, g: T.BufferGeometry, at: V]
) {
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }))
  m.name = name
  m.position.set(...at)
  p.add(m)
  return m
}
function cord(
  ...[p, name, c, r, pts]: [p: T.Object3D, name: string, c: number, r: number, pts: V[]]
) {
  return piece(
    p,
    name,
    c,
    new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((a) => new T.Vector3(...a))), 20, r, 7),
    [0, 0, 0],
  )
}
function wrap(
  ...[p, name, c, stops, width = 1.2]: [
    p: T.Object3D,
    name: string,
    c: number,
    stops: number[][],
    width?: number,
  ]
) {
  const m = piece(
    p,
    name,
    c,
    new T.LatheGeometry(
      stops.map(([r, y]) => new T.Vector2(r, y)),
      32,
    ),
    [0, 0, 0],
  )
  m.scale.set(width, 1, 0.91)
  return m
}
function stitch(
  ...[{ rig, profile }, c, r, xy]: [arg0: CostumeContext, c: number, r: number, xy: number[][]]
) {
  const n = profileFrameShape(profile).neck
  const pts: V[] = xy.map(([x, y]) => [
    x,
    (y - 1.12) * n,
    mangaChestSurface(profile, x, y * n) + 0.013,
  ])
  cord(rig.torso, 'Bordure', c, r, pts)
}
export function clanTunic(ctx: CostumeContext, mother: boolean) {
  const { profile, rig } = ctx
  const trim = profile.accent
  const hem = mother ? -0.65 : -0.28
  wrap(rig.pelvis, 'Surcot', profile.jacket, [
    [0.228, hem],
    [0.205, hem * 0.43],
    [0.176, 0.068],
    [0.16, 0.144],
  ])
  wrap(rig.pelvis, 'Galon de laine', trim, [
    [0.23, hem],
    [0.228, hem + 0.026],
  ])
  wrap(rig.pelvis, 'Ceinture tissée', mother ? 0x774035 : 0x43332a, [
    [0.19, -0.009],
    [0.182, 0.077],
  ])
  wrap(rig.torso, 'Col montant', trim, [
    [0.11, 0.26],
    [0.086, 0.335],
  ])
  for (const s of [-1, 1]) {
    stitch(ctx, trim, 0.009, [
      [0.108 * s, 1.407],
      [0.079 * s, 1.352],
      [0.03 * s, 1.29],
      [0, 1.265],
    ])
    const top = rig.arms[s === -1 ? 0 : 1]
    wrap(
      top,
      'Bande de manche',
      trim,
      [
        [0.084, -0.238],
        [0.086, -0.207],
      ],
      1.03,
    )
    const brooch = piece(
      top,
      'Broderie',
      trim,
      new T.BoxGeometry(0.046, 0.046, 0.014),
      [0, -0.116, 0.081],
    )
    brooch.rotation.z = Math.PI / 4
  }
  stitch(ctx, trim, 0.008, [
    [0, 1.264],
    [0, 1.15],
    [0, 1.034],
    [0, 0.975],
  ])
  if (mother) {
    for (const s of [-1, 1])
      cord(rig.head, 'Mèche de côté', profile.hair, 0.021, [
        [s * 0.122, 0.113, 0.113],
        [s * 0.153, 0.02, 0.094],
        [s * 0.16, -0.122, 0.051],
        [s * 0.121, -0.21, 0.083],
      ])
  } else {
    for (const leg of rig.knees)
      wrap(
        leg,
        'Botte',
        0x51372c,
        [
          [0.069, -0.428],
          [0.081, -0.18],
          [0.082, -0.153],
        ],
        1.09,
      )
  }
}
function panel(
  ...[ctx, name, c, pts, lift = 0.013]: [
    ctx: CostumeContext,
    name: string,
    c: number,
    pts: number[][],
    lift?: number,
  ]
) {
  const { rig, profile } = ctx,
    n = profileFrameShape(profile).neck
  const geometry = kurapikaSurfacePanel(T, {
    points: pts.map(([x, y]) => [x, y * n, 0]),
    depth: (x, y) => mangaChestSurface(profile, x, y) + lift,
  })
  piece(rig.torso, name, c, geometry, [0, -1.12 * n, 0])
}
function vest(ctx: CostumeContext) {
  const { profile, rig, model } = ctx
  wrap(
    rig.pelvis,
    'Bas de veste',
    profile.jacket,
    [
      [0.212, -0.108],
      [0.214, 0.01],
      [0.199, 0.178],
    ],
    1.15,
  )
  wrap(
    rig.pelvis,
    'Ceinturon',
    0x342929,
    [
      [0.217, 0.071],
      [0.21, 0.141],
    ],
    1.16,
  )
  piece(rig.pelvis, 'Boucle', 0xbf955c, new T.BoxGeometry(0.091, 0.059, 0.022), [0, 0.104, 0.2])
  const skin = new T.MeshBasicMaterial({ color: profile.skin })
  for (let j = 0; j < 2; j++) {
    const arm = rig.arms[j],
      elbow = model.joints.elbows[j]
    for (const part of [arm.children[0], arm.children[2], elbow.children[0]]) {
      const mesh = part?.children[1]
      if (mesh instanceof T.Mesh) mesh.material = skin
    }
    const cuff = elbow.getObjectByName('sleeve-cuff')
    if (cuff) cuff.visible = false
    wrap(
      elbow,
      'Bracelet',
      0x412d26,
      [
        [0.054, -0.245],
        [0.057, -0.184],
      ],
      1.12,
    )
  }
}
function leader(ctx: CostumeContext) {
  vest(ctx)
  panel(ctx, 'Débardeur', 0xa72133, [
    [-0.124, 1.42],
    [0.124, 1.42],
    [0.014, 1.075],
    [-0.014, 1.075],
  ])
  for (const s of [-1, 1])
    panel(
      ctx,
      'Revers',
      0xe5e3dd,
      [
        [s * 0.113, 1.422],
        [s * 0.188, 1.358],
        [s * 0.12, 1.31],
        [s * 0.164, 1.272],
        [0, 1.056],
      ],
      0.021,
    )

  const { rig, profile } = ctx
  for (let j = 0; j < 10; j++) {
    const z = 0.143 - j * 0.032,
      h = 0.216 + 0.134 * Math.sin(0.4 + j * 0.34)
    const spike = piece(
      rig.head,
      'Crête',
      j % 3 === 0 ? 0xfbe8cb : profile.hair,
      new T.ConeGeometry(0.076, h, 7),
      [0, 0.144 + h * 0.363, z],
    )
    spike.scale.z = 0.88
    spike.rotation.x = 0.22 - j * 0.071
    spike.rotation.z = 0.39 * Math.sin(j * 2.7)
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      cord(rig.head, 'Tempe rasée', 0x623a29, 0.006, [
        [s * 0.149, 0.09 - j * 0.028, 0.098],
        [s * 0.186, 0.083 - j * 0.03, 0.016],
        [s * 0.153, 0.036 - j * 0.026, -0.097],
      ])
    stitch(ctx, 0x684338, 0.005, [
      [0.159 * s, 1.384],
      [0.107 * s, 1.308],
      [0.123 * s, 1.258],
      [0.032 * s, 1.12],
    ])
  }
  const nose = piece(
    rig.head,
    'Nez busqué',
    profile.skin,
    new T.ConeGeometry(0.036, 0.122, 10),
    [0, -0.047, 0.204],
  )
  nose.rotation.x = 1.91
  for (let i = 0; i < 15; i++) {
    const a = (i / 14 - 0.5) * Math.PI
    const link = piece(rig.torso, 'Maillon', 0xcfad63, new T.TorusGeometry(0.021, 0.005, 6, 12), [
      0.158 * Math.sin(a),
      0.326 - 0.11 * Math.cos(a),
      0.048 + 0.136 * Math.cos(a),
    ])
    link.rotation.y = a + (i % 2 ? 0.91 : 0)
  }
  piece(
    rig.torso,
    'Pendentif',
    0xc89b50,
    new T.BoxGeometry(0.061, 0.077, 0.014),
    [0, 0.154, 0.193],
  ).rotation.z = 0.785
}
function short(ctx: CostumeContext) {
  const { rig, profile } = ctx
  for (const s of [-1, 1]) {
    const j = s === -1 ? 0 : 1
    wrap(
      rig.legs[j],
      'Pantalon bouffant',
      profile.trousers,
      [
        [0.12, -0.455],
        [0.144, -0.31],
        [0.129, -0.14],
        [0.107, 0.018],
      ],
      1.01,
    )
    wrap(
      rig.knees[j],
      'Guêtre ample',
      profile.trousers,
      [
        [0.075, -0.407],
        [0.14, -0.27],
        [0.126, 0.028],
      ],
      1.03,
    )
    stitch(ctx, 0x923630, 0.024, [
      [s * 0.114, 1.417],
      [s * 0.116, 1.316],
      [s * 0.091, 1.122],
      [s * 0.079, 0.876],
    ])
    for (let k = 0; k < 4; k++) {
      const mark = piece(
        rig.head,
        'Tache de rousseur',
        0x744434,
        new T.SphereGeometry(0.006, 6, 5),
        [s * (0.057 + 0.015 * k), -0.045 - 0.014 * (k % 2), 0.159 - 0.007 * k],
      )
      mark.scale.z = 0.78
    }
  }
  wrap(rig.pelvis, 'Large ceinture', 0x532e29, [
    [0.18, -0.034],
    [0.172, 0.07],
  ])
}
function fur(ctx: CostumeContext) {
  vest(ctx)
  const { rig, profile } = ctx
  for (const s of [-1, 1])
    stitch(ctx, 0xaf8050, 0.007, [
      [s * 0.117, 1.373],
      [s * 0.066, 1.238],
      [s * 0.021, 1.142],
      [s * 0.023, 0.957],
    ])
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14
    const tuft = piece(
      rig.torso,
      'Col en fourrure',
      i % 3 ? 0xe7d5ad : 0xc2ab82,
      new T.IcosahedronGeometry(0.088, 1),
      [0.212 * Math.sin(a), 0.282 - 0.064 * Math.cos(a), 0.165 * Math.cos(a)],
    )
    tuft.scale.set(0.94, 1.14 + 0.27 * Math.sin(i * 12), 1.09)
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const lock = piece(
        rig.head,
        'Mèche latérale',
        profile.hair,
        new T.ConeGeometry(0.056, 0.18, 7),
        [s * (0.164 + i * 0.018), 0.146 - 0.055 * i, -0.028 * i],
      )
      lock.rotation.z = -s * (0.91 + i * 0.27)
    }
}
const variants: SupportingDesign[] = [
  {
    id: 'pere',
    label: 'Père de Kurapika',
    profile: {
      build: 'average',
      height: 1.04,
      face: 'narrow',
      hairStyle: 'short',
      hair: 0x362a26,
      skin: 0xd9ac89,
      expression: 'neutral',
      faceFeatures: { eyes: 'narrow' },
      jacket: 0x275c9c,
      shirt: 0xfdf6e9,
      trousers: 0x595765,
      accent: 0xe5c353,
    },
    decorate: (c) => clanTunic(c, false),
  },
  {
    id: 'mere',
    label: 'Mère de Kurapika',
    profile: {
      build: 'slim',
      height: 0.94,
      face: 'round',
      hairStyle: 'bob',
      hair: 0xd2ab67,
      skin: 0xf0c7a3,
      expression: 'neutral',
      jacket: 0x793f90,
      shirt: 0xfff7ea,
      trousers: 0x54383a,
      accent: 0xe7c46b,
    },
    decorate: (c) => clanTunic(c, true),
  },
  {
    id: 'meneur',
    label: 'Meneur · crête',
    profile: {
      height: 1.11,
      build: 'broad',
      shoulders: 1.09,
      face: 'square',
      hairStyle: 'shaved',
      hair: 0xeddbb6,
      skin: 0xecc3a6,
      expression: 'hostile',
      faceFeatures: { eyes: 'narrow', brow: 1.55, jaw: 0.154, chin: 0.24, mouth: 0.093 },
      jacket: 0xf6f4f0,
      shirt: 0xa41f31,
      trousers: 0x35323d,
      accent: 0x724033,
    },
    decorate: leader,
  },
  {
    id: 'bretelles',
    label: 'Complice · bretelles',
    profile: {
      height: 0.87,
      build: 'average',
      face: 'round',
      faceFeatures: { mouth: 0.088, eyes: 'narrow', brow: 1.26 },
      hairStyle: 'curtain',
      hair: 0xbb5733,
      skin: 0xe2a27d,
      expression: 'severe',
      jacket: 0xe9e2d5,
      shirt: 0xf6ece0,
      trousers: 0x433735,
      accent: 0x9a482e,
    },
    decorate: short,
  },
  {
    id: 'fourrure',
    label: 'Complice · col de fourrure',
    profile: {
      height: 1.025,
      build: 'broad',
      face: 'narrow',
      hairStyle: 'spiked',
      hair: 0xddd2ae,
      skin: 0xb98967,
      expression: 'severe',
      faceFeatures: { eyes: 'heavy' },
      jacket: 0x728450,
      shirt: 0x485932,
      trousers: 0x544b3d,
      accent: 0xcdab7b,
    },
    decorate: fur,
  },
]
export const supporting: SupportingDesign[] = variants.map((d) => ({
  ...d,
  profile: {
    frame: 'adult',
    likeness: 'tome0-' + d.id,
    clothing: 'civilian',
    signatures: [],
    ...d.profile,
  },
}))
