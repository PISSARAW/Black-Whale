import * as THREE from 'three'
import { cardGold, part } from '../three/cardMesh'
import { materialCreature } from '../three/materialCreatures'
import { cuboid, faceted, iron, ivory, loop, oval, rod, type XYZ } from '../three/materialGeometry'
import type { CreatureId } from './creatures'

const charcoal = 0x242734
const parchment = 0xefdbaf
const teal = 0x5cae99

function egg(root: THREE.Object3D, at: XYZ, size: XYZ, color: number, name = '') {
  const mesh = oval(root, { at, size, color })
  mesh.name = name
  return mesh
}

function spike(root: THREE.Object3D, at: XYZ, radius: number, height: number, color: number) {
  return part(root, new THREE.ConeGeometry(radius, height, 7), { at, color })
}

function joint(root: THREE.Object3D, name: string, at: XYZ = [0, 0, 0]) {
  const group = new THREE.Group()
  group.name = name
  group.position.set(...at)
  root.add(group)
  return group
}

function eye(root: THREE.Object3D, at: XYZ, size: number, iris = cardGold) {
  const socket = joint(root, 'eye', at)
  egg(socket, [0, 0, 0], [size, size * 0.77, size * 0.39], ivory)
  egg(socket, [0, 0, size * 0.37], [size * 0.53, size * 0.57, size * 0.16], iris)
  egg(socket, [0, 0, size * 0.51], [size * 0.22, size * 0.34, size * 0.12], charcoal)
}

function paletteCard(root: THREE.Group, id: string, detail?: (model: THREE.Group) => void) {
  materialCreature(root, { key: 0, id, form: 'creature', name: id, size: 1, point: { x: 0, y: 0 } })
  detail?.(root)
}

function cook(root: THREE.Group) {
  const ochre = 0xbd8050
  egg(root, [0, 0.69, 0], [0.37, 0.51, 0.24], 0xf0e4cd)
  egg(root, [0, 1.38, 0.03], [0.32, 0.27, 0.27], ochre)
  for (const side of [-1, 1]) {
    const ear = spike(root, [side * 0.22, 1.62, 0], 0.12, 0.27, ochre)
    ear.rotation.z = side * -0.26
    eye(root, [side * 0.106, 1.43, 0.247], 0.059)
    egg(root, [side * 0.078, 1.31, 0.282], [0.086, 0.06, 0.045], parchment)
    egg(root, [side * 0.19, 0.14, 0.065], [0.145, 0.145, 0.2], ochre)
    rod(root, {
      ends: [
        [side * 0.28, 1.02, 0],
        [side * 0.39, 0.58, 0.11],
      ],
      radius: 0.085,
      color: 0xf0e4cd,
    })
    for (const n of [-1, 1]) {
      rod(root, {
        ends: [
          [side * 0.124, 1.32, 0.31],
          [side * 0.41, 1.32 + n * 0.054, 0.26],
        ],
        radius: 0.009,
        color: parchment,
      })
    }
  }
  egg(root, [0, 1.36, 0.32], [0.06, 0.041, 0.03], 0x764447)
  cuboid(root, { at: [0, 0.7, 0.221], size: [0.41, 0.64, 0.06], color: 0x708e82 })
  egg(root, [0, 1.67, -0.04], [0.17, 0.1, 0.15], parchment)
  for (const x of [-0.11, 0, 0.11]) egg(root, [x, 1.76, -0.04], [0.11, 0.115, 0.16], ivory)
}

function cyclops(root: THREE.Group) {
  const slate = 0x6a7165
  const shoulder = 0x87927c
  egg(root, [0, 1.02, 0], [0.49, 0.61, 0.31], slate)
  egg(root, [0, 1.65, 0.06], [0.37, 0.3, 0.29], shoulder)
  eye(root, [0, 1.65, 0.315], 0.175, 0x9ba755)
  egg(root, [0, 1.47, 0.28], [0.13, 0.04, 0.075], charcoal)
  for (const side of [-1, 1]) {
    rod(root, {
      ends: [
        [side * 0.22, 0.66, 0],
        [side * 0.29, 0.14, 0],
      ],
      radius: 0.145,
      color: slate,
    })
    egg(root, [side * 0.29, 0.11, 0.1], [0.19, 0.12, 0.23], shoulder)
    egg(root, [side * 0.44, 1.26, 0], [0.23, 0.24, 0.24], shoulder)
    rod(root, {
      ends: [
        [side * 0.46, 1.25, 0],
        [side * 0.67, 0.81, 0.09],
      ],
      radius: 0.155,
      color: slate,
    })
    egg(root, [side * 0.67, 0.78, 0.11], [0.165, 0.16, 0.155], shoulder)
  }
  const club = joint(root, 'club', [0.67, 0.81, 0.16])
  rod(club, {
    ends: [
      [0, -0.19, -0.09],
      [0.21, 0.49, 0.11],
    ],
    radius: 0.063,
    color: 0x684d39,
  })
  egg(club, [0.23, 0.52, 0.13], [0.115, 0.23, 0.13], 0x896a47).rotation.z = -0.29
}

function lizard(root: THREE.Group) {
  const moss = 0x58785b
  egg(root, [0, 0.31, -0.12], [0.39, 0.26, 0.62], moss)
  egg(root, [0, 0.39, 0.43], [0.28, 0.21, 0.32], 0x77865a)
  egg(root, [0, 0.29, 0.63], [0.25, 0.095, 0.26], 0x969773)
  const tail = joint(root, 'tail', [0, 0.27, -0.57])
  egg(tail, [0, -0.04, -0.26], [0.19, 0.145, 0.46], moss)
  egg(tail, [0.13, -0.12, -0.62], [0.13, 0.09, 0.3], 0x6d8b63).rotation.y = -0.62
  for (const side of [-1, 1]) {
    eye(root, [side * 0.18, 0.49, 0.625], 0.068)
    for (const z of [-0.37, 0.22]) {
      rod(root, {
        ends: [
          [side * 0.25, 0.31, z],
          [side * 0.52, 0.11, z + 0.08],
        ],
        radius: 0.09,
        color: moss,
      })
      egg(root, [side * 0.52, 0.1, z + 0.16], [0.16, 0.08, 0.12], 0x879266)
    }
  }
  for (let index = 0; index < 12; index++) {
    const z = -0.55 + (index % 6) * 0.144
    const x = (index < 6 ? -1 : 1) * (0.13 + 0.065 * Math.sin(index * 2.4))
    egg(
      root,
      [x, 0.35 + 0.2 * Math.sqrt(1 - ((z + 0.13) / 0.65) ** 2), z],
      [0.08, 0.047, 0.091],
      index % 2 ? 0x3f5844 : 0x989252,
    )
  }
  egg(root, [0.01, 0.575, -0.19], [0.069, 0.038, 0.067], 0xa26448, 'weak-spot')
}

function puffball(root: THREE.Group) {
  const body = joint(root, 'bounce', [0, 0.41, 0])
  egg(body, [0, 0, 0], [0.37, 0.39, 0.34], 0x303a44)
  for (let index = 0; index < 37; index++) {
    const y = 1 - (2 * index) / 36
    const circle = Math.sqrt(1 - y * y)
    const phi = index * 2.399963
    const direction = new THREE.Vector3(Math.cos(phi) * circle, y, Math.sin(phi) * circle)
    const tuft = egg(
      body,
      direction.clone().multiplyScalar(0.344).toArray(),
      [0.075, 0.132, 0.069],
      index % 3 ? 0x43515a : 0x536568,
    )
    tuft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction)
  }
  eye(body, [-0.12, 0.07, 0.303], 0.074)
  eye(body, [0.12, 0.07, 0.303], 0.074)
}

function horse(root: THREE.Group) {
  const coat = 0xb48461
  const mane = 0x5d413e
  egg(root, [0, 0.72, -0.11], [0.26, 0.27, 0.5], coat)
  egg(root, [0, 0.93, 0.27], [0.17, 0.39, 0.18], coat).rotation.x = 0.41
  egg(root, [0, 1.18, 0.47], [0.174, 0.17, 0.26], coat).rotation.x = 0.29
  egg(root, [0, 1.11, 0.64], [0.179, 0.133, 0.138], 0x7d5750)
  for (const side of [-1, 1]) {
    eye(root, [side * 0.127, 1.21, 0.571], 0.059)
    spike(root, [side * 0.103, 1.37, 0.34], 0.063, 0.22, coat).rotation.z = side * -0.17
    for (const z of [-0.39, 0.27]) {
      const leg = joint(root, 'leg', [side * 0.168, 0.66, z])
      rod(leg, {
        ends: [
          [0, 0, 0],
          [0.023, -0.56, 0.04],
        ],
        radius: 0.061,
        color: coat,
      })
      egg(leg, [0.023, -0.58, 0.055], [0.075, 0.085, 0.096], mane)
    }
  }
  egg(root, [0, 0.99, 0.075], [0.109, 0.37, 0.126], mane).rotation.x = 0.45
  egg(root, [0, 0.55, -0.64], [0.086, 0.31, 0.094], mane, 'tail').rotation.x = -0.48
  for (let index = 0; index < 6; index++) {
    const radius = 0.069 + 0.014 * index
    const bubble = egg(
      root,
      [Math.sin(index * 2.7) * 0.48, 1.01 + 0.106 * index, 0.77 + index * 0.079],
      [radius, radius, radius],
      index % 2 ? 0xfbc9bb : 0xfff6d5,
      'bubble',
    )
    bubble.material.transparent = true
    bubble.material.opacity = 0.42
    bubble.material.depthWrite = false
    bubble.userData.color = index % 2 ? 'red' : 'white'
  }
}

function armor(root: THREE.Group) {
  const suit = joint(root, 'decoy', [0.61, 0, -0.28])
  const steel = 0x6a7886
  cuboid(suit, { at: [0, 0.72, 0], size: [0.39, 0.55, 0.24], color: steel })
  egg(suit, [0, 1.08, 0.045], [0.167, 0.17, 0.135], iron)
  cuboid(suit, { at: [0, 1.091, 0.17], size: [0.24, 0.045, 0.025], color: charcoal })
  for (const side of [-1, 1]) {
    rod(suit, {
      ends: [
        [side * 0.127, 0.55, 0],
        [side * 0.19, 0.11, 0.05],
      ],
      radius: 0.08,
      color: steel,
    })
    rod(suit, {
      ends: [
        [side * 0.16, 0.89, 0],
        [side * 0.38, 0.61, 0.11],
      ],
      radius: 0.064,
      color: iron,
    })
  }
  const shield = part(suit, new THREE.CylinderGeometry(0.205, 0.16, 0.057, 6), {
    at: [0.36, 0.66, 0.21],
    color: 0x757f8b,
  })
  shield.rotation.x = Math.PI / 2
  rod(suit, {
    ends: [
      [-0.42, 0.45, 0.13],
      [-0.42, 1.19, 0.16],
    ],
    radius: 0.035,
    color: iron,
  })
}

function rat(root: THREE.Group) {
  const small = joint(root, 'rat', [-0.31, 0, 0.19])
  const fur = 0x6f6472
  egg(small, [0, 0.18, -0.12], [0.19, 0.18, 0.28], fur)
  egg(small, [0, 0.24, 0.129], [0.16, 0.14, 0.19], fur)
  egg(small, [0, 0.205, 0.304], [0.053, 0.049, 0.061], 0xbc787f)
  for (const side of [-1, 1]) {
    egg(small, [side * 0.108, 0.39, 0.11], [0.107, 0.113, 0.038], 0xb68b8d)
    eye(small, [side * 0.091, 0.275, 0.257], 0.043, 0xc48157)
  }
  const points = [
    [0, 0.19, -0.34],
    [-0.12, 0.11, -0.54],
    [0.09, 0.082, -0.74],
    [0.29, 0.12, -0.77],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z))
  part(small, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, 0.024, 7), {
    at: [0, 0, 0],
    color: 0xb68b8d,
  })
  armor(root)
}

function oneEye(root: THREE.Group) {
  const prism = joint(root, 'prism', [0, 0.47, 0])
  const box = cuboid(prism, { at: [0, 0, 0], size: [0.66, 0.58, 0.46], color: 0x547985 })
  box.rotation.z = -0.09
  const frame = loop(prism, { at: [0, 0, 0.249], radius: 0.206, color: cardGold })
  frame.rotation.z = -0.09
  eye(prism, [0, 0, 0.25], 0.16, 0xe99357)
  for (const x of [-0.29, 0.29])
    for (const y of [-0.245, 0.245]) {
      faceted(prism, { at: [x, y, 0.23], size: 0.075, color: iron })
    }
}

function slime(root: THREE.Group) {
  const jelly = joint(root, 'jelly')
  const core = egg(jelly, [0, 0.37, 0], [0.49, 0.43, 0.45], 0x77ae87)
  core.material.transparent = true
  core.material.opacity = 0.84
  egg(jelly, [0, 0.13, 0.035], [0.52, 0.154, 0.44], 0x6b977c)
  for (const side of [-1, 1]) eye(jelly, [side * 0.134, 0.42, 0.374], 0.076, 0x8db8aa)
  egg(jelly, [0, 0.281, 0.435], [0.119, 0.047, 0.027], 0x345d5f)
  for (const x of [-0.3, 0.26])
    egg(jelly, [x, 0.49, 0.28], [0.044, 0.097, 0.023], 0xafd9b6).rotation.z = x * -2
}

function worm(root: THREE.Group, exorcism = false) {
  const base = exorcism ? 0x786783 : 0x88687e
  for (let index = 0; index < 9; index++) {
    const ratio = index / 8
    const segment = joint(root, 'segment', [
      Math.sin(ratio * 3.8) * (exorcism ? 0.51 : 0.27),
      0.19 + ratio ** 3 * 0.48,
      -0.85 + ratio * 1.39,
    ])
    const radius = 0.11 + ratio * 0.18
    egg(segment, [0, 0, 0], [radius, radius * 1.06, 0.17], index % 2 ? base : 0x9c768a)
    if (!exorcism && index > 1)
      for (const side of [-1, 1]) {
        rod(segment, {
          ends: [
            [side * radius * 0.6, -0.035, 0],
            [side * radius * 1.1, -0.16, -0.025],
          ],
          radius: 0.025,
          color: base,
        })
      }
  }
  const jaw = joint(root, 'jaw', [Math.sin(3.8) * (exorcism ? 0.51 : 0.27), 0.68, 0.679])
  egg(jaw, [0, 0, 0], [0.25, 0.229, 0.081], 0x392937)
  for (let index = 0; index < 10; index++) {
    const angle = (index * Math.PI) / 5
    spike(
      jaw,
      [0.207 * Math.cos(angle), 0.183 * Math.sin(angle), 0.05],
      0.038,
      0.115,
      parchment,
    ).rotation.z = angle + Math.PI / 2
  }
  if (exorcism) {
    for (const x of [-0.16, 0.16]) egg(jaw, [x, 0.23, -0.075], [0.07, 0.16, 0.064], 0xaaa18e)
    for (const x of [-0.37, 0.37])
      faceted(root, { at: [x, 0.56, -0.18], size: 0.092, color: 0x86b9aa })
  }
}

function wingPair(root: THREE.Group, at: XYZ, color: number, span: number) {
  for (const side of [-1, 1]) {
    const pivot = joint(root, side === -1 ? 'flutter-left' : 'flutter-right', [
      at[0] + side * 0.11,
      at[1],
      at[2],
    ])
    for (let index = 0; index < 4; index++) {
      const wing = egg(
        pivot,
        [side * (0.14 + 0.11 * index) * span, 0.034 - index * 0.021, -index * 0.032],
        [0.23 * span - index * 0.012, 0.041, 0.15 * span],
        color,
      )
      wing.rotation.y = side * (0.12 + index * 0.11)
    }
  }
}

function swarm(root: THREE.Group) {
  for (let index = 0; index < 9; index++) {
    const angle = index * 2.4
    const unit = joint(root, 'swarm-member', [
      Math.cos(angle) * (0.23 + index * 0.055),
      0.2 + ((index * 7) % 10) * 0.089,
      Math.sin(angle) * 0.63,
    ])
    egg(unit, [0, 0, 0], [0.09, 0.079, 0.12], angle % 2 > 1 ? 0x86835b : 0x526d61)
    egg(unit, [0, 0.02, 0.1], [0.044, 0.049, 0.047], cardGold)
    wingPair(unit, [0, 0.033, 0], 0xb0b58a, 0.38)
  }
}

function wolf(root: THREE.Group, leader: boolean) {
  const fur = leader ? 0x4c5868 : 0x646d76
  const ruff = leader ? 0xb0a18a : 0x8b8b82
  egg(root, [0, 0.83, -0.04], [0.29, 0.42, 0.22], fur)
  egg(root, [0, 1.16, 0.03], [0.305, 0.23, 0.25], ruff)
  egg(root, [0, 1.36, 0.112], [0.213, 0.21, 0.21], fur)
  egg(root, [0, 1.315, 0.31], [0.131, 0.111, 0.17], ruff)
  egg(root, [0, 1.358, 0.456], [0.081, 0.059, 0.038], charcoal)
  for (const side of [-1, 1]) {
    spike(root, [side * 0.15, 1.56, 0.08], 0.09, 0.245, fur).rotation.z = -side * 0.27
    eye(root, [side * 0.102, 1.425, 0.292], 0.052, leader ? 0xefb44c : 0x9db07b)
    rod(root, {
      ends: [
        [side * 0.15, 0.73, 0],
        [side * 0.23, 0.14, 0.074],
      ],
      radius: 0.091,
      color: fur,
    })
    rod(root, {
      ends: [
        [side * 0.23, 1.04, 0],
        [side * 0.42, 0.59, 0.105],
      ],
      radius: 0.074,
      color: fur,
    })
    egg(root, [side * 0.233, 0.09, 0.155], [0.115, 0.087, 0.151], ruff)
    egg(root, [side * 0.426, 0.578, 0.142], [0.092, 0.117, 0.11], ruff)
  }
  egg(root, [0, 0.6, -0.35], [0.112, 0.36, 0.118], fur, 'tail').rotation.x = 0.7
}

function wolfPack(root: THREE.Group) {
  for (const [index, x] of [-0.61, 0, 0.61].entries()) {
    const member = joint(root, 'pack-member', [x, 0, index === 1 ? 0.28 : -0.16])
    member.rotation.y = x * -0.48
    wolf(member, false)
  }
}

function beetle(root: THREE.Group) {
  egg(root, [0, 0.24, -0.07], [0.26, 0.207, 0.37], parchment)
  for (const side of [-1, 1]) {
    egg(root, [side * 0.108, 0.322, -0.077], [0.133, 0.121, 0.335], 0xf3ebdb)
    for (const z of [-0.238, 0.028, 0.193]) {
      rod(root, {
        ends: [
          [side * 0.165, 0.21, z],
          [side * 0.36, 0.19, z + 0.054],
        ],
        radius: 0.025,
        color: charcoal,
      })
      rod(root, {
        ends: [
          [side * 0.36, 0.19, z + 0.054],
          [side * 0.437, 0.026, z - 0.042],
        ],
        radius: 0.018,
        color: charcoal,
      })
    }
    const pincer = joint(root, 'pincer', [side * 0.107, 0.302, 0.325])
    rod(pincer, {
      ends: [
        [0, 0, 0],
        [side * 0.092, 0.008, 0.164],
      ],
      radius: 0.043,
      color: parchment,
    })
    rod(pincer, {
      ends: [
        [side * 0.092, 0.008, 0.164],
        [side * 0.031, 0.02, 0.291],
      ],
      radius: 0.027,
      color: ivory,
    })
    egg(root, [side * 0.133, 0.305, 0.267], [0.046, 0.049, 0.037], charcoal)
  }
}

function owl(root: THREE.Group) {
  const bark = 0x8d7562
  egg(root, [0, 0.48, -0.01], [0.309, 0.385, 0.259], bark)
  egg(root, [0, 0.78, 0.09], [0.327, 0.272, 0.271], bark)
  egg(root, [0, 0.48, 0.204], [0.205, 0.26, 0.1], parchment)
  for (const side of [-1, 1]) {
    egg(root, [side * 0.135, 0.792, 0.278], [0.151, 0.149, 0.071], 0xddc5a1)
    eye(root, [side * 0.135, 0.804, 0.339], 0.086)
    egg(root, [side * 0.137, 0.077, 0.096], [0.088, 0.076, 0.13], 0xc4a36a)
  }
  wingPair(root, [0, 0.53, -0.092], 0xa58869, 0.94)
  spike(root, [0, 0.717, 0.373], 0.075, 0.15, cardGold).rotation.x = Math.PI / 2
  const letter = cuboid(root, {
    at: [0.033, 0.27, 0.277],
    size: [0.233, 0.147, 0.023],
    color: parchment,
  })
  letter.name = 'letter'
  letter.rotation.z = -0.16
  faceted(root, { at: [0.033, 0.272, 0.298], size: 0.036, color: 0xaf6954 })
}

function fish(root: THREE.Group) {
  const scales = 0x607d8e
  egg(root, [0, 0.38, -0.06], [0.224, 0.27, 0.48], scales)
  egg(root, [0, 0.373, 0.297], [0.263, 0.245, 0.27], 0x778e91)
  egg(root, [0, 0.293, 0.486], [0.205, 0.09, 0.079], 0x3c4656)
  for (const side of [-1, 1]) {
    eye(root, [side * 0.196, 0.494, 0.424], 0.085, 0xe0aa54)
    egg(root, [side * 0.252, 0.27, -0.08], [0.208, 0.064, 0.154], 0x9e786a).rotation.z =
      side * -0.31
  }
  const tail = joint(root, 'tail', [0, 0.38, -0.43])
  for (const sign of [-1, 1]) {
    egg(tail, [0, sign * 0.13, -0.13], [0.074, 0.205, 0.139], 0x8b7484).rotation.x = -sign * 0.51
  }
}

function genie(root: THREE.Group) {
  const purple = 0x687298
  egg(root, [0, 0.83, 0], [0.27, 0.25, 0.17], purple)
  egg(root, [0, 1.17, 0.03], [0.192, 0.205, 0.16], 0xa38bb1)
  for (const side of [-1, 1]) {
    eye(root, [side * 0.082, 1.2, 0.16], 0.053, 0x8cc4b8)
    rod(root, {
      ends: [
        [side * 0.2, 0.94, 0],
        [side * 0.41, 0.83, 0.18],
      ],
      radius: 0.064,
      color: purple,
    })
    loop(root, { at: [side * 0.18, 1.083, 0.053], radius: 0.068, color: cardGold })
  }
  for (let index = 0; index < 7; index++) {
    const phase = index / 6
    const width = 0.055 + phase * 0.18
    egg(
      root,
      [Math.sin(phase * 5.8) * (1 - phase) * 0.3, 0.075 + phase * 0.57, 0],
      [width, 0.098, width * 0.81],
      index % 2 ? purple : 0x8b86ae,
    )
  }
  const halo = loop(root, { at: [0, 1.41, 0], radius: 0.145, color: cardGold })
  halo.rotation.x = Math.PI / 2
}

function gorilla(root: THREE.Group, color: number, contrast: number) {
  egg(root, [0, 0.74, 0], [0.343, 0.39, 0.302], color)
  egg(root, [0, 1.075, 0.09], [0.266, 0.282, 0.236], color)
  egg(root, [0, 0.995, 0.26], [0.17, 0.147, 0.104], contrast)
  egg(root, [0, 0.982, 0.35], [0.098, 0.049, 0.043], charcoal)
  egg(root, [0, 0.73, 0.253], [0.252, 0.249, 0.093], contrast)
  for (const side of [-1, 1]) {
    eye(root, [side * 0.09, 1.109, 0.286], 0.062, teal)
    egg(root, [side * 0.294, 0.855, -0.024], [0.194, 0.234, 0.216], color)
    rod(root, {
      ends: [
        [side * 0.353, 0.81, 0],
        [side * 0.463, 0.16, 0.185],
      ],
      radius: 0.139,
      color,
    })
    egg(root, [side * 0.465, 0.137, 0.227], [0.144, 0.132, 0.15], contrast)
    egg(root, [side * 0.192, 0.177, -0.067], [0.157, 0.186, 0.158], color)
  }
}

function devils(root: THREE.Group) {
  for (const [index, x] of [-0.58, 0, 0.58].entries()) {
    const puppet = joint(root, 'pack-member', [x, 0, index === 1 ? 0.22 : -0.09])
    puppet.rotation.y = x * -0.52
    const shade = index === 1 ? 0x5d6b97 : 0x738da2
    egg(puppet, [0, 0.73, 0], [0.215, 0.38, 0.155], shade)
    egg(puppet, [0, 1.16, 0.019], [0.139, 0.16, 0.13], shade)
    const visor = cuboid(puppet, {
      at: [0, 1.174, 0.14],
      size: [0.218, 0.055, 0.026],
      color: 0xacf3d9,
    })
    visor.name = 'visor'
    for (const side of [-1, 1]) {
      rod(puppet, {
        ends: [
          [side * 0.167, 0.9, 0],
          [side * 0.28, 0.58, 0.12],
        ],
        radius: 0.061,
        color: shade,
      })
      rod(puppet, {
        ends: [
          [side * 0.1, 0.55, 0],
          [side * 0.145, 0.08, 0.07],
        ],
        radius: 0.073,
        color: shade,
      })
    }
    faceted(puppet, { at: [0, 0.81, 0.135], size: 0.069, color: teal })
  }
}

function drapedFigure(root: THREE.Group, gown: number, face: number) {
  part(root, new THREE.CylinderGeometry(0.17, 0.29, 0.75, 12), {
    at: [0, 0.39, 0],
    color: gown,
  }).scale.z = 0.66
  egg(root, [0, 0.91, 0], [0.2, 0.31, 0.135], gown)
  egg(root, [0, 1.33, 0.036], [0.153, 0.178, 0.14], face)
  for (const side of [-1, 1]) {
    rod(root, {
      ends: [
        [side * 0.16, 1.12, -0.02],
        [side * 0.3, 0.86, 0.136],
      ],
      radius: 0.054,
      color: gown,
    })
    egg(root, [side * 0.298, 0.83, 0.169], [0.054, 0.066, 0.06], face)
  }
}

function angel(root: THREE.Group) {
  drapedFigure(root, 0xe9e1d6, 0xe6bf9a)
  for (const side of [-1, 1]) {
    const wing = joint(root, side === -1 ? 'flutter-left' : 'flutter-right', [
      side * 0.14,
      1.08,
      -0.12,
    ])
    for (let index = 0; index < 7; index++) {
      const plume = egg(
        wing,
        [side * (0.25 + 0.082 * index), 0.24 - 0.054 * index, -index * 0.024],
        [0.072, 0.23 + index * 0.01, 0.046],
        index % 2 === 0 ? 0xf3ebd8 : 0xe5d6bc,
      )
      plume.rotation.z = side * (-0.9 - index * 0.1)
    }
  }
  loop(root, { at: [0, 1.59, 0.04], radius: 0.171, color: cardGold }).rotation.x = Math.PI / 2
}

function mermaid(root: THREE.Group) {
  const scale = 0x447f82
  const skin = 0xdba78d
  const hair = 0x655776
  egg(root, [0, 0.69, 0.025], [0.15, 0.26, 0.11], 0x8db0aa)
  egg(root, [0, 0.98, 0.015], [0.164, 0.178, 0.155], hair)
  egg(root, [0, 0.964, 0.132], [0.118, 0.136, 0.081], skin)
  egg(root, [0, 0.925, 0.211], [0.034, 0.018, 0.012], 0x7d4759, 'mouth')
  for (const side of [-1, 1]) {
    egg(root, [side * 0.055, 0.986, 0.193], [0.024, 0.018, 0.014], charcoal)
    rod(root, {
      ends: [
        [side * 0.117, 0.794, 0.026],
        [side * 0.249, 0.565, 0.152],
      ],
      radius: 0.036,
      color: skin,
    })
  }
  const tail = joint(root, 'tail', [0, 0.46, 0])
  egg(tail, [0, -0.11, -0.16], [0.142, 0.129, 0.27], scale).rotation.x = -0.34
  egg(tail, [0.124, -0.205, -0.43], [0.124, 0.087, 0.235], scale).rotation.y = -0.63
  for (const side of [-1, 1]) {
    egg(tail, [0.234 + side * 0.104, -0.15, -0.61], [0.133, 0.039, 0.203], teal).rotation.y =
      -0.63 + side * 0.67
  }
}

function silverDog(root: THREE.Group) {
  const fur = 0xa2b4bd
  egg(root, [0, 0.57, -0.12], [0.241, 0.262, 0.425], fur)
  egg(root, [0, 0.813, 0.269], [0.211, 0.207, 0.218], 0xb9c9cd)
  egg(root, [0, 0.744, 0.458], [0.165, 0.135, 0.161], 0xc3cccd)
  egg(root, [0, 0.792, 0.591], [0.093, 0.063, 0.046], charcoal)
  egg(root, [0, 0.64, -0.502], [0.086, 0.236, 0.076], fur, 'tail').rotation.x = -0.71
  for (const side of [-1, 1]) {
    egg(root, [side * 0.192, 0.763, 0.262], [0.084, 0.169, 0.092], 0x7d939f).rotation.z =
      -side * 0.24
    eye(root, [side * 0.107, 0.856, 0.423], 0.059, 0xbeb695)
    for (const z of [-0.382, 0.171]) {
      rod(root, {
        ends: [
          [side * 0.152, 0.483, z],
          [side * 0.17, 0.101, z],
        ],
        radius: 0.063,
        color: fur,
      })
      egg(root, [side * 0.17, 0.084, z + 0.058], [0.086, 0.084, 0.121], 0xc1cccd)
    }
  }
}

function cookie(root: THREE.Group) {
  const portrait = joint(root, 'portrait')
  portrait.scale.setScalar(1.13)
  drapedFigure(portrait, 0x689786, 0xc7987c)
  egg(root, [0, 1.52, -0.054], [0.218, 0.201, 0.151], 0x575568)
  egg(root, [0, 1.67, -0.103], [0.102, 0.112, 0.109], 0x575568)
  egg(root, [0, 1.49, 0.084], [0.139, 0.159, 0.113], 0xc7987c)
  for (const x of [-0.065, 0.065]) egg(root, [x, 1.515, 0.178], [0.028, 0.019, 0.012], charcoal)
  cuboid(root, {
    at: [0.075, 0.98, 0.19],
    size: [0.085, 0.14, 0.02],
    color: parchment,
  }).rotation.z = -0.14
}

const builders: Record<CreatureId, (root: THREE.Group) => void> = {
  cook,
  cyclops,
  lizard,
  puffball,
  horse,
  rat,
  oneEye,
  slime,
  worm,
  swarm,
  wolfPack,
  wolfChief: (root) => wolf(root, true),
  beetle,
  owl,
  angel,
  galgaida: fish,
  genie,
  fairyKing: (root) =>
    paletteCard(root, '016', (model) => {
      for (const x of [-0.074, 0, 0.074]) spike(model, [x, 1.22, 0], 0.03, 0.122, cardGold)
    }),
  imp: (root) =>
    paletteCard(root, '018', (model) => {
      for (const x of [-0.087, 0.087])
        spike(model, [x, 1.13, 0.025], 0.047, 0.174, charcoal).rotation.z = -x * 4
    }),
  mermaid,
  dino: (root) => paletteCard(root, '050'),
  dragon: (root) => paletteCard(root, '051'),
  locust: (root) => paletteCard(root, '052'),
  butterfly: (root) => paletteCard(root, '054'),
  silverDog,
  panda: (root) => paletteCard(root, '099'),
  exorcismBeast: (root) => worm(root, true),
  whiteGorilla: (root) => gorilla(root, 0xd9d3be, 0xa7a09c),
  blackGorilla: (root) => gorilla(root, 0x343745, 0x647078),
  razorDevils: devils,
  cookie,
}

const fieldScale: Partial<Record<CreatureId, number>> = {
  cyclops: 0.82,
  horse: 0.82,
  lizard: 0.85,
  puffball: 0.8,
  rat: 0.86,
  wolfPack: 0.84,
}

export function createCreatureModel(id: CreatureId) {
  const root = new THREE.Group()
  root.name = id
  const body = joint(root, 'body')
  builders[id](body)
  const scale = fieldScale[id] ?? 1
  body.scale.setScalar(scale)
  const bounds = new THREE.Box3().setFromObject(body)
  body.position.y = -bounds.min.y
  return root
}
