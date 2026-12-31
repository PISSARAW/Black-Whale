import * as T from 'three'
import { settleOn, contactPatch } from './contact'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { SILENT_MAJORITY_PALETTE } from '@black-whale/scene-kit/tour/silentMajorityPalette'
import { box, flat, receiveLight } from '../stage'
import { cast, dream, ease, framed, hand, light, mix, motes, room } from './sets'
import type { Point } from '../../../src/lib/scenery/princes/shots'

export const chalkMatch = {
  left: -0.72,
  right: 0.222,
  z: 0.22,
  color: 0xcecac0,
  at: [0.22, 1.37, 1.57] as Point,
  aim: [-0.25, 0.04, 0.22] as Point,
}
const matchAt = new T.Vector3(...chalkMatch.at)
const matchAim = new T.Vector3(...chalkMatch.aim)

function lessonRoom(scene: T.Scene) {
  room(scene, { floor: 0x544d4e, wall: 0x43363c, z: -2.93 })
  scene.add(box([5.67, 1.43, 0.045], [0.29, 0.71, -2.83], 0x342e38))
  for (let i = 0; i < 9; i++) {
    const x = -2.63 + i * 0.72
    scene.add(box([0.011, 0.002, 6.1], [x, 0.002, -0.23], 0x38333e))
  }
  for (const z of [-2.4, -1.47, -0.55, 0.37, 1.29]) {
    scene.add(box([8, 0.003, 0.012], [0, 0.002, z], 0x38333e))
  }
}

function chalkTrace(scene: T.Scene) {
  const line = box([1, 0.006, 0.02], [0, 0.012, 0.22], chalkMatch.color)
  const stick = box([0.02, 0.088, 0.021], [0, 0, 0], 0xe9dfca)
  stick.rotation.set(0.28, 0, -0.39)
  scene.add(line, stick)
  const { left } = chalkMatch
  return {
    stick,
    pose(x: number, lift: number) {
      stick.position.set(x, 0.051 + lift, 0.22)
      line.scale.x = Math.max(0.001, x - left)
      line.position.x = (x + left) / 2
    },
  }
}

function maskedPuppet(scene: T.Scene) {
  const seen: HumanLook = {
    id: 'silent-majority:opening',
    kind: 'avatar',
    spaceId: 'tier-1-royal-residential-sector-room-1014',
    tierId: 'tier-1',
    at: [0, 0],
    y: 0,
    size: 0.35,
    colour: SILENT_MAJORITY_PALETTE.porcelain,
    stage: 0,
    hidden: false,
    human: { role: 'silent-majority', identity: 'silent-majority', pose: 'idle', aura: 'none' },
  }
  const puppet = buildHumanFigure({ THREE: T, seen, glow: flat })
  puppet.root.position.set(0.97, 0, 0.46)
  puppet.root.rotation.y = Math.PI + 0.19
  receiveLight(puppet.root)
  scene.add(puppet.root)
  return puppet
}

export function chalkLesson() {
  const { scene, key } = dream(0xb6b8ce, 0x15141e)
  key.intensity = 1.27
  lessonRoom(scene)
  const teacher = cast(scene, 'kurapika', { at: [-0.55, -0.39, -0.28], yaw: 0.14 })
  const loberry = cast(scene, 'loberry', { at: [0.38, 0, -1.71], yaw: -0.34 })
  const furykov = cast(scene, 'furykov', { at: [1.71, 0, -2.04], yaw: -0.51, guard: true })
  const puppet = maskedPuppet(scene)
  const gazeCamera = new T.Vector3(0.65, 1.5, -1.78)
  const gazeTarget = new T.Vector3(0.62, 0.9, 0.46)
  let time = 0
  const chalk = chalkTrace(scene)
  const feetOf = (model: typeof teacher) =>
    ['foot-left', 'foot-right'].map((name) => model.root.getObjectByName(name)!).filter(Boolean)
  const teacherFeet = feetOf(teacher)
  const shoeRest = teacherFeet.map((foot) => foot.getWorldQuaternion(new T.Quaternion()))
  const audience = [loberry, furykov].map((model) => ({
    model,
    feet: feetOf(model),
    shadow: contactPatch(scene, { width: 0.55, depth: 0.42 }),
  }))
  const contactMark = contactPatch(scene, { width: 0.86, depth: 0.75 })
  const glimmer = light(scene, [0.5, 1.69, -0.89], 0xedb2a1)
  const floorLight = light(scene, [-0.27, 0.85, 0.82], 0xacc4df)
  floorLight.intensity = 3.63
  const dust = motes(scene, 0x9a8b9b)
  return framed(
    scene,
    {
      marks: [
        [-0.91, 0.43, 1.67],
        [-0.46, 0.61, 1.69],
        [0.29, 1.12, 2.25],
        [-0.22, 1.49, 1.68],
        [0.34, 1.47, 1.36],
      ],
      aims: [
        [-0.42, 0.64, 0.06],
        [-0.3, 0.73, 0.04],
        [0.06, 0.53, -0.22],
        [0.42, 1.18, -0.6],
        [0.77, 1.25, -1.34],
      ],
      lens: 34,
      follow(mark, progress) {
        if (puppet.root.visible) {
          mark.at.copy(gazeCamera)
          mark.at.x += 0.024 * ease(time, 2.5, 2.92)
          mark.aim.copy(gazeTarget)
          return mark
        }
        const stroke = ease(progress, 0.03, 0.13) * (1 - ease(progress, 0.43, 0.7))
        const close = chalk.stick.position.clone().add(new T.Vector3(0, 0.16, -0.03))
        mark.aim.lerp(close, 0.51 * stroke)
        const sees = ease(progress, 0.46, 0.69)
        mark.aim.lerp(teacher.rig.head.getWorldPosition(new T.Vector3()), 0.72 * sees)
        const loberryLook = ease(time, 2.08, 2.34) * (1 - ease(time, 2.37, 2.49))
        mark.aim.lerp(loberry.rig.head.getWorldPosition(new T.Vector3()), 0.65 * loberryLook)
        const toFloor = ease(progress, 0.81, 1)
        mark.at.lerp(matchAt, toFloor)
        mark.aim.lerp(matchAim, toFloor)
        return mark
      },
    },
    (t) => {
      time = t
      puppet.root.visible = t >= 60 / 24 && t < 70 / 24
      loberry.root.visible = !puppet.root.visible
      puppet.animate(t - 2.5, 'idle')
      const stand = ease(t, 2.14, 3.54)
      const drawnX = mix(chalkMatch.left, chalkMatch.right, ease(t, 0.16, 2.14))
      const lift = 0.56 * stand
      teacher.root.position.set(drawnX - 0.2, 0, -0.63 + 0.47 * stand)
      teacher.play(t, 'idle', (rig) => {
        const sink = 1 - stand
        rig.figure.rotation.x = 0.94 * sink
        rig.torso.rotation.x = 0.16 * sink
        rig.legs[0].rotation.x = -2.06 * sink
        rig.legs[1].rotation.x = -1.94 * sink
        rig.knees[0].rotation.x = 2.29 * sink
        rig.knees[1].rotation.x = 2.25 * sink
        rig.head.rotation.x = -0.43 * sink - 0.23 * ease(t, 2.32, 2.61)
        rig.head.rotation.y += 0.34 * ease(t, 2.35, 2.86)
      })
      teacherFeet.forEach((foot, i) => {
        foot.quaternion.copy(
          foot.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(shoeRest[i]),
        )
      })
      settleOn(teacher.root, teacherFeet)
      contactMark.position.set(teacher.root.position.x, 0.018, teacher.root.position.z + 0.14)
      hand(teacher, 1, {
        to: [drawnX + 0.018, 0.136 + lift, 0.26],
        pose: 'book',
        weight: mix(1, 0.17, ease(t, 3.68, 4.52)),
      })
      chalk.pose(drawnX, lift)
      const palm = teacher.joints.hands[1]
      const index = humanHandRig(palm)?.fingers[1].distal
      const grip =
        index?.localToWorld(new T.Vector3(0, -0.013, 0)) ?? palm.getWorldPosition(new T.Vector3())
      const contact = 1 - ease(t, 2.14, 2.72)
      chalk.stick.position.lerp(grip.add(new T.Vector3(-0.006, -0.025, -0.004)), 1 - contact)
      loberry.play(t * 0.77, 'idle', (rig) => {
        rig.head.rotation.y += 0.69 * ease(t, 2.08, 2.4) * (1 - ease(t, 3.1, 3.65))
      })
      furykov.play(t * 0.68)
      audience.forEach(({ model, feet, shadow }) => {
        settleOn(model.root, feet)
        shadow.position.set(model.root.position.x, 0.016, model.root.position.z + 0.08)
      })
      glimmer.intensity = puppet.root.visible ? 3.15 : 0.36
      dust(t * 0.68)
    },
  )
}
