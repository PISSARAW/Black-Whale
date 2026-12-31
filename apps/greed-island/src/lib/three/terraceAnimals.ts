import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

function horn(side: number) {
  const kit = atlasKit()
  const color = '#5c5144'
  kit.root.position.set(side * 0.076, 0.181, 0.004)
  const base = kit.tube({
    color: color,
    top: 0.025,
    bottom: 0.036,
    height: 0.13,
    at: [0, 0.055, -0.024],
    sides: 7,
  })
  base.rotation.x = -0.39
  const tip = kit.tube({
    color: color,
    top: 0.009,
    bottom: 0.026,
    height: 0.096,
    at: [side * 0.015, 0.143, -0.073],
    sides: 7,
  })
  tip.rotation.x = -0.6
  return kit.root
}

export function terraceGoat(index: number) {
  const kit = atlasKit()
  const coat = index ? '#8a745b' : '#cbb89c'
  kit.ovoid(coat, [0.185, 0.211, 0.344], { at: [0, 0.425, -0.035], angular: true })
  kit.ovoid('#c0a789', [0.13, 0.117, 0.247], { at: [0, 0.334, 0.014] })
  const head = atlasKit()
  head.root.position.set(0, 0.55, 0.185)
  head.ovoid(coat, [0.116, 0.191, 0.112], { at: [0, 0.006, -0.015] }).rotation.x = 0.22
  head.ovoid(coat, [0.111, 0.103, 0.144], { at: [0, 0.114, 0.076] })
  head.ovoid('#90795e', [0.082, 0.072, 0.087], { at: [0, 0.071, 0.173] })
  const legs: THREE.Object3D[] = []
  for (const side of [-1, 1]) {
    const ear = head.ovoid(coat, [0.088, 0.027, 0.04], { at: [side * 0.107, 0.142, 0.057] })
    ear.rotation.z = side * 0.2
    head.ovoid('#35302c', [0.024, 0.017, 0.021], { at: [side * 0.092, 0.137, 0.131] })
    head.root.add(horn(side))
    for (const z of [-0.237, 0.177]) {
      const leg = atlasKit()
      leg.root.position.set(side * 0.105, 0.342, z)
      leg.tube({
        color: coat,
        top: 0.036,
        bottom: 0.029,
        height: 0.292,
        at: [0, -0.151, 0],
        sides: 7,
      })
      leg.ovoid('#51443a', [0.043, 0.04, 0.051], { at: [0, -0.306, 0.008] })
      legs.push(leg.root)
      kit.root.add(leg.root)
    }
  }
  kit.ovoid(coat, [0.045, 0.065, 0.1], { at: [0, 0.5, -0.345] }).rotation.x = 0.45
  kit.root.add(head.root)
  kit.root.name = 'Chèvre des terrasses de Rubicuta'
  return { root: kit.root, head: head.root, legs }
}

function swallowWing(side: number) {
  const kit = atlasKit()
  kit.root.position.set(side * 0.054, 0, 0)
  const long = kit.ovoid('#3b4d69', [0.174, 0.022, 0.062], { at: [side * 0.115, 0, -0.035] })
  long.rotation.y = side * 0.3
  const tip = kit.ovoid('#2e3c56', [0.113, 0.015, 0.032], { at: [side * 0.235, 0.012, -0.096] })
  tip.rotation.y = side * 0.45
  return kit.root
}

export function terraceSwallow() {
  const kit = atlasKit()
  kit.ovoid('#405675', [0.063, 0.073, 0.15], { at: [0, 0, 0] })
  kit.ovoid('#e5d7b8', [0.048, 0.032, 0.092], { at: [0, -0.054, 0.013] })
  kit.ovoid('#915441', [0.054, 0.042, 0.058], { at: [0, -0.02, 0.102] })
  kit.ovoid('#3a3532', [0.02, 0.018, 0.043], { at: [0, -0.002, 0.156] })
  const wings = [-1, 1].map((side) => {
    const fork = kit.ovoid('#344560', [0.023, 0.012, 0.102], { at: [side * 0.034, -0.009, -0.172] })
    fork.rotation.y = -side * 0.27
    return swallowWing(side)
  })
  kit.root.add(...wings)
  kit.root.name = 'Hirondelle de Rubicuta'
  return { root: kit.root, wings }
}
