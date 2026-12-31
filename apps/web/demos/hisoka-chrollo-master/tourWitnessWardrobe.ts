import * as T from 'three'
import type { AnimatedHuman } from '$film/tour/humanAnimation'
import type { HumanProfile } from '$film/tour/humanProfiles'
import { shell } from './tourCameoClothes'
import { dressCameoHead } from './tourCameoHeads'
import { flat } from '../../src/lib/scenery/arena/set'
import type { Point } from '../../src/lib/scenery/arena/types'

const killuaHeight = 0.88

export const guestLooks: Record<string, Partial<HumanProfile>> = {
  killua: {
    frame: 'child',
    build: 'slim',
    face: 'round',
    height: killuaHeight,
    shoulders: 0.94,
    skin: 0xf0d4c3,
    hair: 0xe6e1e3,
    hairStyle: 'spiked',
    jacket: 0xe1ded8,
    shirt: 0x455483,
    trousers: 0x404c70,
    accent: 0x8377a1,
    clothing: 'civilian',
    expression: 'neutral',
  },
  alluka: {
    frame: 'child',
    build: 'slim',
    face: 'round',
    height: 0.8,
    shoulders: 0.88,
    skin: 0xeed0bf,
    hair: 0x26202e,
    hairStyle: 'hime',
    jacket: 0xe5d6bf,
    shirt: 0xe2abbb,
    trousers: 0x456b65,
    accent: 0xb95d76,
    clothing: 'civilian',
    expression: 'neutral',
  },
  goreinu: {
    build: 'broad',
    height: 1.04,
    shoulders: 1.15,
    face: 'square',
    skin: 0xe2b494,
    hair: 0x433428,
    hairStyle: 'spiked',
    jacket: 0x492334,
    shirt: 0x492334,
    trousers: 0x34333e,
    accent: 0xbeb9be,
    clothing: 'civilian',
    expression: 'neutral',
  },
  abengane: {
    build: 'average',
    height: 1.02,
    face: 'narrow',
    skin: 0x976441,
    hair: 0x27232a,
    hairStyle: 'military',
    jacket: 0x213968,
    shirt: 0x213968,
    trousers: 0x273b62,
    accent: 0xa1b5d3,
    clothing: 'civilian',
    expression: 'neutral',
  },
  'biscuit-krueger': { height: killuaHeight },
}

function piece(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  { at, colour }: { at: Point; colour: number },
) {
  const mesh = new T.Mesh(geometry, flat(colour))
  mesh.position.set(...at)
  parent.add(mesh)
  return mesh
}

function collar(rig: AnimatedHuman, colours: { base: number; stripe: number; double?: boolean }) {
  const { base, stripe, double } = colours
  for (const [y, radius, height, colour] of [
    [0.294, 0.094, 0.107, base],
    [0.335, 0.095, 0.019, stripe],
    [0.274, 0.116, 0.018, stripe],
  ])
    piece(rig.torso, new T.CylinderGeometry(radius, radius * 1.1, height, 24), {
      at: [0, y, 0],
      colour,
    })
  const path = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.325, 0.104),
    new T.Vector3(0, 0.255, 0.128),
    new T.Vector3(0, 0.17, 0.164),
    new T.Vector3(0, 0.02, 0.162),
    new T.Vector3(0, -0.17, 0.142),
    new T.Vector3(0, -0.34, 0.137),
  ])
  piece(rig.torso, new T.TubeGeometry(path, 24, double ? 0.012 : 0.018, 8), {
    at: [0, 0, 0],
    colour: stripe,
  })
  if (double)
    for (const side of [-1, 1]) {
      const trim = new T.CatmullRomCurve3(
        [
          [-0.182, 0.215, 0.099],
          [-0.123, 0.207, 0.14],
          [-0.06, 0.171, 0.171],
          [0, 0.163, 0.175],
        ].map(([x, y, z]) => new T.Vector3(x * -side, y, z)),
      )
      piece(rig.torso, new T.TubeGeometry(trim, 12, 0.014, 7), { at: [0, 0, 0], colour: stripe })
    }
}

function dressBody(
  rig: AnimatedHuman,
  coat: {
    colour: number
    upper: number
    lower: number
    skin: number
    trousers?: number
    width?: number
    shoulder?: number
  },
) {
  const width = coat.width ?? 1
  const keep = new Set([rig.head, rig.torso, rig.pelvis, ...rig.arms, ...rig.legs])
  rig.figure.remove(...rig.figure.children.filter((child) => !keep.has(child)))
  rig.pelvis.visible = false
  rig.torso.clear()
  rig.torso.scale.setScalar(1)
  const fitted: readonly (readonly [number, number, number])[] = [
    [-0.383, 0.158, 0.126],
    [-0.291, 0.159, 0.128],
    [-0.12, 0.166, 0.133],
    [0.094, 0.181, 0.151],
    [0.209, 0.202, 0.149],
    [0.254, 0.168, 0.132],
    [0.302, 0.083, 0.073],
  ]
  shell(rig.torso, {
    rings: fitted.map(([y, x, z]) => [y, x * width, z]),
    colour: coat.colour,
    hem: 0.006,
  })
  const neckEnd = Math.max(0.34, rig.head.position.y - rig.torso.position.y - 0.094)
  shell(rig.torso, {
    rings: [
      [0.264, 0.067, 0.059],
      [0.322, 0.055, 0.052],
      [neckEnd, 0.058, 0.061],
    ],
    colour: coat.skin,
  })
  if (coat.trousers !== undefined) {
    const waist = rig.pelvis.position.y
    shell(rig.figure, {
      rings: [
        [waist - 0.075, 0.157 * width, 0.111],
        [waist + 0.025, 0.15 * width, 0.113],
      ],
      colour: coat.trousers,
    })
  }
  for (const arm of rig.arms) {
    const elbow = arm.children[1],
      hand = elbow.getObjectByName('hand-left') ?? elbow.getObjectByName('hand-right')!
    arm.clear()
    elbow.clear()
    elbow.add(hand)
    arm.add(elbow)
    // The catalogued shoulder spacing belongs to the original torso mesh.
    // Seat each joint inside the replacement jacket so the sleeve stays attached in flexion.
    arm.position.x = Math.sign(arm.position.x) * 0.181 * width
    shell(arm, {
      rings: [
        [-0.325, 0.049, 0.051],
        [-0.181, 0.065, 0.06],
        [-0.07, 0.073, 0.065],
        [0.019, 0.051, 0.048],
      ],
      colour: coat.upper,
    })
    shell(elbow, {
      rings: [
        [-0.27, 0.038, 0.04],
        [-0.201, 0.045, 0.045],
        [-0.088, 0.051, 0.051],
        [0.013, 0.051, 0.052],
      ],
      colour: coat.lower,
    })
    const shoulder = piece(arm, new T.SphereGeometry(0.075, 20, 12), {
      at: [0, -0.017, 0],
      colour: coat.shoulder ?? coat.upper,
    })
    shoulder.scale.set(width, 0.91, 1.02)
    const seam = piece(elbow, new T.SphereGeometry(0.049, 16, 10), {
      at: [0, -0.011, 0],
      colour: coat.lower,
    })
    seam.scale.z = 0.98
  }
}

function dressTrousers(rig: AnimatedHuman, colour: number) {
  for (const [i, leg] of rig.legs.entries()) {
    const knee = rig.knees[i],
      shoe = knee.children.find((child) => child.name.startsWith('foot-'))!
    leg.clear()
    knee.clear()
    leg.add(knee)
    knee.add(shoe)
    shell(leg, {
      rings: [
        [-0.455, 0.066, 0.07],
        [-0.37, 0.08, 0.084],
        [-0.19, 0.09, 0.096],
        [-0.051, 0.095, 0.102],
        [0.043, 0.095, 0.1],
      ],
      colour,
    })
    shell(knee, {
      rings: [
        [-0.465, 0.052, 0.059],
        [-0.394, 0.056, 0.064],
        [-0.23, 0.063, 0.068],
        [-0.1, 0.069, 0.075],
        [0.026, 0.069, 0.071],
      ],
      colour,
    })
    const pad = piece(knee, new T.SphereGeometry(0.074, 18, 12), { at: [0, -0.008, 0.002], colour })
    pad.scale.set(0.94, 1.12, 0.99)
  }
}

function dressLegs(
  rig: AnimatedHuman,
  style: { shorts: number; skin: number; boot: number; longBoot: boolean },
) {
  const leather = flat(style.boot)
  for (const [i, leg] of rig.legs.entries()) {
    const knee = rig.knees[i],
      foot = knee.children.find((child) => child.name.startsWith('foot-'))!
    leg.clear()
    knee.clear()
    leg.add(knee)
    knee.add(foot)
    foot.traverse((node) => {
      if (node instanceof T.Mesh) node.material = leather
    })
    shell(leg, {
      rings: [
        [-0.37, 0.077, 0.081],
        [-0.26, 0.084, 0.085],
        [-0.11, 0.092, 0.096],
        [0.032, 0.094, 0.096],
      ],
      colour: style.shorts,
    })
    shell(leg, {
      rings: [
        [-0.463, 0.058, 0.06],
        [-0.363, 0.062, 0.066],
      ],
      colour: style.skin,
    })
    shell(knee, {
      rings: [
        [-0.414, 0.051, 0.051],
        [-0.16, 0.061, 0.059],
        [0.016, 0.059, 0.059],
      ],
      colour: style.skin,
    })
    const cap = piece(knee, new T.SphereGeometry(0.062, 18, 12), {
      at: [0, -0.017, 0.006],
      colour: style.skin,
    })
    cap.name = 'witness-knee-cap'
    cap.scale.set(0.93, 1.05, 0.94)
    const top = style.longBoot ? -0.193 : -0.327
    shell(knee, {
      rings: [
        [-0.492, 0.055, 0.061],
        [-0.421, 0.061, 0.064],
        [top, 0.069, 0.066],
      ],
      colour: style.boot,
    })
  }
}

function dressAlluka(rig: AnimatedHuman) {
  dressCameoHead(rig.head, 'alluka')
  dressBody(rig, { colour: 0xe9d8bd, upper: 0xe2a9b5, lower: 0xe9c8b3, skin: 0xeed0bf })
  const band = new T.CatmullRomCurve3([
    new T.Vector3(-0.124, 0.13, 0.115),
    new T.Vector3(-0.076, 0.152, 0.155),
    new T.Vector3(0, 0.162, 0.179),
    new T.Vector3(0.076, 0.152, 0.155),
    new T.Vector3(0.124, 0.13, 0.115),
  ])
  piece(rig.head, new T.TubeGeometry(band, 24, 0.013, 8), { at: [0, 0, 0], colour: 0xe5bd8a })
  for (const [x, y, z] of [
    [-0.091, 0.152, 0.146],
    [-0.031, 0.163, 0.18],
    [0.031, 0.163, 0.18],
    [0.091, 0.152, 0.146],
  ]) {
    const charm = piece(rig.head, new T.SphereGeometry(0.027, 18, 12), {
      at: [x, y, z],
      colour: 0xc9718d,
    })
    charm.scale.z = 0.53
    for (const dx of [-0.007, 0.007])
      piece(rig.head, new T.SphereGeometry(0.0031, 8, 6), {
        at: [x + dx, y + 0.004, z + 0.013],
        colour: 0x83546a,
      })
  }
  for (const side of [-1, 1]) {
    const tassel = piece(rig.head, new T.BoxGeometry(0.032, 0.197, 0.021), {
      at: [side * 0.14, -0.132, 0.073],
      colour: 0xb35572,
    })
    tassel.rotation.z = side * -0.14
    piece(rig.head, new T.SphereGeometry(0.017, 12, 8), {
      at: [side * 0.154, -0.089, 0.112],
      colour: 0xc77c92,
    })
  }
  const torso = rig.torso
  piece(torso, new T.CylinderGeometry(0.082, 0.107, 0.079, 24), {
    at: [0, 0.316, 0.012],
    colour: 0xb86c83,
  })
  const wrap = new T.CatmullRomCurve3([
    new T.Vector3(-0.079, 0.282, 0.112),
    new T.Vector3(-0.023, 0.224, 0.151),
    new T.Vector3(0.019, 0.151, 0.16),
    new T.Vector3(0.058, 0.052, 0.154),
    new T.Vector3(0.072, -0.135, 0.135),
  ])
  piece(torso, new T.TubeGeometry(wrap, 16, 0.014, 7), { at: [0, 0, 0], colour: 0xb9657d })
  const sash = piece(torso, new T.CylinderGeometry(0.169, 0.171, 0.1, 28), {
    at: [0, -0.227, 0.012],
    colour: 0xb45d77,
  })
  sash.scale.z = 0.83
  const skirt = piece(rig.figure, new T.CylinderGeometry(0.171, 0.284, 0.4, 18, 1, true), {
    at: [0, 0.61, 0],
    colour: 0x49746e,
  })
  skirt.name = 'alluka-skirt'
  skirt.scale.z = 0.83
  const hem = piece(rig.figure, new T.CylinderGeometry(0.278, 0.288, 0.036, 18, 1, true), {
    at: [0, 0.419, 0],
    colour: 0xc4869a,
  })
  hem.name = 'alluka-hem'
  hem.scale.z = 0.83
  for (const [i, arm] of rig.arms.entries()) {
    const sleeve = piece(arm, new T.CylinderGeometry(0.066, 0.099, 0.272, 18), {
      at: [0, -0.152, 0],
      colour: 0xe4c6bc,
    })
    sleeve.scale.z = 0.89
    sleeve.rotation.z = i ? -0.06 : 0.06
  }
  dressLegs(rig, { shorts: 0x426862, skin: 0xe8c5b0, boot: 0x563647, longBoot: true })
}

function dressKillua(rig: AnimatedHuman) {
  dressCameoHead(rig.head, 'killua')
  dressBody(rig, {
    colour: 0xe5e0dc,
    upper: 0x455687,
    lower: 0x455687,
    skin: 0xf0d4c3,
    trousers: 0x444c70,
    shoulder: 0xe5e0dc,
  })
  piece(rig.torso, new T.CylinderGeometry(0.067, 0.093, 0.093, 22), {
    at: [0, 0.307, 0],
    colour: 0x4c5a91,
  })
  for (const arm of rig.arms) {
    shell(arm, {
      rings: [
        [-0.205, 0.072, 0.064],
        [-0.168, 0.078, 0.073],
        [-0.078, 0.081, 0.072],
        [0.024, 0.055, 0.056],
      ],
      colour: 0xe5e0dc,
    })
  }
  dressLegs(rig, { shorts: 0x444c70, skin: 0xe9c5b1, boot: 0x645986, longBoot: false })
}

function dressBiscuit(rig: AnimatedHuman) {
  dressBody(rig, { colour: 0xb76b83, upper: 0xc5859a, lower: 0xf0c7ac, skin: 0xf0c7ac })
  const dress = piece(rig.figure, new T.CylinderGeometry(0.155, 0.286, 0.45, 20, 1, true), {
    at: [0, 0.59, 0],
    colour: 0xb66b85,
  })
  dress.scale.z = 0.83
  const trim = piece(rig.figure, new T.CylinderGeometry(0.275, 0.289, 0.065, 20, 1, true), {
    at: [0, 0.386, 0],
    colour: 0xe6c9c6,
  })
  trim.scale.z = 0.83
  for (const [i, arm] of rig.arms.entries()) {
    const puff = piece(arm, new T.SphereGeometry(0.099, 18, 12), {
      at: [0, -0.043, 0],
      colour: 0xcf899b,
    })
    puff.scale.set(0.86, 1.08, 0.9)
    const bow = piece(rig.torso, new T.SphereGeometry(0.046, 14, 9), {
      at: [(i ? -1 : 1) * 0.041, 0.238, 0.162],
      colour: 0xe5cfcc,
    })
    bow.scale.set(1.13, 0.53, 0.3)
  }
  dressLegs(rig, { shorts: 0xad6a80, skin: 0xf0c7ac, boot: 0x733e59, longBoot: false })
}

export function dressWitness(rig: AnimatedHuman, id: string) {
  if (id === 'killua') dressKillua(rig)
  if (id === 'alluka') dressAlluka(rig)
  if (id === 'biscuit-krueger') dressBiscuit(rig)
  if (id === 'goreinu') {
    dressCameoHead(rig.head, 'goreinu')
    dressBody(rig, {
      colour: 0x492334,
      upper: 0x492334,
      lower: 0x492334,
      skin: 0xe2b494,
      trousers: 0x34333e,
      width: 1.16,
    })
    dressTrousers(rig, 0x34333e)
    collar(rig, { base: 0x492334, stripe: 0xc6c0c3 })
  }
  if (id === 'abengane') {
    dressCameoHead(rig.head, 'abengane')
    dressBody(rig, {
      colour: 0x213968,
      upper: 0x213968,
      lower: 0x213968,
      skin: 0x986543,
      trousers: 0x273b62,
    })
    dressTrousers(rig, 0x273b62)
    collar(rig, { base: 0x213968, stripe: 0xa1b5d3, double: true })
  }
}
