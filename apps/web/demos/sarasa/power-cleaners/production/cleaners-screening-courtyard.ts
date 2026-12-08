import * as T from 'three'
import { drawExpressionFace } from '$lib/tour/expressions/faceRig'
import { EXPRESSION_REST } from '$lib/tour/expressions/types'
import { humanHandRig } from '$lib/tour/humanHandRig'
import { reachHumanLimb } from '$lib/tour/humanLimbReach'
import { contactPatch } from '../../../succession-opening/onirique/contact'
import { buildFounder, buildSupporting } from '../../meteor-city/cast/castModel'
import { foundersKuroro } from '../../meteor-city/cast/foundersKuroro'
import { namedSupporting } from '../../meteor-city/cast/namedSupporting'
import { buildChurchApproach } from '../../meteor-city/churchApproach'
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
    return addInvitationActor(scene, buildFounder(foundersKuroro.find((profile) => profile.id === id)!, 'child'))
  }
  function guest(id: string) {
    return addInvitationActor(scene, buildSupporting(namedSupporting.find((profile) => profile.id === id)!))
  }
  const kuroro = founder('chrollo-lucilfer')
  const rizole = guest('lisores')
  const paku = founder('pakunoda')
  const sarasa = guest('sarasa')
  const sheila = guest('sheila')
  dressScreeningRizole(rizole.cast)

  const shadows = [kuroro, rizole, paku, sarasa, sheila].map((actor) => {
    const shadow = contactPatch(scene, { width: .68, depth: .62, alpha: .35 })
    return { actor, shadow }
  })
  return { kuroro, rizole, paku, sarasa, sheila, shadows }
}
type Cast = ReturnType<typeof foyerCast>

function warmth(actor: Character, cue: { time: number; joy: number; jaw: number; look: number }) {
  const { time, joy, jaw, look } = cue
  const p = ((time + actor.cast.identity.length * .31) % 4.12) - 1.28
  const blink = Math.exp(-((p / .074) ** 2))
  drawExpressionFace(actor.face, {
    ...EXPRESSION_REST, eye: (1 - .93 * blink) * (1.01 - .22 * joy),
    smile: .22 + .59 * joy, jaw, gaze: look, cheekRaise: .27 * joy, brow: .19 + .38 * joy,
    teeth: Math.min(.38, jaw * .59),
  })
}

function youngKuroro(cast: Cast, time: number, jaw: number) {
  const { kuroro } = cast
  const nod = smoothstep(time, 13.20, 13.58) * (1 - smoothstep(time, 13.85, 14.23))
  const giveCredit = smoothstep(time, 16.43, 17.30) * (1 - smoothstep(time, 19.17, 19.80))
  const { model } = kuroro.cast
  model.root.position.set(-.34 - .055 * giveCredit, .016, -1.60)
  model.root.rotation.y = 1.26 - 1.07 * giveCredit
  model.animate(160 + time, 'idle', {
    motion(rig) {
      rig.head.rotation.x += .27 * nod - .058 * giveCredit
      rig.head.rotation.y += .035 - .54 * giveCredit
      rig.head.rotation.z -= .085 * nod
      rig.torso.rotation.y -= .27 * giveCredit
      rig.arms[0].rotation.x -= .54 * giveCredit
      rig.arms[0].rotation.z -= .36 * giveCredit
      model.joints.elbows[0].rotation.x -= .56 * giveCredit
    },
  })
  warmth(kuroro, { time, joy: .53 + .26 * giveCredit, jaw, look: .13 - .42 * giveCredit })
}

function handOnHead(cast: Cast, weight: number) {
  const { rizole, kuroro } = cast
  const { model, rig } = rizole.cast
  const root = rig.arms[1]
  const hinge = model.joints.elbows[1]
  const end = model.joints.hands[1]
  const crown = kuroro.cast.rig.head.localToWorld(new T.Vector3(.025, .201, -.020))
  crown.x += .11
  crown.y += .024
  const pole = new T.Vector3(.41, crown.y - .23, -1.16)
  reachHumanLimb({ root, hinge, end }, crown, { weight, pole, reference: root.quaternion.clone() })
  const roll = end.parent!.getWorldQuaternion(new T.Quaternion()).invert()
    .multiply(new T.Quaternion().setFromEuler(new T.Euler(-.03, .0, -Math.PI * .48)))
  end.quaternion.slerp(roll, .91 * weight)
  humanHandRig(end)?.pose('relaxed', .85 * weight)
}

function steadyRizole(rizole: Character, kneel: number) {
  const { model } = rizole.cast
  const { x, z } = model.root.position
  for (const [side, advance] of [.35, -.29].entries()) {
    const now = model.joints.feet[side].getWorldPosition(new T.Vector3())
    const to = new T.Vector3(x - advance, .051 + .03 * side, z + (side ? -.11 : .12))
    placeKuroroFoot(rizole.cast, {
      point: now.lerp(to, kneel), yaw: model.root.rotation.y, pitch: .35 * kneel * side,
    }, side)
  }
}

function congratulate(cast: Cast, time: number, jaw: number) {
  const { rizole } = cast
  const { model, rig } = rizole.cast
  const down = smoothstep(time, courtyardCut + .06, 12.77)
  const pat = smoothstep(time, 12.21, 13.34) * (1 - smoothstep(time, 14.18, 15.58))
  const reply = smoothstep(time, 15.85, 16.49)
  model.root.position.set(.56 - .132 * down, .016, -1.60 + .041 * down)
  model.root.rotation.y = -1.21 - .24 * down + .029 * reply
  model.animate(time + 160, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += .10 * down
      rig.torso.rotation.x += .10 * pat
      rig.head.rotation.x += .064 * down + .075 * pat + .07 * jaw
      rig.head.rotation.y += .07 * reply
      rig.legs[0].rotation.x -= 1.04 * down
      rig.knees[0].rotation.x += 1.42 * down
      rig.legs[1].rotation.x += .46 * down
      rig.knees[1].rotation.x += 1.44 * down
      rig.arms[0].rotation.x -= .57 * down
      model.joints.elbows[0].rotation.x -= .76 * down
      rig.arms[1].rotation.x -= .38 * pat
    },
  })
  const kneeY = rig.knees[1].getWorldPosition(new T.Vector3()).y
  const bended = Math.max(0, kneeY - .123)
  model.root.position.y -= bended * down
  steadyRizole(rizole, down)
  handOnHead(cast, pat)
  warmth(rizole, { time, joy: .75 + .15 * reply, jaw, look: .24 })
}

function friends(cast: Cast, t: number) {
  const subjects = [cast.paku, cast.sheila, cast.sarasa]
  const positions = [[-1.14, -2.02], [-1.76, -2.26], [-.81, -2.49]]
  const acknowledged = smoothstep(t, 16.52, 18.16)
  for (const [index, actor] of subjects.entries()) {
    const [x, z] = positions[index]
    const { model } = actor.cast
    model.root.position.set(x + (.09 + .052 * index) * acknowledged, .0, z + .10 * acknowledged)
    model.root.rotation.y = .79 + .18 * index - .56 * acknowledged
    model.animate(160 + t, 'idle', {
      motion(rig) {
        rig.head.rotation.y += .28 * (1 - acknowledged) + .13 * Math.sin(t * 3 + index) * acknowledged
        rig.head.rotation.x -= .056 * acknowledged
        rig.figure.rotation.z += .06 * acknowledged * (index - .76)
        rig.arms[0].rotation.x -= .71 * acknowledged * (index === 2 ? 1 : .15)
        model.joints.elbows[0].rotation.x -= .39 * acknowledged
      },
    })
    warmth(actor, { time: t, joy: .32 + .46 * acknowledged, jaw: 0, look: .22 * (1 - acknowledged) })
  }
}

function courtyardCamera(camera: T.PerspectiveCamera, time: number) {
  if (time < closeCut) {
    const move = smoothstep(time, courtyardCut, closeCut)
    camera.position.set(.05 + .23 * move, 1.65 - .28 * move, 1.73 - .99 * move)
    camera.lookAt(-.32, .91 + .14 * move, -1.68)
    camera.fov = 43
  } else if (time < groupCut) {
    const closer = smoothstep(time, closeCut, groupCut)
    camera.position.set(.09 + .15 * closer, 1.42 - .05 * closer, .73 - .085 * closer)
    camera.lookAt(-.02, 1.17, -1.65)
    camera.fov = 35
  } else {
    const credit = smoothstep(time, groupCut, 20)
    camera.position.set(-.47 - .17 * credit, 1.37 + .06 * credit, 1.19 + .49 * credit)
    camera.lookAt(-.56 - .055 * credit, 1.08, -1.86)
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
        shadow.position.set(position.x, .013, position.z)
      }
      courtyardCamera(camera, time)
    },
  }
}
