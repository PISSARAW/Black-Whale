import * as T from 'three'
import { castById } from '@black-whale/island-kit/cast/catalogue'
import { buildCastHuman } from '@black-whale/island-kit/cast/tourModel'
import { beam, block, orb, paint, solid, windowBetween, type EffectBuilder } from './effectParts'

function dragonHead(parent: T.Group, colour: number) {
  const head = new T.Group()
  parent.add(head)
  const aura = paint(colour, 0.77)
  const crown = orb(head, 0.2, aura)
  const muzzle = orb(head, 0.16, aura)
  const jaw = orb(head, 0.13, aura)
  crown.scale.set(0.82, 0.72, 1.28)
  muzzle.position.set(0, -0.035, 0.2)
  muzzle.scale.set(0.85, 0.52, 1.22)
  jaw.position.set(0, -0.12, 0.21)
  jaw.scale.set(0.87, 0.35, 1.16)
  const eyes = paint(0xfff5bd, 0.95)
  for (const side of [-1, 1]) {
    orb(head, 0.034, eyes).position.set(side * 0.121, 0.039, 0.138)
    const horn = beam(head, 0.032, aura)
    horn(new T.Vector3(side * 0.105, 0.085, -0.05), new T.Vector3(side * 0.19, 0.27, -0.2))
  }
  return head
}

function dragon(parent: T.Group, colour: number, posture: 'lance' | 'coil') {
  const creature = new T.Group()
  parent.add(creature)
  const head = dragonHead(creature, colour)
  const skin = paint(colour, 0.48)
  const coils = Array.from({ length: 24 }, () => orb(creature, 0.115, skin))
  const toward = new T.Vector3()
  return (origin: T.Vector3, tip: T.Vector3, bend: number) => {
    creature.visible = bend > 0
    coils.forEach((segment, index) => {
      const t = (index + 1) / coils.length
      segment.position.copy(origin).lerp(tip, t)
      if (posture === 'coil') {
        const angle = t * Math.PI * 4.3
        const radius = (0.12 + t * 0.84) * bend
        segment.position.x += Math.cos(angle) * radius
        segment.position.y += Math.sin(angle) * radius * 0.62
        segment.position.z += Math.sin(angle) * radius * 0.28
      } else {
        segment.position.y += Math.sin(t * Math.PI * 2) * Math.sin(t * Math.PI) * bend * 0.29
      }
      segment.scale.setScalar((0.42 + t * 0.72) * Math.min(1, bend * 4))
    })
    head.position.copy(coils[coils.length - 1].position)
    toward
      .copy(head.position)
      .sub(coils[coils.length - 2].position)
      .add(head.position)
    head.lookAt(creature.localToWorld(toward))
    head.scale.setScalar(Math.min(1, bend * 4))
  }
}

export const dragonLance: EffectBuilder = ({ group, colour, version }) => {
  const drawDragon = dragon(group, version === 2 ? 0xb48de3 : colour, 'lance')
  const character = castById.get('chrollo-lucilfer')
  const target = character && buildCastHuman({ character, mode: 'clash', version }).figure
  if (target) group.add(target.root)
  const wall = block(group, [0.09, 1.65, 0.62], paint(0x5b5550))
  wall.position.set(1.48, 0.825, 0.47)
  const tip = new T.Vector3()
  const reach = new T.Vector3()
  const contact = new T.Vector3()
  return ({ right, lift, action, progress }) => {
    const thrust = windowBetween(action, 0.18, 0.42)
    const pin = windowBetween(action, 0.42, 0.57)
    tip.copy(right).add(reach.set(0.11, 0.07, 0.35))
    if (target) {
      target.root.rotation.y = -0.75
      target.root.position.set(1.03 + pin * 0.23, 0, 0.47)
      target.animate(progress * 4.2, pin > 0 ? 'brace' : 'guard')
      const torso = target.root.getObjectByName('torso') ?? target.root
      tip.lerp(group.worldToLocal(torso.getWorldPosition(contact)), thrust)
    }
    drawDragon(right, tip, lift * (0.32 + thrust * 0.68))
  }
}

function dragonRain(parent: T.Group, colour: number) {
  const material = paint(colour, 0.85)
  const trail = paint(colour, 0.44)
  const taper = new T.CylinderGeometry(0.007, 0.032, 1, 5)
  const fragments = Array.from({ length: 24 }, () => ({
    tip: orb(parent, 0.047, material),
    streak: solid(parent, taper, trail),
  }))
  return (progress: number) => {
    fragments.forEach(({ tip, streak }, index) => {
      const fall = windowBetween(progress, 0.48 + index * 0.009, 0.72 + index * 0.01)
      const visible = fall > 0 && fall < 1
      tip.visible = visible
      streak.visible = visible
      tip.position.set(
        (((index * 7) % 23) - 11) * 0.125,
        3.03 * (1 - fall),
        -0.65 + (index % 5) * 0.27,
      )
      tip.scale.set(0.73, 1.85, 0.73)
      const length = 0.17 + 0.3 * Math.sin(fall * Math.PI)
      streak.position.copy(tip.position)
      streak.position.y += length * 0.5
      streak.scale.y = length
    })
  }
}

export const dragonDive: EffectBuilder = ({ group, colour }) => {
  const drawDragon = dragon(group, colour, 'coil')
  const rain = dragonRain(group, colour)
  const origin = new T.Vector3(0, 2.56, -0.52)
  const tip = new T.Vector3()
  return ({ progress }) => {
    const rise = windowBetween(progress, 0.06, 0.39)
    const fracture = 1 - windowBetween(progress, 0.43, 0.52)
    tip.set(0.28 * rise, 2.64 + rise * 0.14, 0.07)
    drawDragon(origin, tip, rise * fracture)
    rain(progress)
  }
}
