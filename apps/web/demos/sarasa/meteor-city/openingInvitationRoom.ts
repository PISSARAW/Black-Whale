import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import {
  discoveryCamera,
  discoveryFeed,
  playRangerDiscovery,
  prepareRangerDiscovery,
} from './openingRangerDiscovery'
import { accent, hallway, pacePaku } from './openingInvitationMotion'
import { reach } from './openingScreeningDay'
import { softenInvitationNeck } from './openingInvitationNeck'

const { smoothstep, lerp } = THREE.MathUtils
type Voice = readonly (number | undefined)[]
export const streetCut = 5.95
export const dumpCut = 9.25
export const streetArrival = 10.44

export function prepareInvitationRoom() {
  return prepareRangerDiscovery()
}
type InvitationRoom = ReturnType<typeof prepareInvitationRoom>

function isKuroroCloseup(seconds: number) {
  return seconds >= 4.77 && seconds < 6.24
}

function roomMotion(t: number) {
  if (t <= 4.83) return (t / 4.83) * 2.05
  if (t <= 6.35) return lerp(2.05, 3.62, (t - 4.83) / (6.35 - 4.83))
  return lerp(3.62, streetCut, (t - 6.35) / (dumpCut - 6.35))
}

export function playInvitationRoom(stage: InvitationRoom, seconds: number, voices: Voice) {
  const t = roomMotion(seconds)
  const base = 179.94 + Math.min(0.035, t * 0.07)
  playRangerDiscovery(stage, base, [])
  const {
    av: { paku, kuroro, door },
  } = stage
  // Keep the reverse angle on Kuroro clear while Paku crosses toward the door.
  paku.cast.model.root.visible = !isKuroroCloseup(seconds)
  const go = accent(t, [0.32, 0.91, 1.51, 2.12])
  const look = accent(t, [2.78, 3.46, 4.42, 5.31])
  const promise = accent(t, [3.72, 4.15, 4.47, 5.02])
  door.rotation.y = -0.93 - 0.59 * smoothstep(t, 2.87, 5.27)
  const departure = t - 0.83 * (1 - smoothstep(t, 2.64, 5.78))
  if (departure >= 1.71) {
    pacePaku(paku.cast, departure, { route: hallway, glance: look })
    paku.cast.rig.torso.rotation.y += 0.22 * look
    paku.cast.rig.head.rotation.y += 0.13 * look
    paku.cast.rig.head.rotation.z -= 0.085 * promise
    paku.cast.rig.arms[1].rotation.x -= 0.31 * promise
    paku.cast.model.joints.elbows[1].rotation.x -= 0.54 * promise
  } else {
    paku.cast.model.root.rotation.y -= 0.44 * go
    paku.cast.rig.torso.rotation.z -= 0.19 * go
    paku.cast.rig.head.rotation.y -= 0.31 * go
    paku.cast.rig.head.rotation.x += 0.23 * accent(t, [0.63, 0.84, 0.89, 1.2])
    paku.cast.rig.arms[1].rotation.x -= 0.46 * go
    paku.cast.model.joints.elbows[1].rotation.x -= 0.78 * go
  }
  softenInvitationNeck(paku.cast)
  drawExpressionFace(
    paku.face,
    {
      ...EXPRESSION_REST,
      jaw: voices[6] ?? 0,
      eye: 0.9 + 0.2 * go - 0.1 * promise,
      brow: 0.32 * go,
      smile: 0.52 + 0.26 * promise,
      cheekRaise: 0.42,
      gaze: -0.21 * look,
      mouthWidth: 0.17 * go + 0.19 * promise,
    },
    t + 180,
  )
  const affection = accent(t, [1.84, 2.37, 2.75, 3.35])
  const fondness = accent(seconds, [4.57, 5.09, 5.63, 6.37])
  const warning = 0.19 * affection
  const content = smoothstep(t, 4.13, 5.3)
  const { model } = kuroro.cast
  const eyeLine = smoothstep(t, 1.62, 3.15)
  model.root.position.set(1.55 - 0.17 * affection, 0, 0.32 - 0.66 * affection)
  model.root.rotation.y = -2.85 + 0.9 * eyeLine + 0.82 * smoothstep(t, 3.12, 4.49)
  model.animate(t + 180, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.2 * affection - 0.07 * content
      rig.torso.rotation.y -= 0.26 * warning
      rig.arms[0].rotation.set(-0.19 - 0.91 * affection, 0.27, -0.18 - 0.22 * affection)
      model.joints.elbows[0].rotation.x = -0.36 - 1.14 * warning
      rig.arms[1].rotation.x -= 0.88 * affection
      model.joints.elbows[1].rotation.x -= 0.47 * affection
      rig.head.rotation.x -= 0.11 * warning + 0.18 * content
      rig.head.rotation.y -= 0.12 * eyeLine + 0.2 * warning
      rig.head.rotation.z += 0.12 * content
    },
  })
  settleOn(model.root, model.joints.feet)
  const touch = accent(t, [2.03, 2.45, 2.65, 3.04])
  if (touch > 0)
    reach(kuroro.cast, {
      side: 0,
      weight: touch,
      point: paku.cast.rig.arms[1].localToWorld(new THREE.Vector3(0.055, -0.035, 0.015)),
    })
  softenInvitationNeck(kuroro.cast)
  drawExpressionFace(
    kuroro.face,
    {
      ...EXPRESSION_REST,
      jaw: voices[2] ?? 0,
      eye: 0.83 + 0.23 * warning - 0.1 * content - 0.28 * fondness,
      brow: 0.3 * warning,
      cheekRaise: 0.36 * content + 0.59 * fondness,
      smile: Math.min(1, 0.18 + 0.59 * affection + 0.42 * content + 0.56 * fondness),
      mouthWidth: 0.44 * fondness,
      mouthPress: 0.13 * warning,
      gaze: -0.21 * eyeLine,
    },
    t + 180,
  )
}

export function invitationRoomCamera(
  camera: THREE.PerspectiveCamera,
  stage: InvitationRoom,
  seconds: number,
) {
  const t = roomMotion(seconds)
  if (isKuroroCloseup(seconds)) {
    const head = stage.av.kuroro.cast.rig.head.getWorldPosition(new THREE.Vector3())
    const drift = smoothstep(seconds, 4.77, 6.24)
    camera.position.set(head.x - 0.87 + 0.05 * drift, head.y + 0.06, head.z - 0.9 + 0.1 * drift)
    camera.lookAt(head.x + 0.005, head.y - 0.015, head.z)
    return lerp(59, 63, drift)
  }
  if (t < 0.45) return discoveryCamera(camera, stage, 179.96)
  if (t < 1.93) {
    const lift = smoothstep(t, 0.45, 1.93)
    camera.position.set(1.38 - 0.23 * lift, 1.36 + 0.034 * lift, -0.21 + 0.22 * lift)
    camera.lookAt(1.06 - 0.17 * lift, 1.26 - 0.035 * lift, -0.91 + 0.1 * lift)
    return lerp(38, 35, lift)
  }
  if (t < 3.62) {
    const turn = smoothstep(t, 1.93, 3.62)
    camera.position.set(-0.74 - 0.29 * turn, 1.36, 1.73 - 0.14 * turn)
    camera.lookAt(0.63 - 0.41 * turn, 1.04, -0.11)
    return 32
  }
  if (t < 4.77) {
    const turn = smoothstep(t, 3.62, 4.77)
    camera.position.set(-0.02 - 0.35 * turn, 1.32 + 0.06 * turn, 1.35 + 0.6 * turn)
    camera.lookAt(-0.82 - 0.68 * turn, 1.16 + 0.069 * turn, 0.21 + 0.9 * turn)
    return lerp(35, 44, turn)
  }
  const approach = smoothstep(t, 4.77, streetCut)
  camera.position.set(-0.67 - 0.78 * approach, 1.5 - 0.13 * approach, 0.39 + 0.76 * approach)
  camera.lookAt(-1.75 - 0.23 * approach, 0.94, 1.67 + 1.65 * approach)
  return lerp(32, 36, approach)
}

export function invitationRoomFeed(
  stage: InvitationRoom,
  renderer: THREE.WebGLRenderer,
  t: number,
) {
  discoveryFeed(stage, renderer, 179.94 + t)
}
