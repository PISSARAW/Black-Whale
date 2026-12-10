import * as THREE from 'three'
import { cardGold, part } from './cardMesh'
import { cuboid, faceted, iron, ivory, loop, oval, rod, walnut } from './materialGeometry'
import type { FieldProp } from '../cards/effects/state'

function armor(root: THREE.Group, broken: boolean) {
  for (const side of [-1, 1]) {
    const plate = oval(root, {
      at: [side * (broken ? 0.32 : 0.11), broken ? 0.2 : 0.48, 0],
      size: [0.19, 0.34, 0.22],
      color: iron,
    })
    plate.rotation.z = side * (broken ? 1.15 : -0.15)
    oval(root, {
      at: [side * 0.31, broken ? 0.14 : 0.7, 0],
      size: [0.14, 0.115, 0.18],
      color: 0x547580,
    })
  }
  if (!broken) faceted(root, { at: [0, 0.52, 0.23], size: 0.11 })
}

function bow(root: THREE.Group) {
  const ends = [
    [0.08, 0.12, 0],
    [0.08, 1.08, 0],
  ] as const
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(...ends[0]),
    new THREE.Vector3(-0.63, 0.6, 0),
    new THREE.Vector3(...ends[1]),
  )
  part(root, new THREE.TubeGeometry(curve, 22, 0.032, 8), { color: walnut, at: [0, 0, 0] })
  rod(root, { ends: [[...ends[0]], [...ends[1]]], radius: 0.009, color: ivory })
  arrow(root, 0.28)
}
function arrow(root: THREE.Group, x = 0) {
  rod(root, {
    ends: [
      [x, 0.13, 0],
      [x, 0.85, 0],
    ],
    radius: 0.018,
    color: walnut,
  })
  faceted(root, { at: [x, 0.85, 0], size: 0.084, color: iron }).scale.set(0.69, 1, 0.38)
  cuboid(root, { at: [x, 0.21, 0], size: [0.11, 0.19, 0.025], color: ivory })
}
function shield(root: THREE.Group) {
  faceted(root, { at: [0, 0.58, 0], size: 0.54, color: cardGold }).scale.set(0.78, 1, 0.23)
  faceted(root, { at: [0, 0.59, 0.066], size: 0.47, color: 0x305c72 }).scale.set(0.79, 1, 0.23)
  faceted(root, { at: [0, 0.59, 0.19], size: 0.12 })
}
function helmet(root: THREE.Group) {
  oval(root, { at: [0, 0.54, 0], size: [0.32, 0.3, 0.28], color: 0x577a84 })
  cuboid(root, { at: [0, 0.54, 0.22], size: [0.48, 0.105, 0.13], color: 0x1b2b32 })
  loop(root, { at: [0, 0.52, 0], radius: 0.31, color: iron }).rotation.x = Math.PI / 2
  faceted(root, { at: [0, 0.7, 0.24], size: 0.1 })
}
function cloak(root: THREE.Group) {
  const cloth = new THREE.PlaneGeometry(0.73, 1.05, 12, 6)
  const p = cloth.attributes.position
  for (let i = 0; i < p.count; i++)
    p.setZ(i, Math.cos(p.getX(i) * 24) * (0.03 + (0.5 - p.getY(i)) * 0.04))
  cloth.computeVertexNormals()
  const mesh = part(root, cloth, { color: 0x34304a, at: [0, 0.63, 0] })
  mesh.material.side = THREE.DoubleSide
  faceted(root, { at: [0, 1.09, 0.06], size: 0.095 })
}
function glove(root: THREE.Group) {
  cuboid(root, { at: [0, 0.39, 0], size: [0.3, 0.32, 0.22], color: 0x6a483d })
  oval(root, { at: [0, 0.6, 0], size: [0.16, 0.19, 0.13], color: iron })
  for (let i = 0; i < 4; i++) {
    oval(root, {
      at: [0.065 * (i - 1.5), 0.73, 0.046],
      size: [0.041, 0.115, 0.05],
      color: 0x68828d,
    })
  }
  faceted(root, { at: [0, 0.53, 0.15], size: 0.079 })
}
function hammer(root: THREE.Group) {
  rod(root, {
    ends: [
      [0, 0.03, 0],
      [0, 0.81, 0],
    ],
    radius: 0.063,
    color: walnut,
  })
  cuboid(root, { at: [0, 0.83, 0], size: [0.67, 0.29, 0.24], color: iron })
  for (const x of [-0.32, 0.32])
    cuboid(root, { at: [x, 0.83, 0], size: [0.09, 0.33, 0.31], color: cardGold })
}
function sword(root: THREE.Group, { id, broken, display }: FieldProp) {
  const ink = id === '094' ? 0x765741 : cardGold
  cuboid(root, { at: [0, 0.32, 0], size: [0.43, 0.07, 0.12], color: ink })
  rod(root, {
    ends: [
      [0, 0.1, 0],
      [0, 0.33, 0],
    ],
    radius: 0.05,
    color: walnut,
  })
  if (broken || display === 'working') {
    cuboid(root, { at: [0.3, 0.37, -0.08], size: [0.16, 0.68, 0.13], color: 0x693e35 }).rotation.z =
      -0.34
    faceted(root, { at: [0, 0.39, 0], size: 0.14, color: iron }).scale.set(0.52, 0.68, 0.22)
    faceted(root, { at: [-0.23, 0.075, 0.06], size: 0.23, color: iron }).scale.set(1, 0.29, 0.25)
    return
  }
  faceted(root, { at: [0, 0.67, 0], size: 0.45, color: iron }).scale.set(0.24, 1, 0.13)
}
function scissors(root: THREE.Group) {
  for (const side of [-1, 1]) {
    loop(root, { at: [side * 0.15, 0.25, 0], radius: 0.12, color: walnut })
    cuboid(root, {
      at: [side * 0.08, 0.53, 0.025 * side],
      size: [0.075, 0.52, 0.042],
      color: iron,
    }).rotation.z = side * 0.46
  }
  faceted(root, { at: [0, 0.43, 0.056], size: 0.048 })
}
function lenses(root: THREE.Group) {
  for (const x of [-0.18, 0.18]) {
    loop(root, { at: [x, 0.48, 0], radius: 0.145, color: walnut })
    oval(root, { at: [x, 0.48, 0], size: [0.13, 0.13, 0.025], color: 0x82c9c1 })
  }
  rod(root, {
    ends: [
      [-0.09, 0.51, 0],
      [0.09, 0.51, 0],
    ],
    radius: 0.025,
    color: cardGold,
  })
}
function staff(root: THREE.Group) {
  rod(root, {
    ends: [
      [0, 0, 0],
      [0, 0.99, 0],
    ],
    radius: 0.05,
    color: walnut,
  })
  loop(root, { at: [0, 0.99, 0], radius: 0.18, color: cardGold })
  faceted(root, { at: [0, 1, 0], size: 0.1, color: 0xa880cc })
}
function lamp(root: THREE.Group) {
  rod(root, {
    ends: [
      [-0.25, 0.16, 0],
      [0.19, 0.16, 0],
    ],
    radius: 0.105,
    color: 0x43515a,
  })
  const lens = loop(root, { at: [0.21, 0.16, 0], radius: 0.112, color: ivory })
  lens.rotation.y = Math.PI / 2
}
function scope(root: THREE.Group) {
  for (const [index, radius] of [0.072, 0.09, 0.13].entries()) {
    rod(root, {
      ends: [
        [-0.39 + index * 0.25, 0.32, 0],
        [-0.09 + index * 0.25, 0.32, 0],
      ],
      radius: radius,
      color: index % 2 ? walnut : cardGold,
    })
  }
}
function shovel(root: THREE.Group) {
  rod(root, {
    ends: [
      [0, 0.32, 0],
      [0, 0.99, 0],
    ],
    radius: 0.034,
    color: walnut,
  })
  oval(root, { at: [0, 0.19, 0], size: [0.17, 0.22, 0.055], color: iron })
  loop(root, { at: [0, 0.99, 0], radius: 0.08, color: walnut })
}
function fork(root: THREE.Group) {
  rod(root, {
    ends: [
      [0, 0.04, 0],
      [0, 0.57, 0],
    ],
    radius: 0.032,
    color: iron,
  })
  cuboid(root, { at: [0, 0.54, 0], size: [0.22, 0.09, 0.04], color: iron })
  for (const x of [-0.087, -0.029, 0.029, 0.087])
    cuboid(root, { at: [x, 0.66, 0], size: [0.027, 0.23, 0.035], color: iron })
}

const tools: Record<string, (root: THREE.Group, prop: FieldProp) => void> = {
  '014': scissors,
  '021': lenses,
  '082': staff,
  '083': sword,
  '085': (root, prop) => armor(root, Boolean(prop.broken)),
  '086': bow,
  '087': shield,
  '088': hammer,
  '089': glove,
  '090': helmet,
  '094': sword,
  '095': cloak,
  '12322': lamp,
  '13221': shovel,
  '13596': scope,
  '21132': (root) => arrow(root),
  '21983': fork,
}

export const hasEquipmentModel = (id?: string) => Boolean(id && tools[id])
export function equipmentModel(root: THREE.Group, prop: FieldProp) {
  tools[prop.id ?? '']?.(root, prop)
}

export function wearableModels(root: THREE.Object3D) {
  const anchors = {
    '085': [0, 0.91, 0.025],
    '086': [-0.39, 0.74, 0.19],
    '087': [0.39, 0.7, 0.28],
    '089': [0.37, 0.66, 0.12],
    '090': [0, 1.27, 0],
    '095': [0, 0.65, -0.21],
  } as const
  const meshes = Object.entries(anchors).map(([id, anchor]) => {
    const item = new THREE.Group()
    equipmentModel(item, { key: -1, id, form: 'gear', name: id, size: 1, point: { x: 0, y: 0 } })
    const [x, y, z] = anchor
    item.position.set(x, y, z)
    item.scale.setScalar(id === '089' ? 0.3 : id === '090' ? 0.63 : 0.76)
    root.add(item)
    return { id, item }
  })
  return (equipped: string[]) => {
    for (const { id, item } of meshes) item.visible = equipped.includes(id)
  }
}
