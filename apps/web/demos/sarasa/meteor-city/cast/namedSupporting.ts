import * as THREE from 'three'
import type {
  CostumeContext,
  SupportingDesign,
} from '../../../../src/lib/scenery/meteor-city/cast/castModel'

type Point = readonly [number, number, number]

function mesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  details: { name: string; colour: number; at?: Point; size?: Point; tilt?: Point },
) {
  const part = new THREE.Mesh(
    geometry,
    new THREE.MeshLambertMaterial({ color: details.colour, side: THREE.DoubleSide }),
  )
  const { name, at, size, tilt } = details
  part.name = name
  if (at) part.position.set(...at)
  if (size) part.scale.set(...size)
  if (tilt) part.rotation.set(...tilt)
  parent.add(part)
  return part
}

function stitch(
  parent: THREE.Object3D,
  points: readonly Point[],
  style: { name: string; colour: number; width: number },
) {
  const path = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
  return mesh(parent, new THREE.TubeGeometry(path, 16, style.width, 6), style)
}

function wrapPelvis({ rig }: CostumeContext, spec: { name: string; hem: number; colour: number }) {
  // The mesh rides on the pelvis so the same waist follows the Tour walking cycle.
  const skirt = new THREE.LatheGeometry(
    [
      [0.196, spec.hem],
      [0.194, spec.hem + 0.018],
      [0.18, spec.hem + 0.07],
      [0.126, 0.185],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    28,
  )
  return mesh(rig.pelvis, skirt, { name: spec.name, colour: spec.colour, size: [1.32, 1, 0.83] })
}

function sheeraBook({ model }: CostumeContext) {
  const book = new THREE.Group()
  book.name = 'sheera-dino-hunter-book'
  book.position.set(-0.027, -0.07, 0.068)
  book.rotation.set(0.1, -0.22, -0.16)
  model.joints.hands[0].add(book)
  mesh(book, new THREE.BoxGeometry(0.22, 0.3, 0.035), {
    name: 'dino-hunter-cover',
    colour: 0x4c665b,
  })
  mesh(book, new THREE.BoxGeometry(0.203, 0.279, 0.031), {
    name: 'dino-hunter-pages',
    colour: 0xd5c8a9,
    at: [0.003, 0, 0],
  })
  mesh(book, new THREE.BoxGeometry(0.027, 0.3, 0.043), {
    name: 'dino-hunter-spine',
    colour: 0x2d4641,
    at: [-0.102, 0, 0],
  })
  const crest = new THREE.Shape()
  crest.moveTo(-0.076, -0.069)
  crest.lineTo(-0.015, -0.02)
  crest.lineTo(0.016, 0.06)
  crest.lineTo(0.044, 0.077)
  crest.lineTo(0.078, 0.055)
  crest.lineTo(0.047, 0.028)
  crest.lineTo(0.033, 0.036)
  crest.lineTo(0.028, -0.035)
  crest.lineTo(0.066, -0.069)
  crest.closePath()
  mesh(book, new THREE.ShapeGeometry(crest), {
    name: 'dino-hunter-dinosaur',
    colour: 0xc3a463,
    at: [0, -0.01, 0.0185],
  })
  mesh(book, new THREE.BoxGeometry(0.141, 0.015, 0.002), {
    name: 'dino-hunter-gilt-rule',
    colour: 0xc3a463,
    at: [0.008, 0.101, 0.019],
  })
}

function sheeraRibbon(head: THREE.Object3D) {
  for (const side of [-1, 1]) {
    const tab = new THREE.Shape()
    tab.moveTo(side * 0.015, 0.19)
    tab.quadraticCurveTo(side * 0.005, 0.31, side * 0.036, 0.416)
    tab.quadraticCurveTo(side * 0.12, 0.367, side * 0.104, 0.261)
    tab.quadraticCurveTo(side * 0.08, 0.218, side * 0.015, 0.19)
    mesh(head, new THREE.ExtrudeGeometry(tab, { depth: 0.021, bevelEnabled: false }), {
      name: `sheera-ribbon-ear-${side}`,
      colour: 0xb78d86,
      at: [0, 0, -0.003],
      tilt: [-0.11, 0, -side * 0.06],
    })
  }
  mesh(head, new THREE.SphereGeometry(0.054, 12, 8), {
    name: 'sheera-ribbon-knot',
    colour: 0x926b6a,
    at: [0, 0.215, 0.018],
    size: [0.75, 0.53, 0.68],
  })
}

function dressSheera(context: CostumeContext) {
  wrapPelvis(context, { name: 'sheera-skirt', hem: -0.25, colour: 0x76575b })
  sheeraRibbon(context.rig.head)
  sheeraBook(context)
}

function pigtail(head: THREE.Object3D, { side, colour }: { side: number; colour: number }) {
  const tail = new THREE.Group()
  tail.name = `salassa-pigtail-${side}`
  tail.position.set(side * 0.162, 0.034, -0.083)
  tail.rotation.z = side * 0.19
  head.add(tail)
  const lock = new THREE.LatheGeometry(
    [
      [0.01, -0.44],
      [0.045, -0.38],
      [0.066, -0.23],
      [0.064, -0.1],
      [0.048, 0.018],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    14,
  )
  mesh(tail, lock, {
    name: 'salassa-pigtail-main-lock',
    colour,
    size: [1.18, 1, 0.86],
    tilt: [0.14, 0, side * 0.04],
  })
  mesh(tail, new THREE.SphereGeometry(0.053, 12, 8), {
    name: 'salassa-pigtail-tie',
    colour: 0xc68a65,
    at: [0, 0.009, 0],
    size: [1.1, 0.42, 0.86],
  })
}

function heartBag(torso: THREE.Object3D) {
  const heart = new THREE.Shape()
  heart.moveTo(0, -0.086)
  heart.bezierCurveTo(-0.058, -0.05, -0.12, -0.004, -0.1, 0.055)
  heart.bezierCurveTo(-0.08, 0.104, -0.024, 0.103, 0, 0.063)
  heart.bezierCurveTo(0.025, 0.103, 0.079, 0.104, 0.1, 0.055)
  heart.bezierCurveTo(0.12, -0.004, 0.058, -0.05, 0, -0.086)
  const bag = mesh(
    torso,
    new THREE.ExtrudeGeometry(heart, {
      depth: 0.039,
      bevelSize: 0.008,
      bevelThickness: 0.005,
      bevelSegments: 2,
    }),
    { name: 'salassa-heart-bag', colour: 0xa65550, at: [0.112, -0.245, 0.139] },
  )
  stitch(
    bag,
    [
      [-0.055, 0.047, 0.043],
      [0, 0.017, 0.047],
      [0.057, 0.048, 0.044],
    ],
    {
      name: 'salassa-bag-flap',
      colour: 0xc98670,
      width: 0.004,
    },
  )
  stitch(
    torso,
    [
      [-0.146, 0.282, 0.039],
      [-0.096, 0.2, 0.112],
      [-0.012, 0.05, 0.134],
      [0.064, -0.099, 0.145],
      [0.115, -0.19, 0.139],
    ],
    {
      name: 'salassa-bag-strap',
      colour: 0x714842,
      width: 0.01,
    },
  )
}

function dressSalassa(context: CostumeContext) {
  wrapPelvis(context, { name: 'salassa-skirt', hem: -0.19, colour: 0x936453 })
  for (const side of [-1, 1]) {
    pigtail(context.rig.head, { side, colour: context.profile.hair })
  }
  heartBag(context.rig.torso)
}

function dressRizole({ rig, profile }: CostumeContext) {
  const stole = { name: 'rizole-stole', colour: profile.accent, width: 0.038 }
  for (const side of [-1, 1]) {
    stitch(
      rig.torso,
      [
        [side * 0.075, 0.34, 0.068],
        [side * 0.123, 0.25, 0.116],
        [side * 0.126, 0.06, 0.138],
        [side * 0.139, -0.23, 0.114],
      ],
      {
        ...stole,
        name: `${stole.name}-${side}`,
      },
    )
  }
  mesh(rig.torso, new THREE.BoxGeometry(0.076, 0.033, 0.012), {
    name: 'rizole-clerical-collar',
    colour: 0xe7d9bb,
    at: [0, 0.296, 0.105],
  })
}

function renkonHat(head: THREE.Object3D) {
  const black = 0x231e27
  const brim = mesh(head, new THREE.CylinderGeometry(0.39, 0.384, 0.018, 48), {
    name: 'renkon-wide-hat-brim',
    colour: black,
    at: [0, 0.131, -0.018],
    size: [1.16, 1, 0.81],
    tilt: [0.06, 0, -0.085],
  })
  mesh(
    brim,
    new THREE.LatheGeometry(
      [
        [0.025, 0.188],
        [0.122, 0.164],
        [0.162, 0.13],
        [0.189, 0.037],
        [0.207, 0.007],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      30,
    ),
    {
      name: 'renkon-hat-crown',
      colour: black,
      at: [0, 0, -0.018],
    },
  )
  for (const side of [-1, 1]) {
    mesh(brim, new THREE.ConeGeometry(0.079, 0.252, 10), {
      name: `renkon-hat-point-${side}`,
      colour: black,
      at: [side * 0.122, 0.178, -0.042],
      size: [0.88, 1, 0.82],
      tilt: [-0.24, 0, -side * 0.31],
    })
  }
}

function renkonMask(head: THREE.Object3D) {
  const mask = new THREE.PlaneGeometry(0.289, 0.169, 16, 12)
  const vertex = mask.getAttribute('position')
  for (let index = 0; index < vertex.count; index++) {
    const across = Math.abs(vertex.getX(index)) / 0.145
    const down = (0.0845 - vertex.getY(index)) / 0.169
    vertex.setXYZ(
      index,
      vertex.getX(index) * (1 - 0.32 * down),
      -0.023 - 0.162 * down + 0.032 * across,
      0.219 - 0.094 * across ** 1.65 - 0.047 * down,
    )
  }
  mask.computeVertexNormals()
  mesh(head, mask, { name: 'renkon-face-veil', colour: 0x211c23 })
}

function dressRenkon(context: CostumeContext) {
  wrapPelvis(context, { name: 'renkon-full-skirt', hem: -0.73, colour: 0x29242b })
  renkonHat(context.rig.head)
  renkonMask(context.rig.head)
}

function ageRisnorth({ rig, profile }: CostumeContext) {
  for (const side of [-1, 1]) {
    stitch(
      rig.head,
      [
        [side * 0.06, 0.115, 0.171],
        [side * 0.125, 0.152, 0.153],
        [side * 0.153, 0.154, 0.075],
        [side * 0.157, 0.088, 0.061],
      ],
      {
        name: `risnorth-temple-${side}`,
        colour: profile.hair,
        width: 0.021,
      },
    )
    stitch(
      rig.head,
      [
        [side * 0.13, -0.016, 0.145],
        [side * 0.119, -0.034, 0.169],
        [side * 0.105, -0.038, 0.17],
      ],
      {
        name: `risnorth-creaseline-${side}`,
        colour: 0x9c7567,
        width: 0.004,
      },
    )
  }
}

export const namedSupporting: readonly SupportingDesign[] = [
  {
    id: 'sheila',
    label: 'Sheera (Sheila)',
    profile: {
      frame: 'child',
      height: 0.83,
      build: 'slim',
      face: 'round',
      expression: 'neutral',
      hair: 0xb6a177,
      hairStyle: 'long',
      skin: 0xe4bd9f,
      jacket: 0x997374,
      shirt: 0xdac6af,
      trousers: 0xcbac91,
      accent: 0xb78d86,
      clothing: 'civilian',
    },
    decorate: dressSheera,
  },
  {
    id: 'sarasa',
    label: 'Salassa (Sarasa)',
    profile: {
      frame: 'child',
      height: 0.69,
      build: 'slim',
      face: 'round',
      expression: 'neutral',
      hair: 0x4b362d,
      hairStyle: 'bob',
      skin: 0xd9ad91,
      jacket: 0x9d6f59,
      shirt: 0xd2a984,
      trousers: 0xc69883,
      accent: 0xa65550,
      clothing: 'civilian',
    },
    decorate: dressSalassa,
  },
  {
    id: 'lisores',
    label: 'Père Rizole (Lisores)',
    profile: {
      frame: 'adult',
      height: 0.99,
      build: 'broad',
      shoulders: 0.97,
      face: 'round',
      expression: 'neutral',
      skin: 0xcfaa89,
      hair: 0x8c8173,
      hairStyle: 'bald-crown',
      jacket: 0x6a6256,
      shirt: 0xd6c6ab,
      trousers: 0x544e45,
      accent: 0xa18a62,
      clothing: 'civilian',
    },
    decorate: dressRizole,
  },
  {
    id: 'renko',
    label: 'Renkon (Renko)',
    profile: {
      frame: 'adult',
      height: 1.04,
      build: 'slim',
      shoulders: 0.94,
      face: 'narrow',
      expression: 'neutral',
      skin: 0xc7ab92,
      hair: 0xb29c78,
      hairStyle: 'long',
      jacket: 0x29242b,
      shirt: 0x29242b,
      trousers: 0x27232a,
      accent: 0x4e424f,
      clothing: 'civilian',
    },
    decorate: dressRenkon,
  },
  {
    id: 'risnorth',
    label: 'Risnorth',
    profile: {
      frame: 'adult',
      height: 1.02,
      build: 'average',
      shoulders: 1.02,
      face: 'narrow',
      expression: 'severe',
      skin: 0xbc927c,
      hair: 0x584e45,
      hairStyle: 'slicked-back',
      jacket: 0x504b43,
      shirt: 0x7d7462,
      trousers: 0x403f38,
      accent: 0x726459,
      clothing: 'civilian',
    },
    decorate: ageRisnorth,
  },
]
