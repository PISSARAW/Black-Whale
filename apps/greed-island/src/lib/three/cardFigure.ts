import * as THREE from 'three'
import { part } from './cardMesh'

const ivory = 0xf6e6c6
const ball = (r: number) => new THREE.SphereGeometry(r, 16, 10)
const cylinder = (top: number, bottom: number, height: number) =>
  new THREE.CylinderGeometry(top, bottom, height, 16)

export function figure(root: THREE.Group, color: number, angel = false) {
  part(root, new THREE.CapsuleGeometry(0.2, 0.47, 5, 10), { color: color, at: [0, 0.91, 0] })
  part(root, ball(0.17), { color: angel ? ivory : 0xc98e69, at: [0, 1.51, 0] })
  const gown = part(root, cylinder(0.19, angel ? 0.39 : 0.21, 0.78), {
    color: color,
    at: [0, 0.52, 0],
  })
  gown.scale.z = 0.73
  for (const side of [-1, 1]) {
    part(root, new THREE.CapsuleGeometry(0.063, 0.31, 4, 9), {
      color: color,
      at: [0.26 * side, 1.06, 0.03],
    }).rotation.z = side * 0.37
  }
  if (!angel) return
  for (const side of [-1, 1]) {
    const fan = new THREE.Group()
    fan.name = side === 1 ? 'wing-right' : 'wing-left'
    fan.position.set(side * 0.13, 1.24, -0.12)
    root.add(fan)
    for (let index = 0; index < 7; index++) {
      const feather = part(fan, ball(0.19), {
        color: index % 2 ? ivory : 0xffffff,
        at: [side * (0.32 + index * 0.115), 0.34 - index * 0.072, -index * 0.025],
      })
      feather.scale.set(0.72, 2.4 - index * 0.16, 0.31)
      feather.rotation.z = -side * (0.91 + index * 0.14)
    }
  }
}
