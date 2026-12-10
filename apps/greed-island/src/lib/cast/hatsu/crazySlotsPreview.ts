import * as T from 'three'
import {
  beam,
  block,
  orb,
  paint,
  ring,
  solid,
  word,
  type CueFrame,
  type EffectBuilder,
} from './effectParts'

type Slot = 2 | 3 | 4
const steel = 0xc3dde5
const shaft = 0x25445d

function clown(group: T.Group, slot: Slot) {
  const face = new T.Group()
  group.add(face)
  orb(face, 0.145, paint(0xf0f0ea))
  const nose = orb(face, 0.034, paint(0xc54551))
  nose.position.set(0, 0.021, 0.145)
  for (const side of [-1, 1]) {
    const horn = solid(face, new T.ConeGeometry(0.077, 0.16, 8), paint(0x567398))
    horn.position.set(0.097 * side, 0.13, 0)
    horn.rotation.z = -side * 0.65
    const eye = orb(face, 0.021, paint(0x242539))
    eye.position.set(0.05 * side, 0.066, 0.129)
  }
  block(face, [0.136, 0.089, 0.047], paint(0x26243d)).position.set(0, -0.037, 0.132)
  const numbers = Array.from({ length: 9 }, (_, i) => word(face, String(i + 1), 0xf0eeee))
  numbers.forEach((card) => {
    card.position.set(0, -0.039, 0.16)
    card.scale.setScalar(0.34)
  })
  return {
    root: face,
    roll(progress: number) {
      const current = progress >= 0.29 ? slot : 1 + (Math.floor(progress * 131) % 9)
      numbers.forEach((card, index) => (card.visible = index + 1 === current))
      face.rotation.set(0, Math.sin(progress * 12) * 0.18, Math.sin(progress * 16) * 0.12)
    },
  }
}

function scytheBlade() {
  const edge = new T.Shape()
  edge.moveTo(-0.027, -0.035)
  edge.quadraticCurveTo(0.25, 0.3, 0.66, 0.025)
  edge.quadraticCurveTo(0.4, 0.11, 0.26, -0.107)
  edge.quadraticCurveTo(0.17, -0.018, 0, -0.115)
  edge.closePath()
  return new T.ExtrudeGeometry(edge, { depth: 0.019, bevelEnabled: false, curveSegments: 16 })
}

function equipment(group: T.Group, slot: Slot) {
  const weapon = new T.Group()
  group.add(weapon)
  if (slot === 2) {
    solid(weapon, new T.CylinderGeometry(0.022, 0.027, 1.04, 10), paint(shaft)).position.y = 0.23
    const blade = solid(weapon, scytheBlade(), paint(steel))
    blade.position.set(0, 0.68, 0)
  }
  if (slot === 3) {
    solid(weapon, new T.CylinderGeometry(0.035, 0.021, 0.51, 10), paint(shaft)).position.y = 0.17
    const head = solid(weapon, new T.IcosahedronGeometry(0.108, 1), paint(steel))
    head.position.y = 0.415
    orb(weapon, 0.034, paint(0xa14154)).position.set(0, 0.428, 0.093)
  }
  if (slot === 4) {
    block(weapon, [0.09, 0.11, 0.32], paint(shaft)).position.z = 0.055
    block(weapon, [0.028, 0.034, 0.48], paint(steel)).position.z = 0.46
    block(weapon, [0.07, 0.093, 0.23], paint(0x424754)).position.z = -0.2
    block(weapon, [0.06, 0.137, 0.071], paint(shaft)).position.y = -0.067
  }
  return weapon
}

function swingSweep(group: T.Group, colour: number) {
  const material = paint(colour, 0)
  const sweep = ring(group, 0.55, material)
  sweep.rotation.x = -Math.PI / 2
  return ({ right }: CueFrame, use: number) => {
    sweep.position.set(0, right.y, 0)
    sweep.scale.setScalar(0.9 + use * 2.3)
    material.opacity = Math.sin(Math.PI * use) * 0.78
  }
}

function carbineTrace(group: T.Group, colour: number) {
  const material = paint(colour, 0)
  const trace = beam(group, 0.013, material)
  const start = new T.Vector3()
  const end = new T.Vector3()
  const muzzle = new T.Vector3(0, 0.06, 0.6)
  const direction = new T.Vector3(0, 0, 1)
  return ({ right, progress }: CueFrame, use: number) => {
    const shot = progress > 0.68 && progress < 0.77
    material.opacity = shot ? 0.86 * (1 - (progress - 0.68) / 0.09) : 0
    start.copy(right).add(muzzle)
    end.copy(start).addScaledVector(direction, 0.2 + use * 1.1)
    trace(start, end)
  }
}

export function crazySlot(slot: Slot): EffectBuilder {
  return ({ group, colour }) => {
    const dial = clown(group, slot)
    const weapon = equipment(group, slot)
    const effect =
      slot === 2 ? swingSweep(group, colour) : slot === 4 ? carbineTrace(group, colour) : undefined
    return (frame) => {
      const { right, head, progress } = frame
      dial.root.position.copy(head).add(new T.Vector3(0.43, -0.13, 0.17))
      dial.root.visible = progress >= 0.08 && progress < 0.43
      dial.roll(progress)
      weapon.visible = progress >= 0.43 && (slot === 3 || progress < 0.93)
      weapon.position.copy(right)
      const use = T.MathUtils.clamp((progress - 0.61) / 0.19, 0, 1)
      weapon.rotation.set(
        slot === 4 ? -0.11 + Math.sin(use * Math.PI) * 0.13 : 0.18,
        0,
        slot === 2 ? 0.36 - use * 2.6 : -0.47,
      )
      effect?.(frame, use)
    }
  }
}
