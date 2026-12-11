import * as THREE from 'three'
import { part } from '../three/cardMesh'
import { cuboid, iron, ivory, rod } from '../three/materialGeometry'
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

export function cook(root: THREE.Group) {
  const ochre = 0xbd8050
  egg(root, { at: [0, 0.69, 0], size: [0.37, 0.51, 0.24], color: 0xf0e4cd })
  const head = joint(root, 'head')
  egg(head, { at: [0, 1.38, 0.03], size: [0.32, 0.27, 0.27], color: ochre })
  for (const side of sides) {
    const ear = spike(head, {
      at: [side * 0.22, 1.62, 0],
      radius: 0.12,
      height: 0.27,
      color: ochre,
    })
    ear.rotation.z = side * -0.26
    eye(head, { at: [side * 0.106, 1.43, 0.247], size: 0.059 })
    egg(head, {
      at: [side * 0.078, 1.31, 0.282],
      size: [0.086, 0.06, 0.045],
      color: parchment,
    })
    const leg = joint(root, `leg-${sideName(side)}`, [side * 0.19, 0.43, 0])
    egg(leg, {
      at: [0, -0.29, 0.065],
      size: [0.145, 0.145, 0.2],
      color: ochre,
    })
    const arm = joint(root, `arm-${sideName(side)}`)
    rod(arm, {
      ends: [
        [side * 0.28, 1.02, 0],
        [side * 0.39, 0.58, 0.11],
      ],
      radius: 0.085,
      color: 0xf0e4cd,
    })
    anchor(arm, [side * 0.28, 1.02, 0])
    for (const n of [-1, 1]) {
      rod(head, {
        ends: [
          [side * 0.124, 1.32, 0.31],
          [side * 0.41, 1.32 + n * 0.054, 0.26],
        ],
        radius: 0.009,
        color: parchment,
      })
    }
  }
  egg(head, {
    at: [0, 1.36, 0.32],
    size: [0.06, 0.041, 0.03],
    color: 0x764447,
  })
  cuboid(root, {
    at: [0, 0.7, 0.221],
    size: [0.41, 0.64, 0.06],
    color: 0x708e82,
  })
  egg(head, {
    at: [0, 1.67, -0.04],
    size: [0.17, 0.1, 0.15],
    color: parchment,
  })
  for (const x of [-0.11, 0, 0.11])
    egg(head, {
      at: [x, 1.76, -0.04],
      size: [0.11, 0.115, 0.16],
      color: ivory,
    })
  anchor(head, [0, 1.2, 0.03])
}

export function cyclops(root: THREE.Group) {
  const slate = 0x6a7165
  const shoulder = 0x87927c
  egg(root, { at: [0, 1.02, 0], size: [0.49, 0.61, 0.31], color: slate })
  const head = joint(root, 'head')
  egg(head, { at: [0, 1.65, 0.06], size: [0.37, 0.3, 0.29], color: shoulder })
  eye(head, { at: [0, 1.65, 0.315], size: 0.175, iris: 0x9ba755 })
  egg(head, {
    at: [0, 1.47, 0.28],
    size: [0.13, 0.04, 0.075],
    color: charcoal,
  })
  anchor(head, [0, 1.41, 0.06])
  const arms = sides.map((side) => {
    const leg = joint(root, `leg-${sideName(side)}`)
    rod(leg, {
      ends: [
        [side * 0.22, 0.66, 0],
        [side * 0.29, 0.14, 0],
      ],
      radius: 0.145,
      color: slate,
    })
    egg(leg, {
      at: [side * 0.29, 0.11, 0.1],
      size: [0.19, 0.12, 0.23],
      color: shoulder,
    })
    anchor(leg, [side * 0.22, 0.66, 0])
    const arm = joint(root, `arm-${sideName(side)}`)
    egg(arm, {
      at: [side * 0.44, 1.26, 0],
      size: [0.23, 0.24, 0.24],
      color: shoulder,
    })
    rod(arm, {
      ends: [
        [side * 0.46, 1.25, 0],
        [side * 0.67, 0.81, 0.09],
      ],
      radius: 0.155,
      color: slate,
    })
    egg(arm, {
      at: [side * 0.67, 0.78, 0.11],
      size: [0.165, 0.16, 0.155],
      color: shoulder,
    })
    anchor(arm, [side * 0.46, 1.25, 0])
    return arm
  })
  const club = joint(arms[1], 'club', [0.21, -0.44, 0.16])
  rod(club, {
    ends: [
      [0, -0.19, -0.09],
      [0.21, 0.49, 0.11],
    ],
    radius: 0.063,
    color: 0x684d39,
  })
  egg(club, {
    at: [0.23, 0.52, 0.13],
    size: [0.115, 0.23, 0.13],
    color: 0x896a47,
  }).rotation.z = -0.29
}

export function lizard(root: THREE.Group) {
  const moss = 0x58785b
  egg(root, { at: [0, 0.31, -0.12], size: [0.39, 0.26, 0.62], color: moss })
  const head = joint(root, 'head')
  egg(head, { at: [0, 0.39, 0.43], size: [0.28, 0.21, 0.32], color: 0x77865a })
  const jaw = joint(head, 'jaw', [0, 0.31, 0.47])
  egg(jaw, {
    at: [0, -0.02, 0.16],
    size: [0.25, 0.095, 0.26],
    color: 0x969773,
  })
  const tail = joint(root, 'tail', [0, 0.27, -0.57])
  egg(tail, { at: [0, -0.04, -0.26], size: [0.19, 0.145, 0.46], color: moss })
  egg(tail, {
    at: [0.13, -0.12, -0.62],
    size: [0.13, 0.09, 0.3],
    color: 0x6d8b63,
  }).rotation.y = -0.62
  for (const side of sides) {
    eye(head, { at: [side * 0.18, 0.49, 0.625], size: 0.068 })
    for (const z of [-0.37, 0.22]) {
      const leg = joint(root, `leg-${z > 0 ? 'front' : 'back'}-${sideName(side)}`)
      rod(leg, {
        ends: [
          [side * 0.25, 0.31, z],
          [side * 0.52, 0.11, z + 0.08],
        ],
        radius: 0.09,
        color: moss,
      })
      egg(leg, {
        at: [side * 0.52, 0.1, z + 0.16],
        size: [0.16, 0.08, 0.12],
        color: 0x879266,
      })
      anchor(leg, [side * 0.25, 0.31, z])
    }
  }
  anchor(head, [0, 0.37, 0.28])
  for (let index = 0; index < 12; index++) {
    const z = -0.55 + (index % 6) * 0.144
    const x = (index < 6 ? -1 : 1) * (0.13 + 0.065 * Math.sin(index * 2.4))
    egg(root, {
      at: [x, 0.35 + 0.2 * Math.sqrt(1 - ((z + 0.13) / 0.65) ** 2), z],
      size: [0.08, 0.047, 0.091],
      color: index % 2 ? 0x3f5844 : 0x989252,
    })
  }
  egg(root, {
    at: [0.01, 0.575, -0.19],
    size: [0.069, 0.038, 0.067],
    color: 0xa26448,
    name: 'weak-spot',
  })
}

export function puffball(root: THREE.Group) {
  const body = joint(root, 'bounce', [0, 0.41, 0])
  egg(body, { at: [0, 0, 0], size: [0.37, 0.39, 0.34], color: 0x303a44 })
  for (let index = 0; index < 37; index++) {
    const y = 1 - (2 * index) / 36
    const circle = Math.sqrt(1 - y * y)
    const phi = index * 2.399963
    const direction = new THREE.Vector3(Math.cos(phi) * circle, y, Math.sin(phi) * circle)
    const tuft = egg(body, {
      at: direction.clone().multiplyScalar(0.344).toArray(),
      size: [0.075, 0.132, 0.069],
      color: index % 3 ? 0x43515a : 0x536568,
    })
    tuft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction)
  }
  eye(body, { at: [-0.12, 0.07, 0.303], size: 0.074 })
  eye(body, { at: [0.12, 0.07, 0.303], size: 0.074 })
}

export function horse(root: THREE.Group) {
  const coat = 0xb48461
  const mane = 0x5d413e
  egg(root, { at: [0, 0.72, -0.11], size: [0.26, 0.27, 0.5], color: coat })
  const head = joint(root, 'head')
  egg(head, {
    at: [0, 0.93, 0.27],
    size: [0.17, 0.39, 0.18],
    color: coat,
  }).rotation.x = 0.41
  egg(head, {
    at: [0, 1.18, 0.47],
    size: [0.174, 0.17, 0.26],
    color: coat,
  }).rotation.x = 0.29
  const jaw = joint(head, 'jaw', [0, 1.11, 0.52])
  egg(jaw, { at: [0, 0, 0.12], size: [0.179, 0.133, 0.138], color: 0x7d5750 })
  for (const side of sides) {
    eye(head, { at: [side * 0.127, 1.21, 0.571], size: 0.059 })
    spike(head, {
      at: [side * 0.103, 1.37, 0.34],
      radius: 0.063,
      height: 0.22,
      color: coat,
    }).rotation.z = side * -0.17
    for (const z of [-0.39, 0.27]) {
      const leg = joint(root, `leg-${z > 0 ? 'front' : 'back'}-${sideName(side)}`, [
        side * 0.168,
        0.66,
        z,
      ])
      rod(leg, {
        ends: [
          [0, 0, 0],
          [0.023, -0.56, 0.04],
        ],
        radius: 0.061,
        color: coat,
      })
      egg(leg, {
        at: [0.023, -0.58, 0.055],
        size: [0.075, 0.085, 0.096],
        color: mane,
      })
    }
  }
  egg(head, {
    at: [0, 0.99, 0.075],
    size: [0.109, 0.37, 0.126],
    color: mane,
  }).rotation.x = 0.45
  anchor(head, [0, 0.82, 0.25])
  const tail = joint(root, 'tail', [0, 0.75, -0.56])
  egg(tail, {
    at: [0, -0.2, -0.08],
    size: [0.086, 0.31, 0.094],
    color: mane,
  }).rotation.x = -0.48
  for (let index = 0; index < 6; index++) {
    const radius = 0.069 + 0.014 * index
    const bubble = egg(root, {
      at: [Math.sin(index * 2.7) * 0.48, 1.01 + 0.106 * index, 0.77 + index * 0.079],
      size: [radius, radius, radius],
      color: index % 2 ? 0xfbc9bb : 0xfff6d5,
      name: 'bubble',
    })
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
  const head = joint(suit, 'armor-head')
  egg(head, { at: [0, 1.08, 0.045], size: [0.167, 0.17, 0.135], color: iron })
  cuboid(head, {
    at: [0, 1.091, 0.17],
    size: [0.24, 0.045, 0.025],
    color: charcoal,
  })
  anchor(head, [0, 0.95, 0.045])
  const arms = sides.map((side) => {
    const leg = joint(suit, `leg-${sideName(side)}`)
    rod(leg, {
      ends: [
        [side * 0.127, 0.55, 0],
        [side * 0.19, 0.11, 0.05],
      ],
      radius: 0.08,
      color: steel,
    })
    anchor(leg, [side * 0.127, 0.55, 0])
    const arm = joint(suit, `arm-${sideName(side)}`)
    rod(arm, {
      ends: [
        [side * 0.16, 0.89, 0],
        [side * 0.38, 0.61, 0.11],
      ],
      radius: 0.064,
      color: iron,
    })
    return arm
  })
  const shield = part(arms[1], new THREE.CylinderGeometry(0.205, 0.16, 0.057, 6), {
    at: [0.36, 0.66, 0.21],
    color: 0x757f8b,
  })
  shield.rotation.x = Math.PI / 2
  rod(arms[0], {
    ends: [
      [-0.42, 0.45, 0.13],
      [-0.42, 1.19, 0.16],
    ],
    radius: 0.035,
    color: iron,
  })
  sides.forEach((side, index) => anchor(arms[index], [side * 0.16, 0.89, 0]))
}

export function rat(root: THREE.Group) {
  const small = joint(root, 'rat', [-0.31, 0, 0.19])
  const fur = 0x6f6472
  egg(small, { at: [0, 0.18, -0.12], size: [0.19, 0.18, 0.28], color: fur })
  const head = joint(small, 'head')
  egg(head, { at: [0, 0.24, 0.129], size: [0.16, 0.14, 0.19], color: fur })
  egg(head, {
    at: [0, 0.205, 0.304],
    size: [0.053, 0.049, 0.061],
    color: 0xbc787f,
  })
  for (const side of [-1, 1]) {
    egg(head, {
      at: [side * 0.108, 0.39, 0.11],
      size: [0.107, 0.113, 0.038],
      color: 0xb68b8d,
    })
    eye(head, {
      at: [side * 0.091, 0.275, 0.257],
      size: 0.043,
      iris: 0xc48157,
    })
  }
  anchor(head, [0, 0.2, 0.065])
  const points = [
    [0, 0.19, -0.34],
    [-0.12, 0.11, -0.54],
    [0.09, 0.082, -0.74],
    [0.29, 0.12, -0.77],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z))
  const tail = joint(small, 'tail')
  part(tail, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, 0.024, 7), {
    at: [0, 0, 0],
    color: 0xb68b8d,
  })
  anchor(tail, [0, 0.19, -0.34])
  armor(root)
  const auraThread = rod(root, {
    ends: [
      [-0.31, 0.28, 0.33],
      [0.61, 0.72, -0.13],
    ],
    radius: 0.012,
    color: 0x9fe5ca,
  })
  auraThread.name = 'aura-thread'
  auraThread.visible = false
  auraThread.material.transparent = true
  auraThread.material.opacity = 0.68
  auraThread.material.depthWrite = false
  if (auraThread.material instanceof THREE.MeshStandardMaterial) {
    auraThread.material.emissive.set(0x71a88c)
    auraThread.material.emissiveIntensity = 0.75
  }
}
