import * as THREE from 'three'
import { cuboid, faceted, rod } from '../three/materialGeometry'
import { charcoal, teal, egg, joint, sides, sideName, anchor, eye } from './creatureModelParts'

export function gorilla(root: THREE.Group, color: number, contrast: number) {
  egg(root, { at: [0, 0.74, 0], size: [0.343, 0.39, 0.302], color: color })
  const head = joint(root, 'head')
  egg(head, {
    at: [0, 1.075, 0.09],
    size: [0.266, 0.282, 0.236],
    color: color,
  })
  egg(head, {
    at: [0, 0.995, 0.26],
    size: [0.17, 0.147, 0.104],
    color: contrast,
  })
  egg(head, {
    at: [0, 0.982, 0.35],
    size: [0.098, 0.049, 0.043],
    color: charcoal,
  })
  egg(root, {
    at: [0, 0.73, 0.253],
    size: [0.252, 0.249, 0.093],
    color: contrast,
  })
  for (const side of sides) {
    eye(head, { at: [side * 0.09, 1.109, 0.286], size: 0.062, iris: teal })
    const arm = joint(root, `arm-${sideName(side)}`)
    egg(arm, {
      at: [side * 0.294, 0.855, -0.024],
      size: [0.194, 0.234, 0.216],
      color: color,
    })
    rod(arm, {
      ends: [
        [side * 0.353, 0.81, 0],
        [side * 0.463, 0.16, 0.185],
      ],
      radius: 0.139,
      color,
    })
    egg(arm, {
      at: [side * 0.465, 0.137, 0.227],
      size: [0.144, 0.132, 0.15],
      color: contrast,
    })
    anchor(arm, [side * 0.32, 0.855, -0.024])
    const leg = joint(root, `leg-${sideName(side)}`, [side * 0.17, 0.44, -0.067])
    egg(leg, {
      at: [side * 0.022, -0.263, 0],
      size: [0.157, 0.186, 0.158],
      color: color,
    })
  }
  anchor(head, [0, 0.87, 0.09])
}

export function devils(root: THREE.Group) {
  for (const [index, x] of [-0.58, 0, 0.58].entries()) {
    const puppet = joint(root, 'pack-member', [x, 0, index === 1 ? 0.22 : -0.09])
    puppet.rotation.y = x * -0.52
    const shade = index === 1 ? 0x5d6b97 : 0x738da2
    egg(puppet, { at: [0, 0.73, 0], size: [0.215, 0.38, 0.155], color: shade })
    const head = joint(puppet, 'head')
    egg(head, {
      at: [0, 1.16, 0.019],
      size: [0.139, 0.16, 0.13],
      color: shade,
    })
    const visor = cuboid(head, {
      at: [0, 1.174, 0.14],
      size: [0.218, 0.055, 0.026],
      color: 0xacf3d9,
    })
    visor.name = 'visor'
    anchor(head, [0, 1.035, 0.019])
    for (const side of sides) {
      const arm = joint(puppet, `arm-${sideName(side)}`)
      rod(arm, {
        ends: [
          [side * 0.167, 0.9, 0],
          [side * 0.28, 0.58, 0.12],
        ],
        radius: 0.061,
        color: shade,
      })
      anchor(arm, [side * 0.167, 0.9, 0])
      const leg = joint(puppet, `leg-${sideName(side)}`)
      rod(leg, {
        ends: [
          [side * 0.1, 0.55, 0],
          [side * 0.145, 0.08, 0.07],
        ],
        radius: 0.073,
        color: shade,
      })
      anchor(leg, [side * 0.1, 0.55, 0])
    }
    faceted(puppet, { at: [0, 0.81, 0.135], size: 0.069, color: teal })
  }
  const ball = egg(root, {
    at: [0.27, 0.63, 0.42],
    size: [0.103, 0.103, 0.103],
    color: 0xc68a61,
    name: 'dodgeball',
  })
  ball.visible = false
}
