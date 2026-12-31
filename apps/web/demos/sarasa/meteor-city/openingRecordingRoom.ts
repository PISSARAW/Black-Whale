import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import {
  buildSupporting,
  type CastModel,
} from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { namedSupporting } from './cast/namedSupporting'
import { holdDinoBook, prepareDinoBook } from './openingFirstScriptBook'
import { makeRangerPages } from './openingFirstScriptRoom'
import { addInvitationActor } from './openingInvitationStreet'
import { softenInvitationNeck } from './openingInvitationNeck'
import { accent } from './openingInvitationMotion'
import { prepareRangerBroadcast, updateRangerBroadcast } from './openingRangerBroadcast'
import { playVideoRoom, prepareVideoRoom } from './openingVideoRoom'
import { box } from './openingSet'
import { placeKuroroFoot } from './kuroroFootPlacement'

const { smoothstep, lerp } = THREE.MathUtils
const micClick = 15
export const takeHandoff = 17.5
const playStart = 15.32
const buttonCentre = new THREE.Vector3(1.29, 1.012, -0.15)
type Voice = readonly (number | undefined)[]

function makeRecordingTable(scene: THREE.Scene) {
  const wood = 0x7d604a
  const caseColor = 0x615e55
  const dark = 0x292b2a
  const table = new THREE.Group()
  table.name = 'table-du-micro-et-de-l-enregistreur'
  table.add(box([0.72, 0.06, 0.67], [1.525, 0.761, -0.28], wood))
  for (const x of [1.22, 1.83])
    for (const z of [-0.56, -0.005]) table.add(box([0.051, 0.73, 0.051], [x, 0.365, z], wood))
  table.add(
    box([0.35, 0.205, 0.282], [1.43, 0.896, -0.19], caseColor),
    box([0.158, 0.009, 0.152], [1.495, 1.001, -0.212], dark),
    box([0.11, 0.005, 0.067], [1.495, 1.01, -0.235], 0x807567),
  )
  for (const z of [-0.249, -0.213, -0.118])
    table.add(box([0.056, 0.014, 0.025], [buttonCentre.x, 1.005, z], dark))
  const button = box(
    [0.052, 0.025, 0.027],
    [buttonCentre.x, buttonCentre.y, buttonCentre.z],
    0xa43d37,
  )
  button.name = 'touche-enregistrement'
  const lamp = box([0.019, 0.009, 0.013], [1.42, 1.001, -0.087], 0x6a2b25)
  const graphite = new THREE.MeshStandardMaterial({ color: dark, roughness: 0.85 })
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.235), graphite)
  pole.position.set(1.29, 0.923, -0.445)
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.079, 0.079, 0.028), graphite)
  foot.position.set(1.29, 0.805, -0.445)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.019, 0.126, 16), graphite)
  body.position.set(1.229, 1.061, -0.445)
  body.rotation.z = Math.PI / 2.45
  const grille = new THREE.Mesh(
    new THREE.SphereGeometry(0.034, 16, 10),
    new THREE.MeshStandardMaterial({ color: 0x81807b, roughness: 0.78 }),
  )
  grille.position.set(1.17, 1.08, -0.445)
  const cable = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.29, 1.045, -0.445),
    new THREE.Vector3(1.39, 0.824, -0.451),
    new THREE.Vector3(1.57, 0.802, -0.4),
    new THREE.Vector3(1.59, 0.89, -0.33),
  ])
  table.add(
    button,
    lamp,
    pole,
    foot,
    body,
    grille,
    new THREE.Mesh(new THREE.TubeGeometry(cable, 20, 0.005, 6), graphite),
  )
  scene.add(table)
  return { button, lamp }
}

export function prepareRecordingRoom() {
  const video = prepareVideoRoom()
  const { av } = video
  const screen = av.room.getObjectByName('av-crt-screen') as THREE.Mesh
  const broadcast = prepareRangerBroadcast(screen)
  const standby = new THREE.MeshBasicMaterial({ color: 0xaab5b4 })
  av.room.getObjectByName('av-recording-microphone')!.visible = false
  const { button, lamp } = makeRecordingTable(av.scene)
  const sheera = addInvitationActor(
    av.scene,
    buildSupporting(namedSupporting.find((it) => it.id === 'sheila')!),
  )
  const salassa = addInvitationActor(
    av.scene,
    buildSupporting(namedSupporting.find((it) => it.id === 'sarasa')!),
  )
  const book = prepareDinoBook(sheera.cast)
  const script = makeRangerPages()
  salassa.cast.model.root.add(script)
  return { video, av, broadcast, sheera, salassa, book, script, button, lamp, screen, standby }
}
type Room = ReturnType<typeof prepareRecordingRoom>
type Actor = Room['sheera']

function expression(actor: Actor, t: number, pose: Partial<typeof EXPRESSION_REST>) {
  softenInvitationNeck(actor.cast)
  const blink = Math.max(0, 1 - Math.abs((t % 3.27) - 0.81) / 0.102)
  drawExpressionFace(
    actor.face,
    {
      ...EXPRESSION_REST,
      ...pose,
      eye: (pose.eye ?? 0.91) * (1 - 0.89 * blink),
    },
    240 + t,
  )
}

interface HandTarget {
  side: number
  point: THREE.Vector3
  weight: number
  fingers: HumanHandPose
}
function handTo(cast: CastModel, target: HandTarget) {
  const { side, point, weight, fingers } = target
  const root = cast.rig.arms[side]
  const hinge = cast.model.joints.elbows[side]
  const end = cast.model.joints.hands[side]
  const pole = cast.model.root.localToWorld(new THREE.Vector3(side ? 0.31 : -0.31, 0.75, 0.1))
  reachHumanLimb({ root, hinge, end }, point, { weight, pole, reference: root.quaternion.clone() })
  humanHandRig(end)?.pose(fingers, weight)
}

function holdStance(cast: CastModel, yaw: number, weightShift = 0) {
  const { model } = cast
  for (const [side, signed] of [-1, 1].entries()) {
    const point = new THREE.Vector3(signed * 0.086, 0, 0.027)
      .applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw)
      .add(model.root.position)
    point.y = 0.048
    point.x -= weightShift
    placeKuroroFoot(cast, { point, yaw, pitch: 0 }, side)
  }
}

function kuroroAtMicrophone(stage: Room, t: number, jaw: number) {
  const { kuroro } = stage.av
  const { model } = kuroro.cast
  const listen = accent(t, [8.78, 9.4, 10.36, 11.28])
  const prompt = accent(t, [10.33, 11.04, 12.35, 13.72])
  const switchOn = accent(t, [14.1, 14.91, 15.18, 15.72])
  const verify = accent(t, [micClick, 15.13, 15.38, 15.81])
  const reassure = accent(t, [15.35, 16.02, 17.22, 18.06])
  const nod = accent(t, [16.04, 16.27, 16.35, 16.7])
  const ready = smoothstep(t, 17.36, 18.61)
  const lean = 0.115 * switchOn
  model.root.position.set(0.785 + lean, 0, -0.19)
  model.root.rotation.y = 1.57 - 0.38 * prompt - 0.62 * reassure
  model.animate(t + 240, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.093 * switchOn + 0.045 * prompt + 0.064 * verify
      rig.torso.rotation.y += 0.14 * listen - 0.21 * prompt - 0.46 * reassure
      rig.head.rotation.x += 0.2 * switchOn - 0.1 * prompt + 0.22 * nod - 0.079 * ready
      rig.head.rotation.y += 0.14 * listen - 0.59 * prompt - 0.6 * reassure
      rig.head.rotation.z -= 0.083 * prompt
      rig.arms[0].rotation.set(-0.31 - 0.44 * prompt, 0.12, -0.18 - 0.14 * prompt)
      model.joints.elbows[0].rotation.x = -0.52 - 0.47 * prompt
      rig.arms[1].rotation.set(-0.3 - 0.63 * switchOn, -0.18, 0.19)
      model.joints.elbows[1].rotation.x = -0.49 - 0.57 * switchOn
    },
  })
  settleOn(model.root, model.joints.feet)
  if (t >= 14.1) holdStance(kuroro.cast, 1.57, lean)
  handTo(kuroro.cast, {
    side: 1,
    point: new THREE.Vector3(
      lerp(0.855, buttonCentre.x - 0.057, switchOn),
      lerp(0.722, stage.button.position.y + 0.036, switchOn),
      lerp(-0.327, buttonCentre.z + 0.015, switchOn),
    ),
    weight: 1,
    fingers: 'point',
  })
  const hand = model.joints.hands[1]
  const world = hand.getWorldQuaternion(new THREE.Quaternion())
  const direction = new THREE.Vector3(0, -1, 0).applyQuaternion(world)
  const aim = stage.button.position
    .clone()
    .add(new THREE.Vector3(0, 0.013, 0))
    .sub(hand.getWorldPosition(new THREE.Vector3()))
    .normalize()
  const turn = new THREE.Quaternion().setFromUnitVectors(direction, aim)
  const desired = hand
    .parent!.getWorldQuaternion(new THREE.Quaternion())
    .invert()
    .multiply(turn.multiply(world))
  hand.quaternion.slerp(desired, switchOn)
  expression(kuroro, t, {
    jaw,
    eye: 0.88 + 0.13 * prompt - 0.12 * switchOn + 0.13 * verify - 0.09 * reassure,
    smile: 0.12 + 0.25 * prompt + 0.37 * reassure,
    gazeY: -0.29 * switchOn - 0.07 * nod,
    gaze: -0.25 * prompt - 0.37 * reassure,
    brow: 0.19 * listen,
  })
}

function pakuWaits(actor: Actor, t: number, jaw: number) {
  const { model } = actor.cast
  const ask = accent(t, [8.41, 9.07, 9.63, 10.69])
  const follow = smoothstep(t, 13.01, 15.02)
  const click = accent(t, [15.09, 15.24, 15.31, 15.53])
  const checkOnHer = accent(t, [15.32, 15.85, 17.67, 18.53])
  const smile = smoothstep(t, 16.14, 17.41)
  const nod = accent(t, [17.28, 17.54, 17.6, 17.83])
  model.root.position.set(-0.53, 0, -0.52)
  model.root.rotation.y = 1.49 + 0.19 * ask
  model.animate(240 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.21 * ask + 0.081 * click
      rig.torso.rotation.y += 0.16 * ask - 0.23 * follow - 0.3 * checkOnHer
      rig.head.rotation.x += -0.12 * ask - 0.084 * follow + 0.15 * click + 0.16 * nod
      rig.head.rotation.y += 0.23 * ask + 0.17 * follow - 0.59 * checkOnHer
      rig.head.rotation.z += 0.14 * ask - 0.11 * checkOnHer
      rig.arms[0].position.y += 0.076 * click
      rig.arms[1].position.y += 0.052 * click
      rig.arms[0].rotation.set(-0.25 - 0.36 * ask, 0.15, -0.17)
      model.joints.elbows[0].rotation.x = -0.48 - 0.47 * ask
      rig.arms[1].rotation.x -= 0.18 * follow
      model.joints.elbows[1].rotation.x -= 0.34 * follow
    },
  })
  settleOn(model.root, model.joints.feet)
  if (t >= micClick) holdStance(actor.cast, 1.49)
  expression(actor, t, {
    jaw,
    eye: 0.88 + 0.17 * ask + 0.25 * click - 0.11 * smile,
    brow: 0.36 * ask + 0.38 * click,
    smile: 0.15 + 0.18 * follow + 0.37 * smile,
    cheekRaise: 0.27 * smile,
    gaze: 0.25 * ask - 0.4 * checkOnHer,
  })
}

function sheeraWaits(stage: Room, t: number) {
  const { model } = stage.sheera.cast
  const check = accent(t, [10.3, 11.21, 12.49, 13.53])
  const follow = smoothstep(t, 13.88, 15.85)
  const heard = accent(t, [15.18, 15.39, 15.47, 15.84])
  const look = accent(t, [15.46, 16.13, 17.96, 18.81])
  const reassure = smoothstep(t, 16.51, 17.53)
  model.root.position.set(-1.11, 0, -0.89)
  model.root.rotation.y = 1.41 + 0.17 * follow
  model.animate(t + 240, 'idle', {
    motion(rig) {
      rig.torso.rotation.y += 0.16 * check - 0.25 * look
      rig.figure.rotation.x += 0.08 * heard
      rig.head.rotation.x += 0.14 * check - 0.077 * follow - 0.13 * heard
      rig.head.rotation.y += 0.36 * check - 0.51 * look
      rig.head.rotation.z -= 0.077 * follow + 0.057 * reassure
      rig.arms[0].rotation.set(-0.43, 0.14, -0.19)
      model.joints.elbows[0].rotation.x = -0.83
      rig.arms[1].rotation.x -= 0.27 * check
      model.joints.elbows[1].rotation.x -= 0.51 * check
    },
  })
  settleOn(model.root, model.joints.feet)
  if (t >= micClick) holdStance(stage.sheera.cast, 1.58)
  holdDinoBook(stage.sheera.cast, stage.book, 0.16 * heard)
  expression(stage.sheera, t, {
    eye: 0.85 + 0.15 * follow + 0.2 * heard - 0.08 * reassure,
    smile: 0.14 + 0.19 * follow + 0.27 * reassure,
    brow: 0.29 * heard,
    gaze: 0.21 * check - 0.34 * look,
  })
}

function salassaWithPages(stage: Room, t: number, jaw: number) {
  const { salassa, script } = stage
  const { cast } = salassa
  const { model } = cast
  const prepare = smoothstep(t, 7.24, 8.29)
  const check = accent(t, [10.63, 11.8, 12.22, 12.92])
  const nerves = accent(t, [12.26, 12.74, 13.13, 13.92])
  const answer = accent(t, [13.02, 13.49, 14.02, 14.62])
  const alarm = accent(t, [micClick, 15.1, 15.23, 15.51])
  const brace = accent(t, [15.09, 15.5, 16.02, 17.01])
  const seek = accent(t, [15.61, 16.09, 16.7, 17.49])
  const read = accent(t, [16.84, 17.38, 17.92, 18.61])
  const composure = smoothstep(t, 17.04, 18.27)
  const breath = accent(t, [18.18, 18.65, 18.94, 19.56])
  const resolve = smoothstep(t, 18.98, 19.68)
  const take = accent(t, [
    takeHandoff + 0.12,
    takeHandoff + 0.62,
    takeHandoff + 1.49,
    takeHandoff + 2.27,
  ])
  model.root.position.set(0.145, 0, 0.66)
  model.root.rotation.y = 1.58 + 0.23 * check - 0.21 * alarm - 0.16 * brace
  model.animate(t + 240, 'idle', {
    motion(rig) {
      rig.figure.rotation.x +=
        0.09 * nerves -
        0.075 * answer -
        0.119 * alarm +
        0.13 * brace +
        0.075 * resolve +
        0.087 * take
      rig.figure.rotation.z -= 0.069 * nerves + 0.072 * alarm
      rig.torso.rotation.y -= 0.21 * check + 0.34 * brace - 0.12 * seek
      rig.torso.rotation.x -= 0.09 * breath
      rig.head.rotation.x +=
        0.24 * check - 0.23 * answer - 0.21 * alarm + 0.18 * read - 0.12 * resolve - 0.082 * take
      rig.head.rotation.y +=
        -0.26 * check - 0.17 * answer - 0.26 * alarm + 0.31 * seek - 0.37 * brace
      rig.head.rotation.z += 0.09 * nerves - 0.085 * answer + 0.11 * alarm - 0.12 * seek
      rig.arms.forEach((arm, index) => {
        arm.rotation.set(-0.59, index ? -0.17 : 0.17, index ? 0.18 : -0.18)
        arm.position.y += (0.117 - 0.032 * index) * alarm + 0.046 * breath
        model.joints.elbows[index].rotation.x = -0.92
      })
    },
  })
  settleOn(model.root, model.joints.feet)
  if (t >= micClick) {
    model.root.position.y -= 0.052 * brace
    holdStance(cast, 1.58)
  }
  const flutter = Math.sin((t - micClick) * 55) * alarm
  script.position.set(
    -0.023 + 0.025 * nerves - 0.024 * brace,
    0.797 +
      0.053 * prepare +
      0.096 * alarm -
      0.013 * brace +
      0.034 * breath +
      0.024 * resolve +
      0.006 * flutter,
    0.215 + 0.026 * prepare - 0.045 * alarm - 0.037 * brace + 0.03 * composure,
  )
  script.rotation.set(
    -0.54 - 0.15 * check - 0.2 * alarm + 0.12 * brace - 0.2 * read,
    -0.08 + 0.09 * nerves - 0.21 * brace,
    0.065 - 0.09 * answer + 0.089 * alarm - 0.069 * composure + 0.029 * flutter,
    'YXZ',
  )
  for (const [side, signed] of [-1, 1].entries())
    handTo(cast, {
      side,
      point: script.localToWorld(new THREE.Vector3(0.107 * signed, -0.024, 0.061)),
      weight: 1,
      fingers: 'book',
    })
  expression(salassa, t, {
    jaw: Math.max(jaw, 0.21 * alarm + 0.18 * breath),
    eye:
      0.89 +
      0.13 * nerves +
      0.21 * answer +
      0.45 * alarm -
      0.22 * read -
      0.09 * composure +
      0.12 * resolve,
    brow: 0.35 * nerves + 0.28 * answer + 0.66 * alarm + 0.26 * seek + 0.44 * take,
    gazeY: -0.4 * check + 0.32 * answer - 0.49 * read + 0.22 * resolve,
    gaze: 0.35 * seek - 0.18 * brace,
    smile: 0.14 - 0.2 * nerves + 0.62 * answer - 0.2 * alarm + 0.43 * composure,
    mouthPress: (0.35 * nerves + 0.5 * brace - 0.26 * breath) * (1 - take),
    cheekRaise: 0.27 * answer + 0.29 * composure,
  })
}

export function playRecordingRoom(stage: Room, t: number, voice: Voice) {
  playVideoRoom(stage.video, 153.41, [])
  stage.video.overlay.visible = false
  stage.av.door.rotation.y = -1.32
  const record = smoothstep(t, micClick, micClick + 0.1)
  stage.button.position.y = buttonCentre.y - 0.016 * accent(t, [14.87, micClick, 15.09, 15.22])
  stage.lamp.material.emissive.setHex(0xfb4939)
  stage.lamp.material.emissiveIntensity = 2.3 * record
  stage.video.led.emissiveIntensity = 0
  stage.screen.material = t < playStart ? stage.standby : stage.broadcast.material
  stage.video.glow.color.setHex(0xc8bcdf)
  stage.video.glow.intensity = t < playStart ? 1.02 : 2.2 + 0.24 * Math.sin(t * 29)
  kuroroAtMicrophone(stage, t, voice[2] ?? 0)
  pakuWaits(stage.av.paku, t, voice[6] ?? 0)
  sheeraWaits(stage, t)
  salassaWithPages(stage, t, voice[9] ?? 0)
}

export function recordingRoomFeed(stage: Room, renderer: THREE.WebGLRenderer, t: number) {
  renderer.localClippingEnabled = true
  if (t < playStart) return
  updateRangerBroadcast(stage.broadcast, renderer, 0.42 + t - playStart)
}

export function recordingRoomCamera(camera: THREE.PerspectiveCamera, t: number) {
  camera.up.set(0, 1, 0)
  if (t < 8.71) {
    const room = smoothstep(t, 6.04, 8.71)
    camera.position.set(0.03 + 0.32 * room, 1.69 - 0.32 * room, 2.98 - 0.26 * room)
    camera.lookAt(0.51 + 0.19 * room, 1.05 + 0.043 * room, -0.26)
    return lerp(28, 33, room)
  }
  if (t < 10.38) {
    camera.position.set(1.01, 1.33, 0.27)
    camera.lookAt(-0.52, 1.23, -0.51)
    return 56
  }
  if (t < 12.56) {
    const turn = smoothstep(t, 10.38, 12.56)
    camera.position.set(1.77 - 0.11 * turn, 1.35 - 0.06 * turn, 0.68 + 0.14 * turn)
    camera.lookAt(0.78, 1.25, -0.2)
    return 51
  }
  if (t < 14.24) {
    const listen = smoothstep(t, 12.56, 14.24)
    camera.position.set(1.24 - 0.19 * listen, 1.23 + 0.11 * listen, 1.68 - 0.13 * listen)
    camera.lookAt(0.12, 1.13 + 0.045 * listen, 0.64)
    return lerp(48, 52, listen)
  }
  if (t < 15.13) {
    const mark = smoothstep(t, 14.24, 15.13)
    camera.position.set(0.99 + 0.06 * mark, 1.56 - 0.03 * mark, 0.52 - 0.06 * mark)
    camera.lookAt(1.342, 1.011, -0.156)
    return 54
  }
  if (t < 16.08) {
    camera.position.set(1.18, 1.28, 1.69)
    camera.lookAt(0.14, 1.14, 0.62)
    return 48
  }
  const linger = smoothstep(t, 15.0, 19.82)
  camera.position.set(0.93 + 0.29 * linger, 1.3 + 0.091 * linger, 3.06 - 0.24 * linger)
  camera.lookAt(0.46 + 0.034 * linger, 1.049 + 0.065 * linger, -0.17 - 0.131 * linger)
  return lerp(31, 32, linger)
}
