import * as THREE from 'three'
import { cardGold, part } from './cardMesh'
import { cuboid, faceted, iron, ivory, oval, rod } from './materialGeometry'
import type { FieldProp } from '../cards/effects/state'

export function wings(root: THREE.Object3D, y: number, palette: [number, number]) {
  for (const side of [-1, 1]) {
    const wing = new THREE.Group()
    wing.position.y = y
    wing.name = side === -1 ? 'flutter-left' : 'flutter-right'
    root.add(wing)
    for (const index of [0, 1]) {
      const petal = oval(wing, {
        at: [side * (0.25 - index * 0.045), 0.1 - index * 0.22, 0],
        size: [0.26 - index * 0.054, 0.17, 0.025],
        color: palette[index],
      })
      petal.rotation.z = side * (0.43 - index)
    }
  }
}

function fly(root: THREE.Group, { id }: FieldProp) {
  const butterfly = id === '054'
  const color = butterfly ? 0x34304a : 0x627828
  oval(root, { at: [0, 0.57, 0.03], size: [0.065, 0.23, 0.065], color: color })
  for (const side of [-1, 1]) {
    rod(root, {
      ends: [
        [0, 0.73, 0],
        [0.12 * side, 0.91, 0.02],
      ],
      radius: 0.012,
      color: color,
    })
  }
  wings(root, 0.57, butterfly ? [0xe8a841, 0x68a1bc] : [0xa7ba76, 0xc2b966])
}

function locust(root: THREE.Group, prop: FieldProp) {
  oval(root, { at: [0, 0.24, 0], size: [0.12, 0.13, 0.33], color: 0x70783b })
  oval(root, { at: [0, 0.3, 0.32], size: [0.105, 0.12, 0.115], color: 0x98a852 })
  for (const side of [-1, 1]) {
    rod(root, {
      ends: [
        [side * 0.06, 0.37, 0.39],
        [side * 0.15, 0.56, 0.56],
      ],
      radius: 0.015,
      color: 0x535744,
    })
    rod(root, {
      ends: [
        [side * 0.1, 0.24, -0.02],
        [side * 0.21, 0.42, -0.26],
      ],
      radius: 0.036,
      color: 0x7d8c43,
    })
    rod(root, {
      ends: [
        [side * 0.21, 0.42, -0.26],
        [side * 0.31, 0.06, -0.4],
      ],
      radius: 0.022,
      color: 0x535744,
    })
  }
  if (prop.display !== 'empty')
    oval(root, { at: [0, 0.16, -0.21], size: [0.075, 0.075, 0.075], color: ivory })
}

function serpent(root: THREE.Group) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const p = i / 23
    const a = p * Math.PI * 3.2
    return new THREE.Vector3(
      Math.cos(a) * 0.47 * (1 - 0.75 * p),
      0.09 + p ** 3 * 0.72,
      Math.sin(a) * 0.36,
    )
  })
  part(root, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, 0.075, 10), {
    color: 0x376844,
    at: [0, 0, 0],
  })
  const head = oval(root, {
    at: points.at(-1)!.toArray(),
    size: [0.16, 0.097, 0.19],
    color: 0x57935e,
  })
  head.name = 'snake-head'
  for (const x of [-0.082, 0.082]) faceted(head, { at: [x * 5, 0.48, 0.62], size: 0.14 })
}

function dragon(root: THREE.Group, prop: FieldProp) {
  const tint = prop.display?.includes('marais')
    ? 0x4c805d
    : prop.display?.includes('rochers')
      ? 0x947963
      : prop.id === '051'
        ? 0x756cb0
        : 0x89a354
  oval(root, { at: [0, 0.47, 0], size: [0.22, 0.3, 0.42], color: tint })
  oval(root, { at: [0, 0.74, 0.3], size: [0.18, 0.18, 0.22], color: tint })
  rod(root, {
    ends: [
      [0, 0.45, -0.22],
      [0.18, 0.2, -0.78],
    ],
    radius: 0.07,
    color: tint,
  })
  for (const side of [-1, 1]) {
    oval(root, { at: [side * 0.13, 0.15, 0.08], size: [0.12, 0.17, 0.14], color: tint })
    oval(root, { at: [side * 0.13, 0.8, 0.45], size: [0.042, 0.047, 0.032], color: ivory })
    if (prop.id === '051')
      rod(root, {
        ends: [
          [side * 0.11, 0.84, 0.25],
          [side * 0.18, 1.04, 0.12],
        ],
        radius: 0.037,
        color: cardGold,
      })
  }
  if (prop.id === '051') wings(root, 0.58, [0xa384bc, 0x7e67a0])
}

function roundedCompanion(root: THREE.Group, prop: FieldProp) {
  const panda = prop.id === '099'
  const fur = panda ? 0xf1eddf : 0xd49349
  const trim = panda ? 0x38333e : 0x794635
  oval(root, { at: [0, 0.38, 0], size: [0.33, 0.35, 0.26], color: fur })
  oval(root, { at: [0, 0.8, 0.02], size: [0.33, 0.29, 0.26], color: fur })
  for (const side of [-1, 1]) {
    oval(root, { at: [side * 0.25, 0.98, 0], size: [0.12, 0.14, 0.09], color: trim })
    oval(root, { at: [side * 0.12, 0.8, 0.24], size: [0.074, 0.088, 0.03], color: trim })
    oval(root, { at: [side * 0.32, 0.37, 0.05], size: [0.13, 0.18, 0.13], color: trim })
    oval(root, { at: [side * 0.17, 0.125, 0.13], size: [0.15, 0.13, 0.19], color: trim })
  }
  oval(root, { at: [0, 0.35, 0.24], size: [0.21, 0.18, 0.043], color: ivory })
  cuboid(root, { at: [0, 0.49, 0.265], size: [0.36, 0.049, 0.043], color: panda ? 0x76a8a2 : trim })
}

function tinySpirit(root: THREE.Group, { id }: FieldProp) {
  const color = id === '018' ? 0x9f4d57 : 0xe9c579
  oval(root, { at: [0, 0.77, 0], size: [0.13, 0.18, 0.1], color: color })
  oval(root, { at: [0, 1.01, 0.02], size: [0.12, 0.12, 0.1], color: ivory })
  faceted(root, { at: [0, 1.16, 0], size: 0.09, color: id === '018' ? iron : cardGold })
  wings(root, 0.8, id === '018' ? [0x734766, 0x92566d] : [0xdad7ee, 0x9da2d2])
}

const fauna: Record<string, (root: THREE.Group, prop: FieldProp) => void> = {
  '016': tinySpirit,
  '018': tinySpirit,
  '022': roundedCompanion,
  '050': dragon,
  '051': dragon,
  '052': locust,
  '054': fly,
  '096': serpent,
  '099': roundedCompanion,
}
export const hasCreatureModel = (id?: string) => Boolean(id && fauna[id])
export function materialCreature(root: THREE.Group, prop: FieldProp) {
  fauna[prop.id ?? '']?.(root, prop)
}
