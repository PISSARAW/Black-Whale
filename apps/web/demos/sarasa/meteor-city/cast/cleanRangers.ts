import * as THREE from 'three'
import type {
  CostumeContext,
  SupportingDesign,
} from '../../../../src/lib/scenery/meteor-city/cast/castModel'
import { dressRanger, type RangerCostume } from './rangerSuit'

type Point = readonly [number, number, number]
interface Part {
  name: string
  at: Point
  size?: Point
  paint: THREE.Material
  tilt?: number
}

const paints = new Map<number, THREE.MeshLambertMaterial>()
function paint(colour: number) {
  let saved = paints.get(colour)
  if (!saved) {
    saved = new THREE.MeshLambertMaterial({ color: colour })
    paints.set(colour, saved)
  }
  return saved
}

const navy = paint(0x273047)
const brass = paint(0xc29d52)
const shellSphere = new THREE.SphereGeometry(1, 24, 16)
const shellBox = new THREE.BoxGeometry(1, 1, 1)

function part(parent: THREE.Object3D, geometry: THREE.BufferGeometry, detail: Part) {
  const mesh = new THREE.Mesh(geometry, detail.paint)
  mesh.name = detail.name
  mesh.position.set(...detail.at)
  if (detail.size) mesh.scale.set(...detail.size)
  mesh.rotation.z = detail.tilt ?? 0
  parent.add(mesh)
  return mesh
}

function faceShell(head: THREE.Object3D) {
  for (const component of head.children) component.visible = false
}

const palette = [
  {
    id: 'red',
    label: 'Red',
    suit: 0xb82e36,
    trim: 0xf3b65c,
    height: 0.98,
    crest: 'bolt',
    brow: 0.044,
  },
  {
    id: 'pink',
    label: 'Pink',
    suit: 0xd25284,
    trim: 0xffbccc,
    height: 0.88,
    crest: 'petal',
    brow: 0.027,
  },
  {
    id: 'purple',
    label: 'Purple',
    suit: 0x6345a7,
    trim: 0xd1afff,
    height: 0.94,
    crest: 'prism',
    brow: 0.047,
  },
  {
    id: 'orange',
    label: 'Orange',
    suit: 0xe36825,
    trim: 0xffc767,
    height: 0.86,
    crest: 'sun',
    brow: 0.038,
  },
  {
    id: 'green',
    label: 'Green',
    suit: 0x307b54,
    trim: 0xa2e199,
    height: 1.03,
    crest: 'leaf',
    brow: 0.031,
  },
  {
    id: 'blue',
    label: 'Blue',
    suit: 0x255eae,
    trim: 0x89deef,
    height: 0.98,
    crest: 'wave',
    brow: 0.021,
  },
  {
    id: 'yellow',
    label: 'Yellow',
    suit: 0xdba021,
    trim: 0xffe6a1,
    height: 0.92,
    crest: 'star',
    brow: 0.04,
  },
] as const satisfies readonly (RangerCostume & { id: string; label: string; height: number })[]

const team = palette.map((ranger): SupportingDesign => ({
  id: `clean-${ranger.id}`,
  label: `Clean ${ranger.label}`,
  profile: {
    height: ranger.height,
    frame: 'adult',
    skin: 0x29354a,
    likeness: null,
    hairStyle: 'shaved',
    clothing: 'civilian',
    jacket: ranger.suit,
    shirt: ranger.suit,
    trousers: ranger.suit,
    accent: ranger.trim,
  },
  decorate: (context) => dressRanger(context, ranger),
}))

const monsterInk = paint(0x282938)
const graffitiGold = paint(0xd0a367)

function graffitiFace(head: THREE.Object3D) {
  faceShell(head)
  part(head, shellSphere, {
    name: 'grafino-mass',
    at: [0, -0.035, -0.018],
    size: [0.303, 0.322, 0.233],
    paint: monsterInk,
  })
  part(head, shellSphere, {
    name: 'grafino-central-eye',
    at: [0, 0.092, 0.188],
    size: [0.121, 0.083, 0.051],
    paint: graffitiGold,
  })
  part(head, shellSphere, {
    name: 'grafino-pupil',
    at: [0.012, 0.092, 0.229],
    size: [0.031, 0.054, 0.018],
    paint: navy,
    tilt: -0.13,
  })
  const mouth = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.158, -0.075, 0.185),
    new THREE.Vector3(0, -0.205, 0.245),
    new THREE.Vector3(0.171, -0.075, 0.185),
  )
  part(head, new THREE.TubeGeometry(mouth, 24, 0.014, 7, false), {
    name: 'grafino-grin',
    at: [0, 0, 0],
    paint: graffitiGold,
  })
}

function graffiti({ rig, model }: CostumeContext) {
  graffitiFace(rig.head)
  for (const [index, arm] of rig.arms.entries()) {
    const sign = index === 0 ? -1 : 1
    part(arm, shellSphere, {
      name: 'grafino-ink-shoulder',
      at: [sign * 0.034, -0.082, -0.023],
      size: [0.149, 0.219, 0.129],
      paint: monsterInk,
      tilt: sign * -0.25,
    })
    part(model.joints.elbows[index], shellSphere, {
      name: 'grafino-ink-forearm',
      at: [0, -0.142, 0],
      size: [0.106, 0.205, 0.098],
      paint: monsterInk,
    })
    part(arm, shellSphere, {
      name: 'grafino-colour-streak',
      at: [0.025 * sign, -0.147, 0.093],
      size: [0.031, 0.134, 0.029],
      paint: graffitiGold,
      tilt: -0.24 * sign,
    })
  }
}

function crown(head: THREE.Object3D, tint = brass) {
  const rim = new THREE.CylinderGeometry(0.194, 0.17, 0.092, 10, 1, true)
  part(head, rim, { name: 'makuro-crown-rim', at: [0, 0.218, 0], paint: tint })
  for (let point = 0; point < 5; point++) {
    const angle = (point / 5) * Math.PI * 2
    part(head, new THREE.ConeGeometry(0.05, 0.105, 4), {
      name: 'makuro-crown-point',
      at: [Math.sin(angle) * 0.17, 0.314, Math.cos(angle) * 0.17],
      paint: tint,
    })
  }
}

function mantle({ rig, profile }: CostumeContext) {
  const fabric = paint(profile.jacket)
  part(rig.torso, shellSphere, {
    name: 'makuro-mantle',
    at: [0, 0.083, -0.116],
    size: [0.235, 0.28, 0.074],
    paint: fabric,
  })
  for (const arm of rig.arms) {
    part(arm, shellSphere, {
      name: 'makuro-mantle-shoulder',
      at: [0, -0.033, 0],
      size: [0.128, 0.103, 0.121],
      paint: fabric,
    })
  }
  crown(rig.head)
}

function staff(hand: THREE.Object3D) {
  part(hand, new THREE.CylinderGeometry(0.018, 0.025, 0.44, 8), {
    name: 'makuro-sceptre',
    at: [0, 0.17, 0.038],
    paint: brass,
    tilt: -0.07,
  })
  part(hand, new THREE.OctahedronGeometry(0.055), {
    name: 'makuro-sceptre-stone',
    at: [0.018, 0.427, 0.038],
    paint: paint(0x98455a),
  })
}

function royalRobe(context: CostumeContext) {
  mantle(context)
  staff(context.model.joints.hands[1])
}

function princess({ rig }: CostumeContext) {
  const fabric = paint(0xb590b0)
  crown(rig.head, paint(0xe4c593))
  part(rig.pelvis, new THREE.CylinderGeometry(0.14, 0.3, 0.52, 16, 1, true), {
    name: 'clean-princess-skirt',
    at: [0, -0.236, 0],
    paint: fabric,
  })
  for (const arm of rig.arms) {
    part(arm, shellSphere, {
      name: 'clean-princess-puff-sleeve',
      at: [0, -0.074, 0],
      size: [0.105, 0.131, 0.098],
      paint: fabric,
    })
  }
}

function technicalKit({ model }: CostumeContext) {
  const hand = model.joints.hands[0]
  part(hand, shellBox, {
    name: 'clean-professor-toolkit',
    at: [-0.018, -0.108, 0.048],
    size: [0.17, 0.13, 0.055],
    paint: navy,
  })
  part(hand, shellBox, {
    name: 'clean-professor-meter',
    at: [-0.018, -0.102, 0.077],
    size: [0.092, 0.042, 0.008],
    paint: paint(0xa9d2b2),
  })
  part(hand, new THREE.CylinderGeometry(0.005, 0.005, 0.095, 8), {
    name: 'clean-professor-antenna',
    at: [0.034, -0.009, 0.048],
    paint: brass,
  })
}

// The heroes' base silhouette and Grafino's central eye follow the existing
// projection art. Royal and professor costumes are reconstructions for casting.
export const cleanRangers: readonly SupportingDesign[] = [
  ...team,
  {
    id: 'clean-grafino',
    label: 'Grafino',
    profile: {
      frame: 'adult',
      likeness: null,
      build: 'broad',
      height: 1.13,
      shoulders: 1.29,
      clothing: 'civilian',
      jacket: 0x292b3b,
      shirt: 0x302d46,
      trousers: 0x292b3b,
      skin: 0x302e47,
      accent: 0xcda572,
      hairStyle: 'shaved',
    },
    decorate: graffiti,
  },
  {
    id: 'clean-professor',
    label: 'Professeur',
    profile: {
      likeness: null,
      build: 'slim',
      face: 'narrow',
      hairStyle: 'wild',
      hair: 0xccc6b5,
      jacket: 0xe1dfcc,
      shirt: 0x8eaa9b,
      trousers: 0x43566a,
      accent: 0x587f75,
      clothing: 'civilian',
      signatures: ['glasses-round'],
    },
    decorate: technicalKit,
  },
  {
    id: 'clean-makuro-king',
    label: 'Roi des Makuro',
    profile: {
      likeness: null,
      build: 'broad',
      frame: 'adult',
      face: 'square',
      hairStyle: 'slicked-back',
      hair: 0x3c3037,
      jacket: 0x653c58,
      shirt: 0x342c44,
      trousers: 0x382a43,
      skin: 0xc28f78,
      accent: 0xd1a875,
      clothing: 'ritual',
      signatures: ['beard-full'],
    },
    decorate: royalRobe,
  },
  {
    id: 'clean-makuro-queen',
    label: 'Reine des Makuro',
    profile: {
      likeness: null,
      frame: 'adult',
      build: 'slim',
      face: 'narrow',
      hairStyle: 'long',
      hair: 0x29243d,
      jacket: 0x67479a,
      shirt: 0x463765,
      trousers: 0x42324e,
      skin: 0xd6ac91,
      accent: 0xe3ad8b,
      clothing: 'ritual',
      expression: 'severe',
    },
    decorate: royalRobe,
  },
  {
    id: 'clean-princess',
    label: 'Princesse',
    profile: {
      likeness: null,
      frame: 'adult',
      height: 0.86,
      build: 'slim',
      face: 'round',
      hairStyle: 'bowl',
      hair: 0xa4744d,
      jacket: 0xbd99b6,
      shirt: 0xe8cdd7,
      trousers: 0xb590b0,
      accent: 0xc99c62,
      clothing: 'gown',
    },
    decorate: princess,
  },
]
