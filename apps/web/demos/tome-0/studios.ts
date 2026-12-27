import { lineUp } from './crowd'
import * as T from 'three'
import { actor } from './cast'
import { mount } from './mounts'
function floor(p: T.Object3D) {
  const base = new T.Mesh(
    new T.PlaneGeometry(60, 60),
    new T.MeshLambertMaterial({ color: 0x393e3d }),
  )
  base.rotation.x = -Math.PI / 2
  base.position.y = -0.008
  base.receiveShadow = true
  p.add(base)
}
export function stables(p: T.Object3D) {
  floor(p)
  mount(p, false, -1.53, 0, 1.08)
  mount(p, true, 1.53, 0, -0.93)
}
export function trio(p: T.Object3D) {
  floor(p)
  actor(p, 7, -1.17, 0, 0.19)
  actor(p, 6, 0, 0.06, 0.33)
  actor(p, 8, 1.17, 0, -0.19)
}
export function parents(p: T.Object3D) {
  floor(p)
  actor(p, 4, -0.54, 0, 0.17)
  actor(p, 5, 0.54, 0, -0.17)
}

export function friends(p: T.Object3D) {
  floor(p)
  actor(p, 0, -0.42, 0, 0.1)
  actor(p, 1, 0.42, 0, -0.12)
}

export function clan(p: T.Object3D) {
  floor(p)
  lineUp(p, 0)
}
export function witnesses(p: T.Object3D) {
  floor(p)
  lineUp(p, 1)
}
export function traders(p: T.Object3D) {
  floor(p)
  lineUp(p, 2)
}
