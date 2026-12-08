import * as THREE from 'three'
import { mangaChestSurface } from '../../../../src/lib/tour/mangaBody'
import { profileFrameShape } from '../../../../src/lib/tour/humanProfiles'
import { founderWardrobe } from '../../../succession-opening/foundingWardrobe'
import type { CostumeContext, FounderDesign } from './castModel'

function textile(colour: number) {
  return new THREE.MeshLambertMaterial({ color: colour })
}

function coverSegment(segment: THREE.Object3D | undefined, material: THREE.Material) {
  const mesh = segment?.children[1]
  if (mesh instanceof THREE.Mesh) mesh.material = material
}

function bareForearms({ model, profile }: CostumeContext) {
  const skin = textile(profile.skin)
  for (const elbow of model.joints.elbows) {
    coverSegment(elbow.children[0], skin)
    const cuff = elbow.getObjectByName('sleeve-cuff')
    if (cuff) cuff.visible = false
  }
}

function bareCalves({ model, profile }: CostumeContext) {
  const skin = textile(profile.skin)
  for (const knee of model.joints.knees) coverSegment(knee.children[0], skin)
}

function frontPanel(
  { rig, profile }: CostumeContext,
  shape: {
    name: string
    points: readonly (readonly [number, number])[]
    colour: number
    lift?: number
  },
) {
  const neck = profileFrameShape(profile).neck
  const outline = shape.points.map(([x, y]) => new THREE.Vector2(x, y * neck))
  const points = outline.flatMap(({ x, y }) => [
    x,
    y - 1.12 * neck,
    mangaChestSurface(profile, x, y) + (shape.lift ?? 0.006),
  ])
  const surface = new THREE.BufferGeometry()
  surface.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  surface.setIndex(THREE.ShapeUtils.triangulateShape(outline, []).flat())
  surface.computeVertexNormals()
  const material = textile(shape.colour)
  material.side = THREE.DoubleSide
  const panel = new THREE.Mesh(surface, material)
  panel.name = shape.name
  rig.torso.add(panel)
}

function fabricPin(
  { rig, profile }: CostumeContext,
  point: readonly [number, number],
  options: { name: string; colour: number; radius: number },
) {
  const [x, y] = point
  const neck = profileFrameShape(profile).neck
  const stud = new THREE.Mesh(
    new THREE.SphereGeometry(options.radius, 8, 6),
    textile(options.colour),
  )
  stud.scale.z = 0.52
  stud.position.set(x, (y - 1.12) * neck, mangaChestSurface(profile, x, y * neck) + 0.008)
  stud.name = options.name
  rig.torso.add(stud)
}

function kuroroShirt(context: CostumeContext) {
  const { profile } = context
  bareForearms(context)
  bareCalves(context)
  for (const side of [-1, 1]) {
    frontPanel(context, {
      name: side < 0 ? 'young-kuroro-collar-left' : 'young-kuroro-collar-right',
      points: [
        [side * 0.05, 1.468],
        [side * 0.09, 1.408],
        [side * 0.034, 1.344],
        [0, 1.42],
      ],
      colour: profile.shirt,
      lift: 0.01,
    })
  }
  frontPanel(context, {
    name: 'young-kuroro-shirt-placket',
    points: [
      [-0.017, 1.417],
      [0.016, 1.417],
      [0.015, 0.91],
      [-0.018, 0.91],
    ],
    colour: profile.shirt,
    lift: 0.008,
  })
  for (const y of [1.32, 1.2, 1.09, 0.98]) {
    fabricPin(context, [0, y], {
      name: 'young-kuroro-shirt-button',
      colour: 0x9d9587,
      radius: 0.009,
    })
  }
}

function bareArms(context: CostumeContext) {
  bareForearms(context)
  const skin = textile(context.profile.skin)
  for (const arm of context.rig.arms) {
    coverSegment(arm.children[0], skin)
    coverSegment(arm.children[2], skin)
  }
}

function pakuDress(context: CostumeContext) {
  const { profile, rig } = context
  const neck = profileFrameShape(profile).neck
  bareArms(context)
  frontPanel(context, {
    name: 'young-paku-dress-neckline',
    points: [
      [-0.065, 1.467],
      [0.065, 1.467],
      [0.085, 1.385],
      [0, 1.29],
      [-0.085, 1.385],
    ],
    colour: profile.shirt,
    lift: 0.013,
  })
  const skirtShape = [
    [0, -0.51],
    [0.228, -0.51],
    [0.198, -0.32],
    [0.18, -0.11],
    [0.15, 0.07],
    [0.134, 0.22],
  ].map(([width, y]) => new THREE.Vector2(width, y * neck))
  const skirt = new THREE.Mesh(
    new THREE.LatheGeometry(skirtShape, 24).scale(1, 1, 0.83),
    textile(profile.jacket),
  )
  skirt.name = 'young-paku-pinafore'
  rig.pelvis.add(skirt)
}

function sharlTop(context: CostumeContext) {
  const { profile } = context
  bareArms(context)
  bareCalves(context)
  frontPanel(context, {
    name: 'young-sharl-tunic-neckline',
    points: [
      [-0.073, 1.458],
      [0.073, 1.458],
      [0.071, 1.402],
      [0, 1.273],
      [-0.07, 1.401],
    ],
    colour: profile.shirt,
    lift: 0.012,
  })
}

export const foundersKuroro: readonly FounderDesign[] = [
  {
    id: 'chrollo-lucilfer',
    label: 'Kuroro Lucilfer',
    child: {
      profile: {
        likeness: 'meteor-city-kuroro',
        faceLike: 'chrollo-lucilfer',
        height: 0.77,
        shoulders: 0.94,
        clothing: 'civilian',
        hairStyle: 'bowl',
        hair: 0x201c21,
        jacket: 0xd4cbb9,
        shirt: 0xe9e0ca,
        trousers: 0x82736a,
        signatures: [],
      },
      decorate: kuroroShirt,
    },
    older: {
      profile: {
        height: 0.96,
        clothing: 'civilian',
        hairStyle: 'bob',
        hair: 0x201c21,
        jacket: 0x252328,
        shirt: 0x4c494d,
        trousers: 0x2a282c,
        accent: 0x373439,
        signatures: [],
      },
      decorate({ model, rig }) {
        founderWardrobe({ ...model, rig }, 'chrollo-lucilfer', false)
        const headband = rig.head.getObjectByName('chrollo-white-headband')
        if (headband) headband.visible = false
      },
    },
  },
  {
    id: 'pakunoda',
    label: 'Pakunoda',
    child: {
      profile: {
        likeness: 'meteor-city-pakunoda',
        height: 0.8,
        build: 'slim',
        shoulders: 0.9,
        skin: 0xe6c1a6,
        face: 'narrow',
        faceFeatures: { eyes: 'round', cheek: 0.144, jaw: 0.078, nose: 1.18, brow: 0.74 },
        hair: 0xa2845e,
        hairStyle: 'bob',
        clothing: 'civilian',
        jacket: 0x494050,
        shirt: 0xc3b5a4,
        trousers: 0xe6c1a6,
        signatures: [],
      },
      decorate: pakuDress,
    },
    older: {
      profile: {
        likeness: 'meteor-city-pakunoda',
        height: 1.02,
        build: 'slim',
        shoulders: 0.91,
        skin: 0xe6c1a6,
        face: 'narrow',
        faceFeatures: { eyes: 'almond', cheek: 0.148, jaw: 0.071, nose: 1.52, brow: 0.73 },
        hair: 0xa2845e,
        hairStyle: 'bob',
        clothing: 'civilian',
        jacket: 0x302a31,
        shirt: 0xc6b7a5,
        trousers: 0xe6c1a6,
        signatures: [],
      },
      decorate: ({ model, rig }) => founderWardrobe({ ...model, rig }, 'pakunoda', false),
    },
  },
  {
    id: 'shalnark',
    label: 'Sharl',
    child: {
      profile: {
        likeness: 'meteor-city-sharl',
        height: 0.81,
        build: 'slim',
        shoulders: 0.98,
        skin: 0xe4c3a9,
        face: 'round',
        faceFeatures: { eyes: 'round', brow: 0.7, mouth: 0.075 },
        hair: 0xc8ab78,
        hairStyle: 'curly',
        clothing: 'civilian',
        jacket: 0xa8a496,
        shirt: 0xd0c3ab,
        trousers: 0x8e8477,
        signatures: [],
      },
      decorate: sharlTop,
    },
    older: {
      profile: {
        likeness: 'meteor-city-sharl',
        height: 0.98,
        build: 'slim',
        shoulders: 0.99,
        skin: 0xe4c3a9,
        face: 'round',
        faceFeatures: { eyes: 'round', brow: 0.78, mouth: 0.071, chin: 0.195 },
        hair: 0xc8ab78,
        hairStyle: 'wild',
        clothing: 'civilian',
        jacket: 0xa5a694,
        shirt: 0xd3c6ad,
        trousers: 0x88877a,
        accent: 0x939582,
        signatures: [],
      },
      decorate: ({ model, rig }) => founderWardrobe({ ...model, rig }, 'shalnark', false),
    },
  },
]
