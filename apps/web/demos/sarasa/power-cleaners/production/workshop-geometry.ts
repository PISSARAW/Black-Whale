import * as T from 'three'
import { mesh, steel, tube } from '../models/geometry'

export type P = [number, number, number]

export const rust = 0x8e5846

export const iron = 0x4c5868

export const amber = 0xffae56

export const teal = 0x407d76

export const cement = 0x9b8982

export const navy = 0x233349

export function random(seed: number) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function instance(
  parent: T.Object3D,
  root: T.Object3D,
  { at = [0, 0, 0], scale = 1, angle = 0 }: { at?: P; scale?: number; angle?: number },
) {
  parent.add(root)
  root.position.set(...at)
  root.scale.setScalar(scale)
  root.rotation.y = angle
  return root
}

const unit = new T.BoxGeometry()

export function slab(
  parent: T.Object3D,
  name: string,
  { dimensions, at, color }: { dimensions: P; at: P; color: number },
) {
  const part = mesh(parent, name, { geometry: unit, color, at, metal: 0.21 })
  part.scale.set(...dimensions)
  return part
}

export function beam(
  parent: T.Object3D,
  name: string,
  {
    a,
    b,
    width,
    color = iron,
    depth = width,
  }: { a: P; b: P; width: number; color?: number; depth?: number },
) {
  const delta = new T.Vector3(...b).sub(new T.Vector3(...a))
  const piece = slab(parent, name, { dimensions: [width, delta.length(), depth], at: a, color })
  piece.position.addScaledVector(delta, 0.5)
  piece.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
  return piece
}

export function bolt(parent: T.Object3D, at: P, size = 0.04) {
  return tube(parent, 'rivet-hexagonal', {
    a: at,
    b: [at[0], at[1], at[2] + size * 0.42],
    ra: size,
    rb: size,
    color: steel,
    sides: 6,
  })
}
