import * as THREE from 'three'
import { CANON } from '@black-whale/scene-kit/tour/humanProportions'
import type { CostumeContext, SupportingDesign } from './castModel'

function fabric(colour: number) {
  return new THREE.MeshLambertMaterial({ color: colour })
}

function addPiece(
  anchor: THREE.Object3D,
  shape: {
    name: string
    size: [number, number, number]
    at: [number, number, number]
    colour: number
  },
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...shape.size), fabric(shape.colour))
  mesh.name = shape.name
  mesh.position.set(...shape.at)
  anchor.add(mesh)
}

function apron({ rig }: CostumeContext) {
  const linen = 0xc3b194
  addPiece(rig.torso, {
    name: 'apron-bib-linen',
    size: [0.23, 0.24, 0.024],
    at: [0, 0.04, 0.152],
    colour: linen,
  })
  addPiece(rig.pelvis, {
    name: 'apron-waistband',
    size: [0.36, 0.045, 0.055],
    at: [0, -0.015, 0.115],
    colour: 0xab8969,
  })
  for (const leg of rig.legs) {
    addPiece(leg, {
      name: 'apron-hanging-panel',
      size: [0.15, 0.24, 0.02],
      at: [0, -0.093, 0.099],
      colour: linen,
    })
  }
}

function shawl({ rig, profile }: CostumeContext) {
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), fabric(profile.accent))
    shoulder.name = 'shawl-fold'
    shoulder.position.set(
      0.122 * side,
      rig.arms[0].position.y - rig.torso.position.y - 0.064,
      0.015,
    )
    shoulder.scale.set(0.13, 0.11, 0.133)
    shoulder.rotation.z = -side * 0.28
    rig.torso.add(shoulder)
  }
  addPiece(rig.torso, {
    name: 'shawl-fold-down-front',
    size: [0.087, 0.215, 0.022],
    at: [0.046, 0.107, 0.152],
    colour: profile.accent,
  })
}

function wrapCap({ rig, profile }: CostumeContext) {
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, 1.68),
    fabric(profile.accent),
  )
  cap.name = 'cloth-cap'
  cap.scale.set(0.206, 0.18, 0.187)
  cap.position.set(0, 0.025, -0.004)
  rig.head.add(cap)
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.189, 0.011, 6, 24), fabric(profile.shirt))
  band.name = 'cloth-cap-band'
  band.rotation.x = Math.PI / 2
  band.scale.y = 0.965
  band.position.y = 0.037
  rig.head.add(band)
}

function patchedSleeves({ rig, profile }: CostumeContext) {
  addPiece(rig.arms[0], {
    name: 'stitched-sleeve-patch',
    size: [0.07, 0.091, 0.014],
    at: [-0.008, -0.13, 0.083],
    colour: profile.accent,
  })
  addPiece(rig.legs[1], {
    name: 'stitched-trouser-patch',
    size: [0.067, 0.087, 0.014],
    at: [0.014, -0.16, 0.083],
    colour: profile.shirt,
  })
}

function lantern({ rig, model }: CostumeContext) {
  const prop = new THREE.Group()
  prop.name = 'search-lantern'
  prop.position.set(0, -0.051, 0.055)
  const strip = 0x474143
  for (const y of [-0.201, -0.081]) {
    addPiece(prop, {
      name: 'lantern-metal-rim',
      size: [0.09, 0.023, 0.077],
      at: [0, y, 0],
      colour: strip,
    })
  }
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.064, 0.111, 0.056),
    new THREE.MeshStandardMaterial({ color: 0xead6a5, emissive: 0x563515 }),
  )
  glass.name = 'lantern-glass'
  glass.position.y = -0.139
  prop.add(glass)
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.047, 0.006, 7, 18, Math.PI),
    fabric(strip),
  )
  handle.name = 'lantern-handle'
  handle.position.y = -0.07
  prop.add(handle)
  ;(model.joints.hands[0] ?? rig.arms[0]).add(prop)
}

export function buildMourningFlowers() {
  const bunch = new THREE.Group()
  bunch.name = 'mourning-flowers'
  const colours = [0xe3d3a9, 0xd5c8af, 0xb78684, 0xcbac83]
  for (const [index, colour] of colours.entries()) {
    const x = (index - 1.5) * 0.028
    const length = 0.16 + 0.022 * (index % 2)
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.003, 0.004, length, 6),
      fabric(0x516447),
    )
    stem.rotation.z = -x * 4
    stem.position.set(x * 0.5, length * 0.2, 0.009 * (index % 2))
    const bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.026, 1), fabric(colour))
    bloom.scale.set(1, 0.72, 0.85)
    bloom.position.set(x, length * 0.7, stem.position.z)
    bunch.add(stem, bloom)
  }
  return bunch
}

function mourningFlowers({ model }: CostumeContext) {
  const bunch = buildMourningFlowers()
  bunch.position.set(0, -0.028, 0.045)
  model.joints.hands[1].add(bunch)
}

function satchel({ rig }: CostumeContext) {
  const strap = new THREE.Mesh(
    new THREE.BoxGeometry(0.027, CANON.upperArm * 1.7, 0.019),
    fabric(0x85674d),
  )
  strap.name = 'canvas-satchel-strap'
  strap.rotation.z = -0.54
  strap.position.set(0.005, -0.045, 0.158)
  rig.torso.add(strap)
  addPiece(rig.pelvis, {
    name: 'canvas-satchel',
    size: [0.19, 0.16, 0.081],
    at: [-0.126, -0.055, 0.133],
    colour: 0x9e7955,
  })
}

export const ensembleSupporting: readonly SupportingDesign[] = [
  {
    id: 'sarasa-nurse',
    label: 'Nourrice de Salassa',
    profile: {
      height: 0.94,
      build: 'average',
      face: 'round',
      hairStyle: 'bun',
      hair: 0x57534b,
      skin: 0xbf9677,
      jacket: 0x65554b,
      shirt: 0xd2c7af,
      trousers: 0x695b51,
      accent: 0xa18467,
      proportions: { posture: 'relaxed' },
    },
    decorate: apron,
  },
  {
    id: 'nurses-neighbor',
    label: 'Femme auprès de la nourrice',
    profile: {
      height: 0.99,
      build: 'slim',
      face: 'narrow',
      hairStyle: 'bob',
      hair: 0x392c28,
      skin: 0xae795f,
      jacket: 0x604e66,
      shirt: 0xbaae99,
      trousers: 0x6a565f,
      accent: 0x887884,
    },
    decorate: shawl,
  },
  {
    id: 'council-senior',
    label: 'Conseil · Ancien à barbe',
    profile: {
      height: 0.91,
      build: 'average',
      face: 'round',
      hairStyle: 'bald-crown',
      hair: 0xb8b1a2,
      skin: 0xc9a982,
      jacket: 0x5d5851,
      shirt: 0x9e927f,
      trousers: 0x4d4644,
      accent: 0x897566,
      signatures: ['beard-full'],
      expression: 'tired',
      proportions: { posture: 'stooped' },
    },
    decorate: shawl,
  },
  {
    id: 'council-reader',
    label: 'Conseil · Lecteur à lunettes',
    profile: {
      height: 0.96,
      build: 'slim',
      face: 'narrow',
      hairStyle: 'slicked-back',
      hair: 0x878278,
      skin: 0xc69779,
      jacket: 0x65534b,
      shirt: 0xc3b798,
      trousers: 0x454041,
      accent: 0x8c795f,
      signatures: ['glasses-round', 'goatee'],
      expression: 'severe',
    },
  },
  {
    id: 'council-elder-woman',
    label: 'Conseil · Aînée au châle',
    profile: {
      height: 0.89,
      build: 'average',
      face: 'square',
      hairStyle: 'bun',
      hair: 0xbbb2a3,
      skin: 0xa87559,
      jacket: 0x716966,
      shirt: 0xb6a89b,
      trousers: 0x554650,
      accent: 0x8e7476,
      proportions: { posture: 'stooped' },
    },
    decorate: shawl,
  },
  {
    id: 'risnorth-driver',
    label: 'Complice de Risnorth · Chauffeur',
    profile: {
      height: 1.035,
      build: 'average',
      face: 'square',
      hair: 0x352f2d,
      hairStyle: 'military',
      skin: 0xbe8f72,
      jacket: 0x4c5653,
      shirt: 0x9d9790,
      trousers: 0x464344,
      accent: 0x423e41,
      signatures: ['moustache'],
      expression: 'severe',
    },
    decorate: wrapCap,
  },
  {
    id: 'risnorth-accomplice',
    label: 'Complice de Risnorth · Passager',
    profile: {
      height: 1.09,
      build: 'broad',
      face: 'narrow',
      hairStyle: 'slicked-back',
      hair: 0x292b2e,
      skin: 0xaf7a62,
      jacket: 0x544e56,
      shirt: 0x79716f,
      trousers: 0x343b42,
      expression: 'hostile',
      signatures: ['mutton-chops'],
      proportions: { posture: 'upright' },
    },
  },
  {
    id: 'van-child-rust',
    label: 'Fourgon · Enfant au haut rouille',
    profile: {
      frame: 'child',
      height: 0.74,
      build: 'slim',
      face: 'round',
      hairStyle: 'bowl',
      hair: 0x564034,
      skin: 0xddb18d,
      jacket: 0x8b534a,
      shirt: 0xb98d72,
      trousers: 0x56514e,
      accent: 0x987964,
      expression: 'anxious',
    },
    decorate: patchedSleeves,
  },
  {
    id: 'van-child-olive',
    label: 'Fourgon · Enfant au haut olive',
    profile: {
      frame: 'child',
      height: 0.81,
      build: 'average',
      face: 'square',
      hairStyle: 'short',
      hair: 0x392c28,
      skin: 0xa77256,
      jacket: 0x666b4e,
      shirt: 0xc7ab83,
      trousers: 0x51534d,
      accent: 0x807251,
      expression: 'tired',
    },
  },
  {
    id: 'van-child-plum',
    label: 'Fourgon · Enfant au haut prune',
    profile: {
      frame: 'child',
      height: 0.765,
      build: 'slim',
      face: 'narrow',
      hairStyle: 'bob',
      hair: 0x695243,
      skin: 0xc78d77,
      jacket: 0x755961,
      shirt: 0xb68e83,
      trousers: 0x655053,
      accent: 0x9f7477,
      expression: 'anxious',
    },
  },
  {
    id: 'first-auditorium-volunteer',
    label: 'Auditorium · Premier volontaire',
    profile: {
      frame: 'child',
      height: 0.88,
      build: 'average',
      face: 'round',
      hairStyle: 'short',
      hair: 0x5a4a3a,
      skin: 0xd3a27c,
      jacket: 0x637681,
      shirt: 0xc8be9f,
      trousers: 0x4c5961,
      accent: 0x8d734d,
      proportions: { posture: 'upright' },
    },
    decorate: patchedSleeves,
  },
  {
    id: 'young-auditorium-spectator',
    label: 'Auditorium · Jeune spectatrice',
    profile: {
      frame: 'child',
      height: 0.72,
      build: 'slim',
      face: 'round',
      hairStyle: 'ponytail',
      hair: 0x83624c,
      skin: 0xc79870,
      jacket: 0xa27552,
      shirt: 0xe7d2ab,
      trousers: 0x626664,
    },
  },
  {
    id: 'older-auditorium-spectator',
    label: 'Auditorium · Enfant au sac en toile',
    profile: {
      frame: 'child',
      height: 0.91,
      build: 'slim',
      face: 'narrow',
      hairStyle: 'curly',
      hair: 0x3e3029,
      skin: 0x9b6b57,
      jacket: 0x6b676b,
      shirt: 0xb6aba6,
      trousers: 0x4f4a49,
      accent: 0x936a68,
    },
    decorate: satchel,
  },
  {
    id: 'market-stallholder',
    label: 'Rue · Marchande',
    profile: {
      height: 0.98,
      build: 'broad',
      face: 'round',
      hairStyle: 'bun',
      hair: 0x493a30,
      skin: 0xbb8461,
      jacket: 0x8c634e,
      shirt: 0xc6b28d,
      trousers: 0x735446,
      accent: 0x8b785f,
    },
    decorate: apron,
  },
  {
    id: 'market-porter',
    label: 'Rue · Porteur',
    profile: {
      height: 1.075,
      build: 'broad',
      face: 'square',
      hairStyle: 'military',
      hair: 0x55453a,
      skin: 0xc89876,
      jacket: 0x767266,
      shirt: 0xb1a488,
      trousers: 0x575345,
      accent: 0x6b5144,
      signatures: ['beard-full'],
      proportions: { posture: 'relaxed' },
    },
    decorate: wrapCap,
  },
  {
    id: 'forest-searcher',
    label: 'Recherches · Éclaireuse à la lampe',
    profile: {
      height: 0.965,
      build: 'slim',
      face: 'narrow',
      hairStyle: 'ponytail',
      hair: 0x4e3a32,
      skin: 0xbb896e,
      jacket: 0x6e755f,
      shirt: 0xaaa18b,
      trousers: 0x52594e,
      accent: 0x998365,
      proportions: { posture: 'upright' },
    },
    decorate: lantern,
  },
  {
    id: 'mourning-neighbor',
    label: 'Veillée · Voisine aux fleurs',
    profile: {
      height: 0.94,
      build: 'average',
      face: 'round',
      hairStyle: 'bob',
      hair: 0x372e30,
      skin: 0xd0a288,
      jacket: 0x4f4559,
      shirt: 0x9d9094,
      trousers: 0x4a424a,
      accent: 0x635467,
      expression: 'tired',
    },
    decorate: mourningFlowers,
  },
]
