import * as THREE from 'three'
import { cardGold, part } from '../three/cardMesh'
import { wings } from '../three/materialCreatures'
import { cuboid, faceted, iron, ivory, loop, rod } from '../three/materialGeometry'
import {
  charcoal,
  parchment,
  teal,
  egg,
  spike,
  joint,
  sides,
  sideName,
  anchor,
  eye,
} from './creatureModelParts'

function drapedFigure(root: THREE.Group, gown: number, face: number) {
  part(root, new THREE.CylinderGeometry(0.17, 0.29, 0.75, 12), {
    at: [0, 0.39, 0],
    color: gown,
  }).scale.z = 0.66
  egg(root, { at: [0, 0.91, 0], size: [0.2, 0.31, 0.135], color: gown })
  for (const side of sides) {
    const arm = joint(root, `arm-${sideName(side)}`)
    rod(arm, {
      ends: [
        [side * 0.16, 1.12, -0.02],
        [side * 0.3, 0.86, 0.136],
      ],
      radius: 0.054,
      color: gown,
    })
    egg(arm, {
      at: [side * 0.298, 0.83, 0.169],
      size: [0.054, 0.066, 0.06],
      color: face,
    })
    anchor(arm, [side * 0.16, 1.12, -0.02])
  }
}

export function angel(root: THREE.Group) {
  drapedFigure(root, 0xe9e1d6, 0xe6bf9a)
  const head = joint(root, 'head')
  egg(head, {
    at: [0, 1.33, 0.036],
    size: [0.153, 0.178, 0.14],
    color: 0xe6bf9a,
  })
  for (const side of [-1, 1]) {
    const wing = joint(root, side === -1 ? 'flutter-left' : 'flutter-right', [
      side * 0.14,
      1.08,
      -0.12,
    ])
    for (let index = 0; index < 7; index++) {
      const plume = egg(wing, {
        at: [side * (0.25 + 0.082 * index), 0.24 - 0.054 * index, -index * 0.024],
        size: [0.072, 0.23 + index * 0.01, 0.046],
        color: index % 2 === 0 ? 0xf3ebd8 : 0xe5d6bc,
      })
      plume.rotation.z = side * (-0.9 - index * 0.1)
    }
  }
  loop(head, {
    at: [0, 1.59, 0.04],
    radius: 0.171,
    color: cardGold,
  }).rotation.x = Math.PI / 2
  anchor(head, [0, 1.19, 0.036])
}

export function mermaid(root: THREE.Group) {
  const scale = 0x447f82
  const skin = 0xdba78d
  const hair = 0x655776
  egg(root, {
    at: [0, 0.69, 0.025],
    size: [0.15, 0.26, 0.11],
    color: 0x8db0aa,
  })
  const head = joint(root, 'head')
  egg(head, { at: [0, 0.98, 0.015], size: [0.164, 0.178, 0.155], color: hair })
  egg(head, {
    at: [0, 0.964, 0.132],
    size: [0.118, 0.136, 0.081],
    color: skin,
  })
  egg(head, {
    at: [0, 0.925, 0.211],
    size: [0.034, 0.018, 0.012],
    color: 0x7d4759,
    name: 'mouth',
  })
  for (const side of sides) {
    egg(head, {
      at: [side * 0.055, 0.986, 0.193],
      size: [0.024, 0.018, 0.014],
      color: charcoal,
    })
    const arm = joint(root, `arm-${sideName(side)}`)
    rod(arm, {
      ends: [
        [side * 0.117, 0.794, 0.026],
        [side * 0.249, 0.565, 0.152],
      ],
      radius: 0.036,
      color: skin,
    })
    anchor(arm, [side * 0.117, 0.794, 0.026])
  }
  anchor(head, [0, 0.85, 0.065])
  const tail = joint(root, 'tail', [0, 0.46, 0])
  egg(tail, {
    at: [0, -0.11, -0.16],
    size: [0.142, 0.129, 0.27],
    color: scale,
  }).rotation.x = -0.34
  egg(tail, {
    at: [0.124, -0.205, -0.43],
    size: [0.124, 0.087, 0.235],
    color: scale,
  }).rotation.y = -0.63
  for (const side of sides) {
    egg(tail, {
      at: [0.234 + side * 0.104, -0.15, -0.61],
      size: [0.133, 0.039, 0.203],
      color: teal,
    }).rotation.y = -0.63 + side * 0.67
  }
}

export function silverDog(root: THREE.Group) {
  const fur = 0xa2b4bd
  egg(root, { at: [0, 0.57, -0.12], size: [0.241, 0.262, 0.425], color: fur })
  const head = joint(root, 'head')
  egg(head, {
    at: [0, 0.813, 0.269],
    size: [0.211, 0.207, 0.218],
    color: 0xb9c9cd,
  })
  egg(head, {
    at: [0, 0.744, 0.458],
    size: [0.165, 0.135, 0.161],
    color: 0xc3cccd,
  })
  egg(head, {
    at: [0, 0.792, 0.591],
    size: [0.093, 0.063, 0.046],
    color: charcoal,
  })
  const tail = joint(root, 'tail', [0, 0.558, -0.418])
  egg(tail, {
    at: [0, 0.082, -0.084],
    size: [0.086, 0.236, 0.076],
    color: fur,
  }).rotation.x = -0.71
  for (const side of sides) {
    egg(head, {
      at: [side * 0.192, 0.763, 0.262],
      size: [0.084, 0.169, 0.092],
      color: 0x7d939f,
    }).rotation.z = -side * 0.24
    eye(head, {
      at: [side * 0.107, 0.856, 0.423],
      size: 0.059,
      iris: 0xbeb695,
    })
    for (const z of [-0.382, 0.171]) {
      const leg = joint(root, `leg-${z > 0 ? 'front' : 'back'}-${sideName(side)}`)
      rod(leg, {
        ends: [
          [side * 0.152, 0.483, z],
          [side * 0.17, 0.101, z],
        ],
        radius: 0.063,
        color: fur,
      })
      egg(leg, {
        at: [side * 0.17, 0.084, z + 0.058],
        size: [0.086, 0.084, 0.121],
        color: 0xc1cccd,
      })
      anchor(leg, [side * 0.152, 0.483, z])
    }
  }
  anchor(head, [0, 0.625, 0.227])
}

export function cookie(root: THREE.Group) {
  drapedFigure(root, 0x689786, 0xc7987c)
  const head = joint(root, 'head')
  egg(head, {
    at: [0, 1.52, -0.054],
    size: [0.218, 0.201, 0.151],
    color: 0x575568,
  })
  egg(head, {
    at: [0, 1.67, -0.103],
    size: [0.102, 0.112, 0.109],
    color: 0x575568,
  })
  egg(head, {
    at: [0, 1.49, 0.084],
    size: [0.139, 0.159, 0.113],
    color: 0xc7987c,
  })
  for (const x of [-0.065, 0.065])
    egg(head, {
      at: [x, 1.515, 0.178],
      size: [0.028, 0.019, 0.012],
      color: charcoal,
    })
  egg(head, {
    at: [0, 1.447, 0.182],
    size: [0.029, 0.015, 0.012],
    color: 0x814c52,
    name: 'mouth',
  })
  anchor(head, [0, 1.3, 0.045])
  cuboid(root, {
    at: [0.075, 0.98, 0.19],
    size: [0.085, 0.14, 0.02],
    color: parchment,
  }).rotation.z = -0.14
}

export function fairy(root: THREE.Group, imp = false) {
  const look = imp
    ? {
        color: 0x9f4d57,
        crown: iron,
        horns: [-0.087, 0.087],
        height: 0.21,
        radius: 0.047,
        length: 0.174,
        hornColor: charcoal,
        iris: 0xa15358,
        wings: [0x734766, 0x92566d] as const,
      }
    : {
        color: 0xe9c579,
        crown: cardGold,
        horns: [-0.074, 0, 0.074],
        height: 0.3,
        radius: 0.03,
        length: 0.122,
        hornColor: cardGold,
        iris: teal,
        wings: [0xdad7ee, 0x9da2d2] as const,
      }
  const { color } = look
  egg(root, { at: [0, 0.77, 0], size: [0.13, 0.18, 0.1], color: color })
  const head = joint(root, 'head', [0, 0.92, 0.02])
  egg(head, { at: [0, 0.09, 0], size: [0.12, 0.12, 0.1], color: ivory })
  faceted(head, { at: [0, 0.24, -0.02], size: 0.09, color: look.crown })
  for (const x of look.horns) {
    spike(head, {
      at: [x, look.height, 0],
      radius: look.radius,
      height: look.length,
      color: look.hornColor,
    }).rotation.z = -x * 4
  }
  for (const side of sides) {
    eye(head, {
      at: [side * 0.051, 0.085, 0.089],
      size: 0.032,
      iris: look.iris,
    })
    const arm = joint(root, `arm-${sideName(side)}`, [side * 0.1, 0.83, 0])
    rod(arm, {
      ends: [
        [0, 0, 0],
        [side * 0.08, -0.15, 0.045],
      ],
      radius: 0.027,
      color,
    })
    egg(arm, {
      at: [side * 0.08, -0.15, 0.045],
      size: [0.035, 0.039, 0.033],
      color: ivory,
    })
  }
  wings(root, 0.8, [...look.wings])
}

export function smallReptile(root: THREE.Group, dragon = false) {
  const color = dragon ? 0x756cb0 : 0x89a354
  egg(root, { at: [0, 0.47, 0], size: [0.22, 0.3, 0.42], color: color })
  const head = joint(root, 'head', [0, 0.625, 0.235])
  egg(head, { at: [0, 0.115, 0.065], size: [0.18, 0.18, 0.22], color: color })
  const jaw = joint(head, 'jaw', [0, 0.049, 0.166])
  egg(jaw, {
    at: [0, -0.008, 0.071],
    size: [0.137, 0.073, 0.097],
    color: dragon ? 0x9086be : 0xa5ad71,
  })
  const tail = joint(root, 'tail', [0, 0.45, -0.22])
  rod(tail, {
    ends: [
      [0, 0, 0],
      [0.18, -0.25, -0.56],
    ],
    radius: 0.07,
    color,
  })

  for (const side of sides) {
    eye(head, {
      at: [side * 0.107, 0.155, 0.213],
      size: 0.047,
      iris: dragon ? 0xb9a57a : 0x8c713f,
    })
    const leg = joint(root, `leg-${sideName(side)}`, [side * 0.13, 0.39, 0.04])
    egg(leg, { at: [0, -0.24, 0.04], size: [0.12, 0.17, 0.14], color: color })
    const arm = joint(root, `arm-${sideName(side)}`, [side * 0.127, 0.52, 0.26])
    egg(arm, {
      at: [side * 0.025, -0.061, 0.067],
      size: [0.045, 0.093, 0.05],
      color: color,
    })
    if (dragon)
      rod(head, {
        ends: [
          [side * 0.11, 0.215, 0.015],
          [side * 0.18, 0.415, -0.115],
        ],
        radius: 0.037,
        color: cardGold,
      })
  }

  if (dragon) {
    wings(root, 0.58, [0xa384bc, 0x7e67a0])
  } else {
    const crest = joint(head, 'generation-crest', [0, 0.19, 0.015])
    for (const z of [-0.115, 0, 0.115])
      spike(crest, {
        at: [0, 0.065, z],
        radius: 0.061,
        height: 0.19,
        color: 0xc49961,
      })
    crest.visible = false
  }
}

export function locust(root: THREE.Group) {
  const green = 0x70783b
  egg(root, { at: [0, 0.24, 0], size: [0.12, 0.13, 0.33], color: green })
  egg(root, {
    at: [0, 0.16, -0.21],
    size: [0.075, 0.075, 0.075],
    color: ivory,
  })
  const head = joint(root, 'head')
  egg(head, {
    at: [0, 0.3, 0.32],
    size: [0.105, 0.12, 0.115],
    color: 0x98a852,
  })
  for (const side of sides) {
    rod(head, {
      ends: [
        [side * 0.06, 0.37, 0.39],
        [side * 0.15, 0.56, 0.56],
      ],
      radius: 0.015,
      color: 0x535744,
    })
    const leg = joint(root, `leg-back-${sideName(side)}`)
    rod(leg, {
      ends: [
        [side * 0.1, 0.24, -0.02],
        [side * 0.21, 0.42, -0.26],
      ],
      radius: 0.036,
      color: 0x7d8c43,
    })
    rod(leg, {
      ends: [
        [side * 0.21, 0.42, -0.26],
        [side * 0.31, 0.06, -0.4],
      ],
      radius: 0.022,
      color: 0x535744,
    })
    anchor(leg, [side * 0.1, 0.24, -0.02])
  }
  anchor(head, [0, 0.27, 0.238])
}

export function panda(root: THREE.Group) {
  const fur = 0xf1eddf
  const trim = 0x38333e
  egg(root, { at: [0, 0.38, 0], size: [0.33, 0.35, 0.26], color: fur })
  egg(root, { at: [0, 0.35, 0.24], size: [0.21, 0.18, 0.043], color: ivory })
  cuboid(root, {
    at: [0, 0.49, 0.265],
    size: [0.36, 0.049, 0.043],
    color: 0x76a8a2,
  })
  const head = joint(root, 'head')
  egg(head, { at: [0, 0.8, 0.02], size: [0.33, 0.29, 0.26], color: fur })
  egg(head, { at: [0, 0.74, 0.271], size: [0.042, 0.036, 0.027], color: trim })
  for (const side of sides) {
    egg(head, {
      at: [side * 0.25, 0.98, 0],
      size: [0.12, 0.14, 0.09],
      color: trim,
    })
    egg(head, {
      at: [side * 0.12, 0.8, 0.24],
      size: [0.074, 0.088, 0.03],
      color: trim,
    })
    egg(head, {
      at: [side * 0.12, 0.822, 0.267],
      size: [0.024, 0.019, 0.013],
      color: ivory,
    })
    const arm = joint(root, `arm-${sideName(side)}`, [side * 0.24, 0.54, 0.055])
    egg(arm, {
      at: [side * 0.08, -0.17, -0.005],
      size: [0.13, 0.18, 0.13],
      color: trim,
    })
    const leg = joint(root, `leg-${sideName(side)}`, [side * 0.17, 0.3, 0.08])
    egg(leg, { at: [0, -0.175, 0.05], size: [0.15, 0.13, 0.19], color: trim })
  }
  anchor(head, [0, 0.6, 0.02])
}
