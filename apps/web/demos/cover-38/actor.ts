import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig, type HumanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { mangaChestSurface } from '@black-whale/scene-kit/tour/mangaBody'
import { flat, receiveLight } from '../succession-opening/stage'
import { gonNenEffects, GON_AURA } from './nen'

import { CATCH, CUT, PAPER, PUNCH, SEAT, ease, held } from './timing'

function jacketBadge() {
  const badge = document.createElement('canvas')
  badge.width = badge.height = 192
  const context = badge.getContext('2d')!
  context.translate(96, 95)
  context.rotate(0.13)
  context.font = '1000 130px sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.strokeStyle = '#633322'
  context.lineWidth = 9
  context.lineJoin = 'round'
  context.strokeText('38', 0, 7)
  context.fillStyle = '#f18c48'
  context.fillText('38', 0, 7)
  const texture = new T.CanvasTexture(badge)
  texture.colorSpace = T.SRGBColorSpace
  return new T.Mesh(
    new T.PlaneGeometry(0.139, 0.139),
    new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  )
}

export function gonActor(scene: T.Scene) {
  const seen: HumanLook = {
    id: 'gon-freecss',
    kind: 'avatar',
    spaceId: 'cover-38',
    tierId: 'cover',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: GON_AURA,
    stage: 0,
    hidden: false,
    human: { identity: 'gon-freecss', role: 'witness', pose: 'idle', aura: 'none' },
  }
  const profile = humanProfile(seen)
  const model = buildHumanFigure({ THREE: T, seen, glow: flat })
  const rig = humanAnimationRig(model.turns)!
  const badge = jacketBadge()
  badge.position.set(0.086, rig.torso.position.y + 0.135, 0)
  badge.position.z = mangaChestSurface(profile, badge.position.x, badge.position.y) + 0.016
  badge.rotation.y = 0.24
  rig.figure.add(badge)
  receiveLight(model.root)
  scene.add(model.root)
  const hands = model.joints.hands.map((hand) => humanHandRig(hand)!)
  const pose = (time: number) => {
    const cover = 1 - ease(time, 0.6, 2.45) + ease(time, 28.55, 29.42)
    const ten = held(time, [1.25, 2.6, 4.65, 5.85])
    const ko = held(time, [4.85, 6.25, 10.1, 11.6])
    const scissors = held(time, [10.08, 11.55, CUT + 0.25, 14.16])
    const slice = held(time, [CUT - 0.19, CUT + 0.15, CUT + 0.42, 14.13])
    const press = held(time, [15.05, 16.63, 17.12, PAPER + 0.38])
    const paper = held(time, [PAPER - 0.28, PAPER + 0.05, PAPER + 0.38, 19.5])
    const charge = held(time, [19.9, 21.85, 22.58, PUNCH])
    const rock = held(time, [22.65, PUNCH, PUNCH + 0.18, 24.9])
    const catchPose = held(time, [25.9, CATCH, CATCH + 0.25, SEAT + 0.2])
    const place = ease(time, CATCH + 0.25, SEAT)
    model.animate(time, 'idle', {
      expression: { id: 'sourire/sourire-chaleureux', intensity: 0.28 + 0.58 * cover },
      motion(body) {
        const turn = 0.1 * cover - 0.17 * ko - 0.29 * charge + 0.19 * scissors - 0.28 * slice
        body.figure.position.y -= 0.063 * charge + 0.022 * press + 0.06 * catchPose * place
        body.figure.position.x += 0.058 * rock + 0.038 * slice
        body.figure.position.z += 0.22 * rock + 0.1 * paper
        body.figure.rotation.set(
          0.03 + 0.08 * rock - 0.1 * charge,
          turn,
          -0.028 * cover + 0.085 * slice,
        )
        body.head.rotation.set(
          0.025 + 0.18 * catchPose * place,
          -turn + 0.11 * catchPose,
          0.04 * cover,
        )
        body.arms[0].rotation.set(
          -0.35 -
            1.47 * cover -
            0.58 * ko -
            0.63 * scissors -
            0.3 * slice -
            1.26 * rock +
            0.32 * charge,
          -0.11 + 0.23 * rock + 0.28 * slice,
          -0.06 - 0.34 * ten + 0.25 * ko - 0.3 * scissors + 0.88 * slice + 0.14 * rock,
        )
        body.arms[1].rotation.set(
          -0.42 - 0.42 * press - 1.02 * paper - 0.35 * catchPose + 0.54 * catchPose * place,
          -0.18 + 0.18 * paper - 0.32 * catchPose,
          -0.25 + 0.58 * catchPose + 0.08 * paper - 0.23 * ten,
        )
        model.joints.elbows[0].rotation.x =
          -0.88 +
          0.53 * cover -
          0.49 * ko -
          0.45 * scissors +
          0.83 * slice +
          0.61 * rock -
          0.25 * charge
        model.joints.elbows[1].rotation.x = -1.14 - 0.42 * press + 0.93 * paper + 0.19 * catchPose
      },
    })
    model.joints.hands[0].rotation.set(
      -0.28 * cover + 0.2 * scissors,
      2.65 - 1.4 * ten - 2.2 * scissors,
      -0.1 - 0.33 * scissors + 0.33 * slice,
    )
    model.joints.hands[1].rotation.set(
      -0.76 * paper + 0.35 * catchPose,
      2.05 * paper + 1.35 * catchPose,
      0.18 * catchPose,
    )
    hands[0].pose('fist', 1 - 0.92 * ten)
    scissorsFingers(hands[0], scissors)
    hands[1].pose('fist', 1 - 0.91 * Math.max(ten, press, paper, catchPose * (1 - 0.76 * place)))
    const [left, right] = model.joints.hands
    return {
      fist: left.getWorldPosition(new T.Vector3()),
      palm: right.getWorldPosition(new T.Vector3()),
      blades: hands[0].fingers[1].distal.getWorldPosition(new T.Vector3()),
    }
  }
  const effects = gonNenEffects({ scene, figure: rig.figure, impactMark: pose(PUNCH).fist })
  return (time: number, camera: T.Camera) => {
    const hands = pose(time)
    effects(time, hands.fist, camera)
    return hands
  }
}

function scissorsFingers(hand: HumanHandRig, amount: number) {
  hand.fingers.slice(0, 2).forEach(({ proximal, middle, distal }, index) => {
    proximal.rotation.x *= 1 - amount
    middle.rotation.x *= 1 - amount
    distal.rotation.x *= 1 - amount
    proximal.rotation.z = (index === 0 ? -0.24 : 0.24) * amount
  })
}
