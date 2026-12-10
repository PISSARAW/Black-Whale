import * as THREE from 'three'
import { cardGold, part } from './cardMesh'
import { cuboid, faceted, iron, ivory, loop, oval, rod, walnut } from './materialGeometry'
import type { FieldProp } from '../cards/effects/state'

function camera(root: THREE.Group) {
  cuboid(root, { at: [0, 0.57, 0], size: [0.67, 0.43, 0.29], color: 0x444c58 })
  cuboid(root, { at: [-0.12, 0.81, 0], size: [0.25, 0.083, 0.19], color: iron })
  rod(root, {
    ends: [
      [0, 0.57, 0.07],
      [0, 0.57, 0.31],
    ],
    radius: 0.19,
    color: 0x282f3e,
  })
  loop(root, { at: [0, 0.57, 0.323], radius: 0.16, color: iron })
  oval(root, { at: [0, 0.57, 0.32], size: [0.145, 0.145, 0.033], color: 0x407974 })
}
function screen(root: THREE.Group, { id }: FieldProp) {
  const laptop = id === '12354'
  cuboid(root, { at: [0, 0.59, 0], size: [0.95, 0.68, laptop ? 0.075 : 0.26], color: 0x393e47 })
  cuboid(root, {
    at: [0, 0.61, laptop ? 0.045 : 0.137],
    size: [0.78, 0.48, 0.024],
    color: 0x578b83,
  })
  cuboid(root, { at: [0, 0.235, laptop ? 0.19 : -0.02], size: [0.95, 0.074, 0.51], color: iron })
}
function timer(root: THREE.Group, { id }: FieldProp) {
  const color = id === '020' ? cardGold : iron
  rod(root, {
    ends: [
      [0, 0.56, -0.08],
      [0, 0.56, 0.1],
    ],
    radius: 0.32,
    color: color,
  })
  oval(root, { at: [0, 0.56, 0.102], size: [0.285, 0.285, 0.02], color: ivory })
  rod(root, {
    ends: [
      [0, 0.56, 0.13],
      [0, 0.76, 0.13],
    ],
    radius: 0.015,
    color: 0x493944,
  })
  rod(root, {
    ends: [
      [0, 0.56, 0.13],
      [0.13, 0.55, 0.13],
    ],
    radius: 0.021,
    color: 0xa65745,
  })
  loop(root, { at: [0, 0.899, 0], radius: 0.09, color: color })
}
function remote(root: THREE.Group) {
  cuboid(root, { at: [0, 0.38, 0], size: [0.27, 0.68, 0.1], color: walnut })
  for (const x of [-0.066, 0.066]) {
    for (const y of [0.24, 0.34, 0.44, 0.57])
      oval(root, { at: [x, y, 0.06], size: [0.034, 0.034, 0.02], color: ivory })
  }
  faceted(root, { at: [0, 0.66, 0.062], size: 0.036, color: 0xad5153 })
}
function mask(root: THREE.Group) {
  oval(root, { at: [0, 0.43, 0.04], size: [0.28, 0.2, 0.068], color: ivory })
  for (const x of [-0.122, 0.122])
    oval(root, { at: [x, 0.455, 0.103], size: [0.072, 0.037, 0.01], color: 0x564f58 })
}
function surgery(root: THREE.Group) {
  cuboid(root, { at: [0, 0.17, 0], size: [0.82, 0.33, 0.55], color: iron })
  part(root, new THREE.TorusGeometry(0.39, 0.059, 10, 28), { color: 0x738a83, at: [0, 0.59, 0] })
  cuboid(root, { at: [0.33, 0.32, 0.32], size: [0.24, 0.035, 0.34], color: walnut })
  for (const y of [0.41, 0.5, 0.59])
    faceted(root, { at: [-0.43, y, 0.15], size: 0.038, color: 0xa7cfb6 })
}
function tickets(root: THREE.Group, { id }: FieldProp) {
  for (const side of [-1, 1]) {
    const stub = cuboid(root, {
      at: [side * 0.15, 0.4, side * 0.018],
      size: [0.27, 0.37, 0.019],
      color: id === '110' ? ivory : 0xccb679,
    })
    stub.rotation.z = side * -0.045
    for (const height of [0.34, 0.38, 0.48])
      cuboid(root, { at: [side * 0.15, height, 0.034], size: [0.19, 0.018, 0.012], color: walnut })
  }
}
function galgaida(root: THREE.Group) {
  part(root, new THREE.CylinderGeometry(0.49, 0.35, 0.08, 24), { color: ivory, at: [0, 0.09, 0] })
  oval(root, { at: [0, 0.16, 0], size: [0.29, 0.11, 0.22], color: 0x996149 })
  for (const x of [-0.24, -0.15, 0.18, 0.27])
    oval(root, { at: [x, 0.16, 0.14], size: [0.09, 0.045, 0.085], color: 0x748f52 })
}
function vehicle(root: THREE.Group, { name, id }: FieldProp) {
  if (id === '16445') {
    cuboid(root, { at: [0, 0.4, -0.08], size: [0.6, 0.21, 0.78], color: 0x687a69 })
    for (const x of [-0.23, 0.23])
      rod(root, {
        ends: [
          [x, 0.3, 0.28],
          [x, 0.41, 0.89],
        ],
        radius: 0.033,
        color: walnut,
      })
    loop(root, { at: [0, 0.245, -0.39], radius: 0.22, color: 0x302b33 }).rotation.y = Math.PI / 2
    return
  }
  if (name === 'Petit bateau') {
    oval(root, { at: [0, 0.27, 0], size: [0.43, 0.23, 0.9], color: 0x487b88 })
    cuboid(root, { at: [0, 0.44, 0], size: [0.71, 0.047, 0.93], color: walnut })
    return
  }
  const wheels = name === 'Motocyclette' ? [0] : [-0.37, 0.37]
  cuboid(root, {
    at: [0, 0.39, 0],
    size: [wheels.length === 1 ? 0.27 : 0.75, 0.37, 1.08],
    color: 0x437980,
  })
  for (const x of wheels)
    for (const z of [-0.41, 0.41]) {
      rod(root, {
        ends: [
          [x - 0.07, 0.22, z],
          [x + 0.07, 0.22, z],
        ],
        radius: 0.2,
        color: 0x292d34,
      })
    }
  cuboid(root, {
    at: [0, 0.63, -0.06],
    size: [wheels.length === 1 ? 0.34 : 0.62, 0.25, 0.51],
    color: iron,
  })
}

const objects: Record<string, (root: THREE.Group, prop: FieldProp) => void> = {
  '020': timer,
  '024': screen,
  '028': remote,
  '029': tickets,
  '031': tickets,
  '032': galgaida,
  '033': galgaida,
  '056': camera,
  '058': screen,
  '072': surgery,
  '092': tickets,
  '097': camera,
  '102': tickets,
  '110': tickets,
  '266': tickets,
  '607': tickets,
  '1217': galgaida,
  '12354': screen,
  '12458': timer,
  '16445': vehicle,
  '18790': mask,
}
export const hasObjectModel = (id?: string) => Boolean(id && objects[id])
export function materialObject(root: THREE.Group, prop: FieldProp) {
  const model = prop.form === 'vehicle' ? vehicle : objects[prop.id ?? '']
  model?.(root, prop)
}
