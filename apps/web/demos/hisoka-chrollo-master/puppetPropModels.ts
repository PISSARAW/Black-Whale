import * as T from 'three'
import { block, flat } from '../../src/lib/scenery/arena/set'

const object = (geometry: T.BufferGeometry, colour: number) => new T.Mesh(geometry, flat(colour))

export function makePuppetHead() {
  const root = new T.Group()
  root.add(object(new T.SphereGeometry(0.122, 16, 12), 0xc6a58b))
  const hair = object(
    new T.SphereGeometry(0.125, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
    0x4b443f,
  )
  hair.position.y = 0.025
  root.add(hair)
  root.add(block([0.118, 0.023, 0.016], [0, 0.015, 0.111], 0x575052))
  return root
}

export function makeCombatStamp() {
  const ink = 0xb878a2
  const root = new T.Group()
  root.add(new T.Mesh(new T.TorusGeometry(0.055, 0.008, 7, 26), flat(ink)))
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    const ray = block(
      [0.011, 0.035, 0.009],
      [0.078 * Math.sin(angle), 0.078 * Math.cos(angle), 0],
      ink,
    )
    ray.rotation.z = -angle
    root.add(ray)
  }
  return root
}
