import * as T from 'three'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { contactPatch } from '../../../succession-opening/onirique/contact'
import {
  buildFounder,
  buildSupporting,
} from '../../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { namedSupporting } from '../../meteor-city/cast/namedSupporting'
import { buildChurchApproach } from '../../../../src/lib/scenery/meteor-city/churchApproach'
import { placeKuroroFoot } from '../../meteor-city/kuroroFootPlacement'
import { addInvitationActor } from '../../meteor-city/openingInvitationStreet'
import { dressScreeningRizole } from '../../meteor-city/openingScreeningWelcome'
import { courtyardCut } from './cleaners-screening-hall'
import type { Mouths } from './tokyoland'

const { smoothstep, lerp } = T.MathUtils
const fps = 24
const closeCut = 14.08
const groupCut = 16.66
type Character = ReturnType<typeof addInvitationActor>

function foyerCast(scene: T.Scene) {
  function founder(id: string) {
    return addInvitationActor(
      scene,
      buildFounder(
        foundersKuroro.find((profile) => profile.id === id)!,
        'child',
      ),
    )
  }
  function guest(id: string) {
    return addInvitationActor(
      scene,
      buildSupporting(namedSupporting.find((profile) => profile.id === id)!),
    )
  }
  const kuroro = founder('chrollo-lucilfer')
  const rizole = guest('lisores')
  const paku = founder('pakunoda')
  const sarasa = guest('sarasa')
  const sheila = guest('sheila')
  dressScreeningRizole(rizole.cast)

  const shadows = [kuroro, rizole, paku, sarasa, sheila].map((actor) => {
    const shadow = contactPatch(scene, { width: 0.68, depth: 0.62, alpha: 0.35 })
    return { actor, shadow }
  })
  return { kuroro, rizole, paku, sarasa, sheila, shadows }
}
type Cast = ReturnType<typeof foyerCast>

function warmth(actor: Character, cue: { time: number; joy: number; jaw: number; look: number }) {
  const { time, joy, jaw, look } = cue
  const p = ((time + actor.cast.identity.length * 0.31) % 4.12) - 1.28
  const blink = Math.exp(-((p / 0.074) ** 2))
  drawExpressionFace(actor.face, {
    ...EXPRESSION_REST,
    eye: (1 - 0.93 * blink) * (1.01 - 0.22 * joy),
    smile: 0.22 + 0.59 * joy,
    jaw,
    gaze: look,
    cheekRaise: 0.27 * joy,
    brow: 0.19 + 0.38 * joy,
    teeth: Math.min(0.38, jaw * 0.59),
  })
}

function youngKuroro(cast: Cast, time: number, jaw: number) {
  const { kuroro } = cast
  const nod = smoothstep(time, 13.2, 13.58) * (1 - smoothstep(time, 13.85, 14.23))
  const giveCredit = smoothstep(time, 16.43, 17.3) * (1 - smoothstep(time, 19.17, 19.8))
  const { model } = kuroro.cast
  model.root.position.set(-0.34 - 0.055 * giveCredit, 0.016, -1.6)
  model.root.rotation.y = 1.26 - 1.07 * giveCredit
  model.animate(160 + time, 'idle', {
    motion(rig) {
      rig.head.rotation.x += 0.27 * nod - 0.058 * giveCredit
      rig.head.rotation.y += 0.035 - 0.54 * giveCredit
      rig.head.rotation.z -= 0.085 * nod
      rig.torso.rotation.y -= 0.27 * giveCredit
      rig.arms[0].rotation.x -= 0.54 * giveCredit
      rig.arms[0].rotation.z -= 0.36 * giveCredit
      model.joints.elbows[0].rotation.x -= 0.56 * giveCredit
    },
  })
  warmth(kuroro, { time, joy: 0.53 + 0.26 * giveCredit, jaw, look: 0.13 - 0.42 * giveCredit })
}

function handOnHead(cast: Cast, weight: number) {
  const { rizole, kuroro } = cast
  const { model, rig } = rizole.cast
  const root = rig.arms[1]
  const hinge = model.joints.elbows[1]
  const end = model.joints.hands[1]
  const crown = kuroro.cast.rig.head.localToWorld(new T.Vector3(0.025, 0.201, -0.02))
  crown.x += 0.11
  crown.y += 0.024
  const pole = new T.Vector3(0.41, crown.y - 0.23, -1.16)
  reachHumanLimb({ root, hinge, end }, crown, { weight, pole, reference: root.quaternion.clone() })
  const roll = end
    .parent!.getWorldQuaternion(new T.Quaternion())
    .invert()
    .multiply(new T.Quaternion().setFromEuler(new T.Euler(-0.03, 0.0, -Math.PI * 0.48)))
  end.quaternion.slerp(roll, 0.91 * weight)
  humanHandRig(end)?.pose('relaxed', 0.85 * weight)
}

function steadyRizole(rizole: Character, kneel: number) {
  const { model } = rizole.cast
  const { x, z } = model.root.position
  for (const [side, advance] of [0.35, -0.29].entries()) {
    const now = model.joints.feet[side].getWorldPosition(new T.Vector3())
    const to = new T.Vector3(x - advance, 0.051 + 0.03 * side, z + (side ? -0.11 : 0.12))
    placeKuroroFoot(
      rizole.cast,
      {
        point: now.lerp(to, kneel),
        yaw: model.root.rotation.y,
        pitch: 0.35 * kneel * side,
      },
      side,
    )
  }
}

function congratulate(cast: Cast, time: number, jaw: number) {
  const { rizole } = cast
  const { model, rig } = rizole.cast
  const down = smoothstep(time, courtyardCut + 0.06, 12.77)
  const pat = smoothstep(time, 12.21, 13.34) * (1 - smoothstep(time, 14.18, 15.58))
  const reply = smoothstep(time, 15.85, 16.49)
  model.root.position.set(0.56 - 0.132 * down, 0.016, -1.6 + 0.041 * down)
  model.root.rotation.y = -1.21 - 0.24 * down + 0.029 * reply
  model.animate(time + 160, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.1 * down
      rig.torso.rotation.x += 0.1 * pat
      rig.head.rotation.x += 0.064 * down + 0.075 * pat + 0.07 * jaw
      rig.head.rotation.y += 0.07 * reply
      rig.legs[0].rotation.x -= 1.04 * down
      rig.knees[0].rotation.x += 1.42 * down
      rig.legs[1].rotation.x += 0.46 * down
      rig.knees[1].rotation.x += 1.44 * down
      rig.arms[0].rotation.x -= 0.57 * down
      model.joints.elbows[0].rotation.x -= 0.76 * down
      rig.arms[1].rotation.x -= 0.38 * pat
    },
  })
  const kneeY = rig.knees[1].getWorldPosition(new T.Vector3()).y
  const bended = Math.max(0, kneeY - 0.123)
  model.root.position.y -= bended * down
  steadyRizole(rizole, down)
  handOnHead(cast, pat)
  warmth(rizole, { time, joy: 0.75 + 0.15 * reply, jaw, look: 0.24 })
}

function friends(cast: Cast, t: number) {
  const subjects = [cast.paku, cast.sheila, cast.sarasa]
  const positions = [
    [-1.14, -2.02],
    [-1.76, -2.26],
    [-0.81, -2.49],
  ]
  const acknowledged = smoothstep(t, 16.52, 18.16)
  for (const [index, actor] of subjects.entries()) {
    const [x, z] = positions[index]
    const { model } = actor.cast
    model.root.position.set(x + (0.09 + 0.052 * index) * acknowledged, 0.0, z + 0.1 * acknowledged)
    model.root.rotation.y = 0.79 + 0.18 * index - 0.56 * acknowledged
    model.animate(160 + t, 'idle', {
      motion(rig) {
        rig.head.rotation.y +=
          0.28 * (1 - acknowledged) + 0.13 * Math.sin(t * 3 + index) * acknowledged
        rig.head.rotation.x -= 0.056 * acknowledged
        rig.figure.rotation.z += 0.06 * acknowledged * (index - 0.76)
        rig.arms[0].rotation.x -= 0.71 * acknowledged * (index === 2 ? 1 : 0.15)
        model.joints.elbows[0].rotation.x -= 0.39 * acknowledged
      },
    })
    warmth(actor, {
      time: t,
      joy: 0.32 + 0.46 * acknowledged,
      jaw: 0,
      look: 0.22 * (1 - acknowledged),
    })
  }
}

function courtyardCamera(camera: T.PerspectiveCamera, time: number) {
  if (time < closeCut) {
    const move = smoothstep(time, courtyardCut, closeCut)
    camera.position.set(0.05 + 0.23 * move, 1.65 - 0.28 * move, 1.73 - 0.99 * move)
    camera.lookAt(-0.32, 0.91 + 0.14 * move, -1.68)
    camera.fov = 43
  } else if (time < groupCut) {
    const closer = smoothstep(time, closeCut, groupCut)
    camera.position.set(0.09 + 0.15 * closer, 1.42 - 0.05 * closer, 0.73 - 0.085 * closer)
    camera.lookAt(-0.02, 1.17, -1.65)
    camera.fov = 35
  } else {
    const credit = smoothstep(time, groupCut, 20)
    camera.position.set(-0.47 - 0.17 * credit, 1.37 + 0.06 * credit, 1.19 + 0.49 * credit)
    camera.lookAt(-0.56 - 0.055 * credit, 1.08, -1.86)
    camera.fov = lerp(38, 40, credit)
  }
  camera.updateProjectionMatrix()
}

export function prepareScreeningCourtyard(camera: T.PerspectiveCamera) {
  const scene = new T.Scene()
  scene.background = new T.Color(0xd0bea5)
  scene.fog = new T.Fog(0xc8b89e, 22, 65)
  const approach = buildChurchApproach(true)
  const sun = new T.DirectionalLight(0xffdfb1, 2.45)
  sun.position.set(-3.2, 6.42, 4.06)
  const rim = new T.DirectionalLight(0xffc787, 1.18)
  rim.position.set(3.21, 3.02, -5.04)
  scene.add(approach, sun, rim, new T.HemisphereLight(0xe9e8df, 0x806048, 1.87))
  const cast = foyerCast(scene)
  return {
    scene,
    update(time: number, mouths: Mouths) {
      const frame = Math.floor(time * fps)
      youngKuroro(cast, time, mouths.kuroro?.[frame] ?? 0)
      congratulate(cast, time, mouths.rizole?.[frame] ?? 0)
      friends(cast, time)
      for (const { actor, shadow } of cast.shadows) {
        const { position } = actor.cast.model.root
        shadow.position.set(position.x, 0.013, position.z)
      }
      courtyardCamera(camera, time)
    },
  }
}
