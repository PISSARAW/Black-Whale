import * as T from 'three'
import { beam, block, orb, paint, solid, windowBetween, type EffectBuilder } from './effectParts'

function arch() {
  const shape = new T.Shape()
  shape.moveTo(-0.2, 0)
  shape.lineTo(0.2, 0)
  shape.lineTo(0.2, 0.19)
  shape.absellipse(0, 0.19, 0.2, 0.17, 0, Math.PI, false, 0)
  shape.lineTo(-0.2, 0)
  return shape
}

function cover(hinge: T.Group) {
  const maroon = paint(0x711f40)
  const gold = paint(0xccb44c)
  solid(hinge, new T.ExtrudeGeometry(arch(), { depth: 0.024, bevelEnabled: false }), maroon)
  const fly = orb(hinge, 0.06, gold)
  fly.position.set(0, 0.17, 0.032)
  fly.scale.set(0.49, 1.33, 0.24)
  for (const side of [-1, 1]) {
    const wing = solid(hinge, new T.ConeGeometry(0.027, 0.18, 3), gold)
    wing.position.set(side * 0.066, 0.136, 0.033)
    wing.rotation.z = side * -0.62
    wing.scale.z = 0.24
  }
}

function display(parent: T.Group) {
  const panel = solid(parent, new T.ShapeGeometry(arch()), paint(0xdac653))
  panel.position.z = 0
  const radius = 0.158
  const screen = solid(parent, new T.CircleGeometry(radius, 36), paint(0x072d19))
  screen.position.set(0, 0.178, 0.006)
  const grid = paint(0x358e42)
  for (let index = -6; index <= 6; index++) {
    const d = index * 0.022
    const w = Math.sqrt(radius ** 2 - d ** 2)
    beam(
      parent,
      0.0014,
      grid,
    )(new T.Vector3(-w, 0.178 + d, 0.009), new T.Vector3(w, 0.178 + d, 0.009))
    beam(parent, 0.0014, grid)(new T.Vector3(d, 0.178 - w, 0.01), new T.Vector3(d, 0.178 + w, 0.01))
  }
  const sweep = solid(parent, new T.CircleGeometry(radius, 12, 0, 0.47), paint(0x28b646, 0.48))
  sweep.position.set(0, 0.178, 0.013)
  const dot = orb(parent, 0.009, paint(0xfc574a))
  dot.position.z = 0.018
  return { sweep, dot }
}

export const silentWorker: EffectBuilder = ({ group }) => {
  const prop = new T.Group()
  prop.name = 'silent-worker-radar'
  group.add(prop)
  const base = block(prop, [0.4, 0.18, 0.065], paint(0x71253c))
  base.position.set(0, -0.092, -0.039)
  const console = block(prop, [0.35, 0.145, 0.015], paint(0xbea13c))
  console.position.set(0, -0.092, -0.001)
  const dial = orb(prop, 0.061, paint(0x356aa3))
  dial.position.set(-0.063, -0.104, 0.017)
  dial.scale.set(1, 0.86, 0.2)
  const key = block(prop, [0.098, 0.08, 0.021], paint(0x962d45))
  key.position.set(0.074, -0.103, 0.017)
  const hinge = new T.Group()
  hinge.position.z = 0.017
  prop.add(hinge)
  cover(hinge)
  const { sweep, dot } = display(prop)
  return ({ left, right, head, progress }) => {
    prop.visible = progress >= 0.12
    prop.position.copy(left).lerp(right, 0.5).lerp(head, 0.1)
    prop.position.y -= 0.08
    prop.position.z += 0.16
    const opened = windowBetween(progress, 0.3, 0.49)
    hinge.rotation.x = opened * Math.PI
    hinge.visible = opened < 0.97
    sweep.rotation.z = progress * -8.7
    dot.position.x = -0.098 + opened * 0.054
    dot.position.y = 0.21 + opened * 0.052
    dot.visible = opened > 0.78
  }
}
