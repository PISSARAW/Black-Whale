import * as T from 'three'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import type { HumanMotion } from '@black-whale/scene-kit/tour/humanAnimation'
import { castById } from '@black-whale/island-kit/cast/catalogue'
import { buildCastHuman } from '@black-whale/island-kit/cast/tourModel'
import { orb, paint, ring, solid, windowBetween, type EffectBuilder } from './effectParts'

function actor(id: string, version: number, group: T.Group) {
  const character = castById.get(id)
  if (!character) throw new Error(`Personnage manquant pour la scène de Nen : ${id}`)
  const figure = buildCastHuman({ character, mode: 'clash', version }).figure
  group.add(figure.root)
  return figure
}

function localPoint(group: T.Group, node: T.Object3D, point: T.Vector3) {
  return group.worldToLocal(node.getWorldPosition(point))
}

function putOnShoulder(mark: T.Group, shoulder: T.Object3D) {
  shoulder.add(mark)
  mark.position.set(0, -0.035, 0.085)
}

export function countdownMark() {
  const root = new T.Group()
  root.name = 'countdown-bomb'
  const casing = orb(root, 0.098, paint(0x753046))
  casing.scale.set(1, 0.71, 0.27)
  for (const [radius, colour] of [
    [0.092, 0xc37973],
    [0.074, 0x401c29],
  ] as const) {
    const rim = ring(root, radius, paint(colour))
    rim.position.z = 0.019
    rim.scale.set(1, 0.75, 0.44)
  }
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 50
  const context = canvas.getContext('2d')
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const display = solid(
    root,
    new T.PlaneGeometry(0.137, 0.054),
    new T.MeshBasicMaterial({ map: texture }),
  )
  display.position.z = 0.03
  let shown = -1
  return {
    root,
    count(value: number) {
      if (!context || shown === value) return
      shown = value
      context.fillStyle = '#28161d'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.font = 'bold 42px monospace'
      context.fillStyle = '#ff874b'
      context.textAlign = 'center'
      context.fillText(String(value).padStart(4, '0'), 64, 40)
      texture.needsUpdate = true
    },
  }
}

function burst(group: T.Group, colour: number) {
  const glow = paint(0xffedac, 0)
  const smoke = paint(colour, 0)
  const core = orb(group, 0.11, glow)
  const sparks = Array.from({ length: 10 }, () => orb(group, 0.034, smoke))
  return (point: T.Vector3, phase: number) => {
    group.visible = phase > 0 && phase < 1
    core.position.copy(point)
    core.scale.setScalar(0.58 + phase * 1.15)
    glow.opacity = (1 - phase) ** 2
    smoke.opacity = Math.sin(Math.PI * phase) * 0.86
    sparks.forEach((spark, index) => {
      const angle = index * 2.4
      const travel = 0.05 + phase * 0.18
      spark.position
        .copy(point)
        .addScaledVector(
          new T.Vector3(Math.cos(angle), Math.sin(angle), Math.cos(angle * 2)),
          travel,
        )
      spark.scale.setScalar(0.62 + phase)
    })
  }
}

export const countdown: EffectBuilder = ({ group, version }) => {
  const { root, animate } = actor('jispa', version, group)
  const shoulder = root.getObjectByName('shoulder-left') ?? root
  const bomb = countdownMark()
  putOnShoulder(bomb.root, shoulder)
  const anchor = new T.Vector3()
  const start = new T.Vector3(0.83, 0, 0.35)
  const atContact = new T.Vector3()
  return ({ right, progress }) => {
    animate(progress, 'idle')
    root.rotation.y = -0.34
    root.position.copy(start)
    // Plant the mark with a shoulder touch, then leave it dormant through the explanation.
    const contact = 1 - windowBetween(progress, 0.32, 0.49)
    localPoint(group, bomb.root, anchor)
    atContact.copy(right).sub(anchor).add(start)
    atContact.y = 0
    root.position.lerp(atContact, windowBetween(progress, 0.1, 0.27) * contact)
    bomb.root.visible = progress >= 0.53
    bomb.count(6000 - Math.floor(windowBetween(progress, 0.53, 1) ** 1.25 * 3))
  }
}

export const littleFlower: EffectBuilder = ({ group, version, colour }) => {
  const { root, animate } = actor('gon-freecss', version, group)
  const shoulder = root.getObjectByName('shoulder-left') ?? root
  const shellMaterial = paint(0xffdba8, 0)
  const shell = orb(group, 0.111, shellMaterial)
  shell.scale.set(1, 0.88, 1.1)
  const flash = new T.Group()
  group.add(flash)
  const explode = burst(flash, colour)
  const origin = new T.Vector3()
  const contact = new T.Vector3()
  return ({ right, progress }) => {
    const detonation = windowBetween(progress, 0.49, 0.73)
    animate(progress, 'brace')
    root.rotation.y = -0.42 - detonation * 0.36
    root.position.set(0.62 + detonation * 0.22, 0, 0.38 + detonation * 0.15)
    localPoint(group, shoulder, origin)
    contact.copy(right).sub(origin)
    contact.y = 0
    root.position.addScaledVector(contact, windowBetween(progress, 0.22, 0.45) * (1 - detonation))
    const lead = group.parent?.getObjectByName('hand-right')
    if (lead && progress > 0.34) humanHandRig(lead)?.pose('fist')
    shell.position.copy(right)
    shellMaterial.opacity = windowBetween(progress, 0.3, 0.46) * (1 - detonation) * 0.42
    explode(right, detonation)
  }
}

type CastActor = ReturnType<typeof actor>

export function releaseArm(tall: boolean): HumanMotion {
  return ({ arms, joints }) => {
    arms[1].rotation.x = tall ? -0.73 : -1.02
    arms[1].rotation.z = -0.21
    if (joints?.elbows[1]) joints.elbows[1].rotation.x = -0.67
  }
}

function allyThumb(ally: CastActor, side: number, group: T.Group) {
  const hand = ally.joints.hands[1]
  const thumb = hand.getObjectByName('hand-right-thumb-distal') ?? hand
  const offset = new T.Vector3()
  const motion = releaseArm(ally.root.name.endsWith('genthru-boomer'))
  return (meeting: T.Vector3, progress: number) => {
    ally.root.visible = progress < 0.55
    ally.root.position.set(side * 0.68, 0, 0.53)
    ally.root.rotation.y = -side * 1.03
    ally.animate(progress, 'guard', { motion })
    humanHandRig(hand)?.pose('thumbs-up')
    localPoint(group, thumb, offset)
    offset.subVectors(meeting, offset)
    const reach = windowBetween(progress, 0.1, 0.42) * (1 - windowBetween(progress, 0.66, 0.94))
    ally.root.position.addScaledVector(offset, reach)
  }
}

function releaseTarget(id: string, x: number, stage: Parameters<EffectBuilder>[0]) {
  const { group, version, colour } = stage
  const { root, animate } = actor(id, version, group)
  const shoulder = root.getObjectByName('shoulder-right') ?? root
  const bomb = countdownMark()
  putOnShoulder(bomb.root, shoulder)
  const flash = new T.Group()
  group.add(flash)
  const explode = burst(flash, colour)
  const mark = new T.Vector3()
  return (progress: number) => {
    root.visible = progress >= 0.55
    const fired = windowBetween(progress, 0.53, 0.75)
    animate(progress, fired ? 'brace' : 'idle')
    root.position.set(x, 0, -0.4)
    root.rotation.y = x < 0 ? 0.46 : -0.46
    bomb.root.visible = fired === 0
    bomb.count(2431 + Math.round(x * 300) - Math.floor(progress * 7))
    explode(localPoint(group, bomb.root, mark), root.visible ? fired : 0)
  }
}

export const releaseBombs: EffectBuilder = (stage) => {
  const { group, version, character } = stage
  const allies = ['genthru-boomer', 'bara', 'sub']
    .filter((id) => id !== character)
    .map((id, index) => allyThumb(actor(id, version, group), index ? 1 : -1, group))
  const targets = [releaseTarget('nickes', -1.18, stage), releaseTarget('assam', 1.18, stage)]
  const meeting = new T.Vector3()
  return ({ progress, right }) => {
    const hand = group.parent?.getObjectByName('hand-right')
    const thumb = hand?.getObjectByName('hand-right-thumb-distal')
    if (hand) humanHandRig(hand)?.pose('thumbs-up')
    if (thumb) localPoint(group, thumb, meeting)
    else meeting.copy(right)
    allies.forEach((move) => move(meeting, progress))
    targets.forEach((detonate) => detonate(progress))
  }
}
