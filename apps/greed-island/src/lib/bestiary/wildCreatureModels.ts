import * as THREE from 'three'
import { cardGold } from '../three/cardMesh'
import { cuboid, faceted, iron, ivory, loop, rod, type XYZ } from '../three/materialGeometry'
import {
  charcoal,
  parchment,
  egg,
  spike,
  joint,
  sides,
  sideName,
  anchor,
  eye,
} from './creatureModelParts'

export function oneEye(root: THREE.Group) {
  const prism = joint(root, 'prism', [0, 0.47, 0])
  const box = cuboid(prism, {
    at: [0, 0, 0],
    size: [0.66, 0.58, 0.46],
    color: 0x547985,
  })
  box.rotation.z = -0.09
  const frame = loop(prism, {
    at: [0, 0, 0.249],
    radius: 0.206,
    color: cardGold,
  })
  frame.rotation.z = -0.09
  eye(prism, { at: [0, 0, 0.25], size: 0.16, iris: 0xe99357 })
  for (const x of [-0.29, 0.29])
    for (const y of [-0.245, 0.245]) {
      faceted(prism, { at: [x, y, 0.23], size: 0.075, color: iron })
    }
}

export function slime(root: THREE.Group) {
  const jelly = joint(root, 'jelly')
  const core = egg(jelly, {
    at: [0, 0.37, 0],
    size: [0.49, 0.43, 0.45],
    color: 0x77ae87,
  })
  core.material.transparent = true
  core.material.opacity = 0.84
  egg(jelly, {
    at: [0, 0.13, 0.035],
    size: [0.52, 0.154, 0.44],
    color: 0x6b977c,
  })
  for (const side of [-1, 1])
    eye(jelly, {
      at: [side * 0.134, 0.42, 0.374],
      size: 0.076,
      iris: 0x8db8aa,
    })
  egg(jelly, {
    at: [0, 0.281, 0.435],
    size: [0.119, 0.047, 0.027],
    color: 0x345d5f,
  })
  for (const x of [-0.3, 0.26])
    egg(jelly, {
      at: [x, 0.49, 0.28],
      size: [0.044, 0.097, 0.023],
      color: 0xafd9b6,
    }).rotation.z = x * -2
}

export function worm(root: THREE.Group, exorcism = false) {
  const base = exorcism ? 0x786783 : 0x88687e
  const segments = Array.from({ length: 9 }, (_, index) => {
    const ratio = index / 8
    const segment = joint(root, 'segment', [
      Math.sin(ratio * 3.8) * (exorcism ? 0.51 : 0.27),
      0.19 + ratio ** 3 * 0.48,
      -0.85 + ratio * 1.39,
    ])
    const radius = 0.11 + ratio * 0.18
    egg(segment, {
      at: [0, 0, 0],
      size: [radius, radius * 1.06, 0.17],
      color: index % 2 ? base : 0x9c768a,
    })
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
    return segment
  })
  const head = segments[segments.length - 1]
  const jaw = joint(head, 'jaw', [0, 0.01, 0.139])
  egg(jaw, { at: [0, 0, 0], size: [0.25, 0.229, 0.081], color: 0x392937 })
  for (let index = 0; index < 10; index++) {
    const angle = (index * Math.PI) / 5
    spike(jaw, {
      at: [0.207 * Math.cos(angle), 0.183 * Math.sin(angle), 0.05],
      radius: 0.038,
      height: 0.115,
      color: parchment,
    }).rotation.z = angle + Math.PI / 2
  }
  if (exorcism) {
    for (const x of [-0.16, 0.16])
      egg(jaw, {
        at: [x, 0.23, -0.075],
        size: [0.07, 0.16, 0.064],
        color: 0xaaa18e,
      })
    for (const x of [-0.37, 0.37])
      faceted(root, { at: [x, 0.56, -0.18], size: 0.092, color: 0x86b9aa })
  }
}

function wingPair(
  root: THREE.Group,
  { at, color, span }: { at: XYZ; color: number; span: number },
) {
  for (const side of [-1, 1]) {
    const pivot = joint(root, side === -1 ? 'flutter-left' : 'flutter-right', [
      at[0] + side * 0.11,
      at[1],
      at[2],
    ])
    for (let index = 0; index < 4; index++) {
      const wing = egg(pivot, {
        at: [side * (0.14 + 0.11 * index) * span, 0.034 - index * 0.021, -index * 0.032],
        size: [0.23 * span - index * 0.012, 0.041, 0.15 * span],
        color: color,
      })
      wing.rotation.y = side * (0.12 + index * 0.11)
    }
  }
}

export function swarm(root: THREE.Group) {
  for (let index = 0; index < 9; index++) {
    const angle = index * 2.4
    const unit = joint(root, 'swarm-member', [
      Math.cos(angle) * (0.23 + index * 0.055),
      0.2 + ((index * 7) % 10) * 0.089,
      Math.sin(angle) * 0.63,
    ])
    egg(unit, {
      at: [0, 0, 0],
      size: [0.09, 0.079, 0.12],
      color: angle % 2 > 1 ? 0x86835b : 0x526d61,
    })
    egg(unit, {
      at: [0, 0.02, 0.1],
      size: [0.044, 0.049, 0.047],
      color: cardGold,
    })
    wingPair(unit, { at: [0, 0.033, 0], color: 0xb0b58a, span: 0.38 })
  }
}

export function wolf(root: THREE.Group, leader: boolean) {
  const fur = leader ? 0x4c5868 : 0x646d76
  const ruff = leader ? 0xb0a18a : 0x8b8b82
  egg(root, { at: [0, 0.83, -0.04], size: [0.29, 0.42, 0.22], color: fur })
  egg(root, { at: [0, 1.16, 0.03], size: [0.305, 0.23, 0.25], color: ruff })
  const head = joint(root, 'head')
  egg(head, { at: [0, 1.36, 0.112], size: [0.213, 0.21, 0.21], color: fur })
  egg(head, { at: [0, 1.315, 0.31], size: [0.131, 0.111, 0.17], color: ruff })
  egg(head, {
    at: [0, 1.358, 0.456],
    size: [0.081, 0.059, 0.038],
    color: charcoal,
  })
  for (const side of sides) {
    spike(head, {
      at: [side * 0.15, 1.56, 0.08],
      radius: 0.09,
      height: 0.245,
      color: fur,
    }).rotation.z = -side * 0.27
    eye(head, {
      at: [side * 0.102, 1.425, 0.292],
      size: 0.052,
      iris: leader ? 0xefb44c : 0x9db07b,
    })
    const leg = joint(root, `leg-${sideName(side)}`)
    rod(leg, {
      ends: [
        [side * 0.15, 0.73, 0],
        [side * 0.23, 0.14, 0.074],
      ],
      radius: 0.091,
      color: fur,
    })
    egg(leg, {
      at: [side * 0.233, 0.09, 0.155],
      size: [0.115, 0.087, 0.151],
      color: ruff,
    })
    anchor(leg, [side * 0.15, 0.73, 0])
    const arm = joint(root, `arm-${sideName(side)}`)
    rod(arm, {
      ends: [
        [side * 0.23, 1.04, 0],
        [side * 0.42, 0.59, 0.105],
      ],
      radius: 0.074,
      color: fur,
    })
    egg(arm, {
      at: [side * 0.426, 0.578, 0.142],
      size: [0.092, 0.117, 0.11],
      color: ruff,
    })
    anchor(arm, [side * 0.23, 1.04, 0])
  }
  const jaw = joint(head, 'jaw', [0, 1.262, 0.255])
  egg(jaw, { at: [0, -0.03, 0.12], size: [0.096, 0.059, 0.098], color: fur })
  anchor(head, [0, 1.18, 0.07])
  const tail = joint(root, 'tail', [0, 0.81, -0.21])
  egg(tail, {
    at: [0, -0.21, -0.14],
    size: [0.112, 0.36, 0.118],
    color: fur,
  }).rotation.x = 0.7
}

export function wolfPack(root: THREE.Group) {
  for (const [index, x] of [-0.61, 0, 0.61].entries()) {
    const member = joint(root, 'pack-member', [x, 0, index === 1 ? 0.28 : -0.16])
    member.rotation.y = x * -0.48
    wolf(member, false)
  }
}

export function beetle(root: THREE.Group) {
  egg(root, {
    at: [0, 0.24, -0.07],
    size: [0.26, 0.207, 0.37],
    color: parchment,
  })
  const head = joint(root, 'head')
  for (const side of sides) {
    const wing = joint(root, `flutter-${sideName(side)}`, [side * 0.055, 0.322, 0.215])
    egg(wing, {
      at: [side * 0.053, 0, -0.292],
      size: [0.133, 0.121, 0.335],
      color: 0xf3ebdb,
    })
    for (const [index, z] of [-0.238, 0.028, 0.193].entries()) {
      const row = ['back', 'middle', 'front'][index]
      const leg = joint(root, `leg-${row}-${sideName(side)}`)
      rod(leg, {
        ends: [
          [side * 0.165, 0.21, z],
          [side * 0.36, 0.19, z + 0.054],
        ],
        radius: 0.025,
        color: charcoal,
      })
      rod(leg, {
        ends: [
          [side * 0.36, 0.19, z + 0.054],
          [side * 0.437, 0.026, z - 0.042],
        ],
        radius: 0.018,
        color: charcoal,
      })
      anchor(leg, [side * 0.165, 0.21, z])
    }
    const pincer = joint(head, `pincer-${sideName(side)}`, [side * 0.107, 0.302, 0.325])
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
    egg(head, {
      at: [side * 0.133, 0.305, 0.267],
      size: [0.046, 0.049, 0.037],
      color: charcoal,
    })
  }
  anchor(head, [0, 0.255, 0.23])
}

export function owl(root: THREE.Group) {
  const bark = 0x8d7562
  egg(root, { at: [0, 0.48, -0.01], size: [0.309, 0.385, 0.259], color: bark })
  const head = joint(root, 'head')
  egg(head, { at: [0, 0.78, 0.09], size: [0.327, 0.272, 0.271], color: bark })
  egg(root, {
    at: [0, 0.48, 0.204],
    size: [0.205, 0.26, 0.1],
    color: parchment,
  })
  for (const side of sides) {
    egg(head, {
      at: [side * 0.135, 0.792, 0.278],
      size: [0.151, 0.149, 0.071],
      color: 0xddc5a1,
    })
    eye(head, { at: [side * 0.135, 0.804, 0.339], size: 0.086 })
    const leg = joint(root, `leg-${sideName(side)}`, [side * 0.137, 0.19, 0.045])
    egg(leg, {
      at: [0, -0.113, 0.051],
      size: [0.088, 0.076, 0.13],
      color: 0xc4a36a,
    })
  }
  wingPair(root, { at: [0, 0.53, -0.092], color: 0xa58869, span: 0.94 })
  spike(head, {
    at: [0, 0.717, 0.373],
    radius: 0.075,
    height: 0.15,
    color: cardGold,
  }).rotation.x = Math.PI / 2
  anchor(head, [0, 0.65, 0.09])
  const letter = joint(root, 'letter', [0.033, 0.27, 0.277])
  cuboid(letter, {
    at: [0, 0, 0],
    size: [0.233, 0.147, 0.023],
    color: parchment,
  })
  letter.rotation.z = -0.16
  faceted(letter, { at: [0, 0.002, 0.021], size: 0.036, color: 0xaf6954 })
}

export function fish(root: THREE.Group) {
  const scales = 0x607d8e
  egg(root, { at: [0, 0.38, -0.06], size: [0.224, 0.27, 0.48], color: scales })
  const head = joint(root, 'head')
  egg(head, {
    at: [0, 0.373, 0.297],
    size: [0.263, 0.245, 0.27],
    color: 0x778e91,
  })
  const mouth = joint(head, 'mouth', [0, 0.293, 0.426])
  egg(mouth, { at: [0, 0, 0.06], size: [0.205, 0.09, 0.079], color: 0x3c4656 })
  for (const side of sides) {
    eye(head, {
      at: [side * 0.196, 0.494, 0.424],
      size: 0.085,
      iris: 0xe0aa54,
    })
    const fin = joint(root, `fin-${sideName(side)}`, [side * 0.164, 0.285, -0.05])
    egg(fin, {
      at: [side * 0.088, -0.015, -0.03],
      size: [0.208, 0.064, 0.154],
      color: 0x9e786a,
    }).rotation.z = side * -0.31
  }
  anchor(head, [0, 0.365, 0.175])
  const tail = joint(root, 'tail', [0, 0.38, -0.43])
  for (const sign of [-1, 1]) {
    egg(tail, {
      at: [0, sign * 0.13, -0.13],
      size: [0.074, 0.205, 0.139],
      color: 0x8b7484,
    }).rotation.x = -sign * 0.51
  }
}

export function genie(root: THREE.Group) {
  const purple = 0x687298
  egg(root, { at: [0, 0.83, 0], size: [0.27, 0.25, 0.17], color: purple })
  const head = joint(root, 'head')
  egg(head, {
    at: [0, 1.17, 0.03],
    size: [0.192, 0.205, 0.16],
    color: 0xa38bb1,
  })
  for (const side of sides) {
    eye(head, { at: [side * 0.082, 1.2, 0.16], size: 0.053, iris: 0x8cc4b8 })
    const arm = joint(root, `arm-${sideName(side)}`)
    rod(arm, {
      ends: [
        [side * 0.2, 0.94, 0],
        [side * 0.41, 0.83, 0.18],
      ],
      radius: 0.064,
      color: purple,
    })
    anchor(arm, [side * 0.2, 0.94, 0])
    loop(head, {
      at: [side * 0.18, 1.083, 0.053],
      radius: 0.068,
      color: cardGold,
    })
  }
  for (let index = 0; index < 7; index++) {
    const phase = index / 6
    const width = 0.055 + phase * 0.18
    egg(root, {
      at: [Math.sin(phase * 5.8) * (1 - phase) * 0.3, 0.075 + phase * 0.57, 0],
      size: [width, 0.098, width * 0.81],
      color: index % 2 ? purple : 0x8b86ae,
    })
  }
  const halo = loop(head, { at: [0, 1.41, 0], radius: 0.145, color: cardGold })
  halo.rotation.x = Math.PI / 2
  anchor(head, [0, 1.01, 0.03])
}
