import * as T from 'three'
import type { HumanAnimationLayer } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { createVisitHatsuModel } from '@black-whale/clash/visitHatsuModel'
import { castById } from '@black-whale/island-kit/cast/catalogue'
import { buildCastHuman } from '@black-whale/island-kit/cast/tourModel'
import {
  block,
  orb,
  paint,
  ring,
  windowBetween,
  type CueFrame,
  type EffectBuilder,
} from './effectParts'

function guest(id: string, version: number, group: T.Group) {
  const character = castById.get(id)
  if (!character) throw new Error('Profil manquant pour cet aperçu de Yorknew')
  const figure = buildCastHuman({ character, version, mode: 'clash' }).figure
  group.add(figure.root)
  return figure
}

export function writingMotion({ lift, action }: CueFrame): HumanAnimationLayer {
  return {
    motion({ arms, joints }) {
      arms[0].rotation.set(-0.88 * lift, 0, 0.13)
      arms[1].rotation.set(-1.04 * lift, 0, -0.28 + Math.sin(action * 8 * Math.PI) * lift * 0.16)
      if (!joints) return
      joints.elbows[0].rotation.x = -1.06 * lift
      joints.elbows[1].rotation.x = -1.16 * lift
    },
  }
}

function memoryContact(progress: number) {
  return windowBetween(progress, 0.24, 0.42) * (1 - windowBetween(progress, 0.72, 0.86))
}

export function readingMotion({ progress }: CueFrame): HumanAnimationLayer {
  const touch = memoryContact(progress)
  return {
    motion({ arms, joints }) {
      const hand = arms[1].rotation
      hand.x = T.MathUtils.lerp(hand.x, -1.43, touch)
      hand.z = T.MathUtils.lerp(hand.z, -0.13, touch)
      const elbow = joints?.elbows[1].rotation
      if (elbow) elbow.x = T.MathUtils.lerp(elbow.x, -0.2, touch)
    },
  }
}

function prophecyPaper(group: T.Group) {
  const paper = new T.Group()
  paper.name = 'ghostwriter-prophecy-paper'
  group.add(paper)
  block(paper, [0.32, 0.012, 0.37], paint(0xf9eccd))
  const ink = paint(0x534450)
  for (const [index, width] of [0.14, 0.12, 0.17].entries()) {
    block(paper, [width, 0.002, 0.009], ink).position.set(
      -0.14 + width / 2,
      0.007,
      -0.145 + index * 0.024,
    )
  }
  const lines = [0.25, 0.21, 0.27, 0.22].map((width, index) => {
    const row = new T.Group()
    row.position.set(-0.14, 0.006, -0.047 + index * 0.048)
    paper.add(row)
    block(row, [width, 0.003, 0.009], ink).position.x = width / 2
    return row
  })
  return { paper, lines }
}

export const neonGhostwriter: EffectBuilder = ({ group }) => {
  const apparition = createVisitHatsuModel(T, { model: 'ghostwriter', figureOwned: true })
  apparition.fit({ height: 0.57 })
  group.add(apparition.root)
  const { paper, lines } = prophecyPaper(group)
  const pen = block(group, [0.017, 0.14, 0.017], paint(0x3e294c))
  pen.rotation.z = -0.48
  const point = new T.Vector3()
  return ({ right, left, progress, lift }) => {
    const writing = windowBetween(progress, 0.27, 0.79) * lines.length
    const row = Math.min(Math.floor(writing), lines.length - 1)
    const sweep = writing - row
    paper.visible = lift > 0.14
    paper.position.copy(left).lerp(right, 0.54)
    paper.position.setY(Math.min(left.y, right.y) - 0.11)
    paper.position.z += 0.16
    paper.rotation.x = 0.31
    point.set(-0.14 + sweep * 0.23, 0.012, -0.047 + row * 0.048)
    paper.localToWorld(point)
    group.worldToLocal(point)
    lines.forEach((line, index) => (line.scale.x = T.MathUtils.clamp(writing - index, 0.001, 1)))
    pen.visible = paper.visible
    pen.position.copy(point).lerp(right, 0.16)
    pen.position.y += 0.053
    apparition.root.visible = progress >= 0.22 && progress < 0.85
    apparition.root.position.copy(point).add(new T.Vector3(0.25, 0.38, 0.08))
    apparition.root.rotation.y = 0.37
  }
}

export const readMemories: EffectBuilder = ({ group, version, colour }) => {
  const subject = guest('squala', version, group)
  const memory = new T.Group()
  memory.name = 'pakunoda-mental-memory'
  group.add(memory)
  const frame = ring(memory, 0.19, paint(colour, 0.63))
  const lovedOne = guest('eliza', version, memory)
  lovedOne.root.scale.setScalar(0.18)
  lovedOne.root.position.set(0, -0.18, 0.015)
  const pulse = new T.Vector3()
  const position = new T.Vector3(0.81, 0, 0.41)
  return ({ right, progress }) => {
    const touch = memoryContact(progress)
    subject.root.rotation.y = -0.68
    subject.root.position.copy(position)
    subject.animate(progress, 'brace')
    const shoulder = subject.root.getObjectByName('shoulder-left')
    if (shoulder) {
      shoulder.getWorldPosition(pulse)
      group.worldToLocal(pulse)
      pulse.subVectors(right, pulse)
      pulse.y = 0
      subject.root.position.addScaledVector(pulse, touch)
    }
    memory.visible = progress > 0.45 && progress < 0.79
    memory.position.set(-0.53, 1.53, 0.23)
    frame.scale.setScalar(0.96 + Math.sin(progress * 21) * 0.055)
    lovedOne.animate(progress, 'idle')
  }
}

function memoryGun(group: T.Group) {
  const gun = new T.Group()
  gun.name = 'memory-bomb-revolver'
  group.add(gun)
  const steel = paint(0x3c4654)
  block(gun, [0.048, 0.052, 0.19], steel).position.z = 0.105
  block(gun, [0.064, 0.068, 0.079], steel).position.z = 0.009
  block(gun, [0.042, 0.095, 0.041], paint(0x433434)).rotation.x = -0.27
  return gun
}

function memoryRecipient(options: {
  id: string
  side: number
  stage: Parameters<EffectBuilder>[0]
}) {
  const {
    id,
    side,
    stage: { group, version, colour },
  } = options
  const recipient = guest(id, version, group)
  const echo = ring(group, 0.137, paint(colour, 0.72))
  const bullet = orb(group, 0.031, paint(colour, 0.84))
  const target = new T.Vector3()
  const travel = new T.Vector3()
  return (muzzle: T.Vector3, progress: number) => {
    const shot = windowBetween(progress, 0.47 + side * 0.04, 0.57 + side * 0.04)
    recipient.root.position.set(side * 0.65, 0, 0.66)
    recipient.root.rotation.y = -side * 0.45
    recipient.animate(progress, shot === 1 ? 'brace' : 'idle')
    const forehead = recipient.root.getObjectByName('face-eye-right') ?? recipient.root
    forehead.getWorldPosition(target)
    group.worldToLocal(target)
    travel.copy(muzzle).lerp(target, shot)
    bullet.position.copy(travel)
    bullet.visible = shot > 0 && shot < 1
    echo.visible = shot === 1 && progress < 0.79
    echo.position.copy(target)
    echo.rotation.y = -side * 0.29
    echo.scale.setScalar(1 + windowBetween(progress, 0.59, 0.79) * 0.45)
  }
}

export const memoryBomb: EffectBuilder = (stage) => {
  const { group } = stage
  const gun = memoryGun(group)
  const muzzle = new T.Vector3()
  const cast = [
    memoryRecipient({ id: 'kortopi', side: -1, stage }),
    memoryRecipient({ id: 'nobunaga-hazama', side: 1, stage }),
  ]
  return ({ right, lift, progress }) => {
    const hand = group.parent?.getObjectByName('hand-right')
    if (hand) humanHandRig(hand)?.pose('fist')
    gun.visible = lift > 0.23
    gun.position.copy(right)
    gun.position.z += 0.11
    gun.rotation.x = -0.23 - Math.sin(windowBetween(progress, 0.43, 0.59) * 2 * Math.PI) * 0.12
    gun.rotation.y = progress < 0.5 ? -0.31 : 0.31
    muzzle.set(0, 0.014, 0.204)
    group.worldToLocal(gun.localToWorld(muzzle))
    cast.forEach((render) => render(muzzle, progress))
  }
}
