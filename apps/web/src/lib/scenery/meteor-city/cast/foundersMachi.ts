import * as THREE from 'three'
import { mergeHumanDetails } from '@black-whale/scene-kit/tour/humanDetailGeometry'
import { profileFrameShape } from '@black-whale/scene-kit/tour/humanProfiles'
import {
  kurapikaLock,
  kurapikaPanel,
  type Point3,
} from '@black-whale/scene-kit/tour/kurapikaGeometry'
import { mangaChestSurface } from '@black-whale/scene-kit/tour/mangaBody'
import { founderWardrobe } from '../../founders/foundingWardrobe'
import type { CostumeContext, FounderDesign } from './castModel'

type Garment = {
  name: string
  colour: number
  at?: Point3
}

function piece(parent: THREE.Object3D, geometry: THREE.BufferGeometry, detail: Garment) {
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshLambertMaterial({ color: detail.colour, side: THREE.DoubleSide }),
  )
  mesh.name = detail.name
  if (detail.at) mesh.position.set(...detail.at)
  parent.add(mesh)
  return mesh
}

function tube(points: readonly Point3[], radius: number) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
  return new THREE.TubeGeometry(curve, Math.max(6, points.length * 3), radius, 6, false)
}

function tailoringPoint(context: CostumeContext, x: number, y: number): Point3 {
  const height = y * profileFrameShape(context.profile).neck
  const depth = mangaChestSurface(context.profile, x, height) + 0.006
  return [x, height - context.rig.torso.position.y, depth]
}

type Point2 = readonly [number, number]

function garmentPanel(context: CostumeContext, points: readonly Point2[], detail: Garment) {
  const surface = points.map(([x, y]) => tailoringPoint(context, x, y))
  piece(context.rig.torso, kurapikaPanel(THREE, surface), detail)
}

function addTailoring(
  context: CostumeContext,
  contours: readonly (readonly Point2[])[],
  detail: Garment & { width?: number },
) {
  const seams = contours.map((outline) =>
    tube(
      outline.map(([x, y]) => tailoringPoint(context, x, y)),
      detail.width ?? 0.003,
    ),
  )
  piece(context.rig.torso, mergeHumanDetails(seams), detail)
}

function exposeArms({ rig, model, profile }: CostumeContext) {
  const skin = new THREE.MeshLambertMaterial({ color: profile.skin })
  for (const [index, arm] of rig.arms.entries()) {
    const elbow = model.joints.elbows[index]
    for (const group of [arm.children[0], arm.children[2], elbow.children[0]]) {
      const surface = group.children[1]
      if (surface instanceof THREE.Mesh) surface.material = skin
    }
  }
}

function machiChild(context: CostumeContext) {
  const { rig, profile } = context
  exposeArms(context)
  const wings = [
    kurapikaLock(THREE, {
      points: [
        [0, 0.172, -0.07],
        [0, 0.269, -0.09],
        [-0.037, 0.32, -0.114],
        [-0.094, 0.278, -0.153],
      ],
      width: 0.079,
      depth: 0.044,
    }),
    kurapikaLock(THREE, {
      points: [
        [0.008, 0.213, -0.061],
        [0.03, 0.288, -0.083],
        [0.082, 0.322, -0.098],
        [0.129, 0.297, -0.135],
      ],
      width: 0.056,
      depth: 0.037,
    }),
    kurapikaLock(THREE, {
      points: [
        [0, 0.235, -0.079],
        [0.014, 0.307, -0.09],
        [0.01, 0.372, -0.124],
        [-0.012, 0.392, -0.137],
      ],
      width: 0.043,
      depth: 0.028,
    }),
  ]
  piece(rig.head, mergeHumanDetails(wings), {
    name: 'machi-child-tied-crown',
    colour: profile.hair,
  })
  const hairTie = new THREE.TorusGeometry(0.039, 0.008, 7, 18).rotateX(Math.PI / 2)
  piece(rig.head, hairTie, {
    name: 'machi-child-hair-tie',
    colour: 0x784b53,
    at: [0, 0.264, -0.078],
  })

  // The bib and the skirt join at the hips and follow the original body pivots.
  const skirtRings = [
    [0.185, -0.23],
    [0.188, -0.217],
    [0.164, -0.084],
    [0.141, 0.066],
  ]
  const skirt = new THREE.LatheGeometry(
    skirtRings.map(([radius, y]) => new THREE.Vector2(radius, y)),
    24,
  ).scale(1, 1, 0.72)
  piece(rig.pelvis, skirt, { name: 'machi-child-apron-skirt', colour: profile.jacket })
  garmentPanel(
    context,
    [
      [-0.095, 1.382],
      [-0.066, 1.405],
      [-0.04, 1.264],
      [0.04, 1.264],
      [0.066, 1.403],
      [0.095, 1.382],
      [0.105, 1.13],
      [0.085, 0.81],
      [-0.085, 0.81],
      [-0.105, 1.13],
    ],
    { name: 'machi-child-apron-bib', colour: profile.jacket },
  )
  const stripes = [1.29, 1.31, 1.33, 1.35].map(
    (y) =>
      [
        [-0.045, y],
        [0, y],
        [0.045, y],
      ] as const,
  )
  addTailoring(context, stripes, { name: 'machi-child-striped-neckline', colour: profile.accent })
}

function phinksWatchCap({ rig }: CostumeContext) {
  const rings = [
    [0.186, 0.073],
    [0.19, 0.101],
    [0.181, 0.171],
    [0.138, 0.341],
    [0.114, 0.37],
    [0.061, 0.392],
    [0, 0.397],
  ]
  const crown = new THREE.LatheGeometry(
    rings.map(([radius, y]) => new THREE.Vector2(radius, y)),
    36,
  ).scale(1, 1, 0.88)
  piece(rig.head, crown, { name: 'phinks-child-ribbed-cap', colour: 0x695940 })
  const ribs = Array.from({ length: 28 }, (_, i) => {
    const angle = (2 * Math.PI * i) / 28
    return tube(
      rings
        .slice(0, -2)
        .map(([radius, y]) => [
          (radius + 0.001) * Math.sin(angle),
          y,
          (radius * 0.88 + 0.001) * Math.cos(angle),
        ]),
      0.0045,
    )
  })
  piece(rig.head, mergeHumanDetails(ribs), { name: 'phinks-child-cap-knit', colour: 0x8c7852 })
}

function phinksHoodie(context: CostumeContext) {
  const { rig, profile } = context
  const hood = new THREE.SphereGeometry(1, 18, 12).scale(0.128, 0.123, 0.09)
  piece(rig.torso, hood, {
    name: 'phinks-folded-hood',
    colour: profile.jacket,
    at: [0, 0.27, -0.095],
  })
  addTailoring(
    context,
    [
      [
        [0.003, 1.433],
        [0.002, 1.31],
        [0, 1.18],
        [0.002, 1.03],
        [0, 0.86],
        [0.001, 0.755],
      ],
      [
        [-0.069, 1.417],
        [-0.075, 1.33],
        [-0.056, 1.263],
      ],
      [
        [0.067, 1.415],
        [0.075, 1.322],
        [0.051, 1.284],
      ],
      [
        [-0.031, 0.96],
        [-0.051, 0.923],
        [-0.09, 0.86],
      ],
      [
        [0.035, 0.968],
        [0.052, 0.923],
        [0.089, 0.86],
      ],
    ],
    { name: 'phinks-hoodie-zip-and-cords', colour: profile.accent },
  )
  addTailoring(
    context,
    [
      [
        [-0.12, 1.334],
        [-0.1, 1.31],
        [-0.113, 1.285],
      ],
      [
        [-0.073, 1.226],
        [-0.095, 1.209],
        [-0.079, 1.188],
      ],
      [
        [0.101, 1.152],
        [0.08, 1.147],
        [0.092, 1.123],
      ],
    ],
    { name: 'phinks-mended-stitches', colour: 0x877666, width: 0.0027 },
  )
}

function phinksChild(context: CostumeContext) {
  phinksWatchCap(context)
  phinksHoodie(context)
}

function feitanChild(context: CostumeContext) {
  exposeArms(context)
  addTailoring(
    context,
    [
      [
        [-0.045, 1.45],
        [-0.02, 1.416],
        [0.045, 1.414],
        [0.073, 1.36],
        [0.079, 1.264],
      ],
      [
        [0.048, 1.337],
        [0.097, 1.337],
      ],
      [
        [0.046, 1.296],
        [0.101, 1.296],
      ],
      [
        [0.053, 1.255],
        [0.103, 1.255],
      ],
    ],
    { name: 'feitan-child-frog-fasteners', colour: context.profile.accent, width: 0.004 },
  )
  for (const [index, knee] of context.rig.knees.entries()) {
    const seams = Array.from({ length: 5 }, (_, mark) => {
      const x = (mark % 2 ? 1 : -1) * (0.008 + mark * 0.003)
      const y = -0.036 - mark * 0.052 - index * 0.019
      return tube(
        [
          [x, y, 0.081],
          [x + 0.022, y - 0.015, 0.082],
          [x + 0.033, y - 0.008, 0.074],
        ],
        0.0025,
      )
    })
    piece(knee, mergeHumanDetails(seams), { name: 'feitan-child-trouser-folds', colour: 0x857663 })
  }
}

export const foundersMachi: readonly FounderDesign[] = [
  {
    id: 'machi-komacine',
    label: 'Machi',
    child: {
      profile: {
        likeness: 'meteor-city-machi-child',
        faceLike: 'machi-komacine',
        face: 'round',
        height: 0.635,
        shoulders: 0.9,
        hairStyle: 'bob',
        hair: 0xad747a,
        jacket: 0xc3a886,
        shirt: 0xbb8b77,
        trousers: 0xe9c9ad,
        accent: 0x735d55,
        clothing: 'civilian',
        signatures: [],
      },
      decorate: machiChild,
    },
    older: {
      profile: { height: 0.9, shoulders: 0.97, hair: 0x98706b, signatures: [] },
      decorate: ({ model, rig }) => founderWardrobe({ ...model, rig }, 'machi-komacine'),
    },
  },
  {
    id: 'phinks-magcub',
    label: 'Phinks',
    child: {
      profile: {
        likeness: 'meteor-city-phinks-child',
        faceLike: 'phinks-magcub',
        build: 'average',
        height: 0.795,
        shoulders: 0.97,
        hairStyle: 'short',
        jacket: 0xb9a68f,
        shirt: 0xa88d73,
        trousers: 0x80776b,
        accent: 0x665549,
        clothing: 'civilian',
        expression: 'neutral',
        signatures: [],
      },
      decorate: phinksChild,
    },
    older: {
      profile: {
        likeness: 'meteor-city-phinks-older',
        faceLike: 'phinks-magcub',
        height: 1.01,
        shoulders: 1.04,
        hairStyle: 'slicked-back',
        hair: 0xbca16e,
        jacket: 0x9d8e7c,
        shirt: 0xc8b69b,
        trousers: 0x61584e,
        accent: 0x574b3f,
        clothing: 'civilian',
        expression: 'neutral',
        signatures: [],
      },
      decorate: phinksHoodie,
    },
  },
  {
    id: 'feitan-portor',
    label: 'Feitan',
    child: {
      profile: {
        likeness: 'meteor-city-feitan-child',
        faceLike: 'feitan-portor',
        face: 'narrow',
        height: 0.68,
        shoulders: 0.91,
        hairStyle: 'spiked',
        hair: 0x262525,
        jacket: 0xc1b39b,
        shirt: 0xc1b39b,
        trousers: 0x4c4947,
        accent: 0x68594d,
        clothing: 'civilian',
        expression: 'tired',
        signatures: [],
      },
      decorate: feitanChild,
    },
    older: {
      profile: { height: 0.83, shoulders: 0.97, signatures: [] },
      decorate: ({ model, rig }) => founderWardrobe({ ...model, rig }, 'feitan-portor'),
    },
  },
]
