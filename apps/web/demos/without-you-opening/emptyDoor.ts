import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face as animateFace } from './cast'
import { emptyDoorLight } from './emptyDoorLight'
import { call, crack, face, fingers, start } from './emptyDoorScore.json'
import { frame, v } from './escapeCamera'
import { passageColours } from './escapeReturnStaging'
import { arc, type MouthAt } from './passage'
import { poseReunion, settleLegs } from './reunionActing'
import { poseTunnelDoor, reunionTunnel, type ReunionTunnel } from './reunionTunnel'
import { touch } from './wormMotion'

function doorMotion(t: number, stage: ReunionTunnel) {
  poseTunnelDoor(t, stage)
  const ajar = ease(crack, fingers + 0.23, t)
  const open = ease(face - 0.47, 15.54, t)
  if (t >= crack) stage.entry.leaf.rotation.y = -0.47 * ajar - 1.09 * open
}

function handFirst(t: number, { entry, twins: { kacho } }: ReunionTunnel) {
  const sheltered = arc(t, [crack, fingers - 0.15, face - 0.19, 15.45])
  const duck = arc(t, [crack, fingers - 0.15, 15.55, 16.22])
  kacho.root.position.x -= 0.026 * sheltered
  const behindLeaf = arc(t, [crack, fingers, face + 0.04, face + 0.49])
  kacho.root.position.z -= 0.14 * duck * (1 - ease(face, 15.83, t)) + 0.32 * behindLeaf
  kacho.rig.figure.rotation.x += 0.055 * duck
  kacho.head.rotation.x += 0.09 * duck
  const head = kacho.head.getWorldPosition(v())
  kacho.rig.figure.position.y += (0.73 - head.y) * duck
  settleLegs(kacho, 0.96 * duck, { spread: 0.15, trail: -0.36 })
  const edge = entry.leaf.localToWorld(v(-0.78, -0.085, 0.035))
  edge.x = THREE.MathUtils.lerp(-0.327, -0.27, ease(fingers, face - 0.1, t))
  edge.z = -0.035 + 0.05 * ease(fingers, face - 0.1, t)
  touch(kacho, 0, {
    point: edge,
    amount: 0.99 * sheltered,
    fingers: v(0.96, 0.19, -0.17),
    palm: v(-0.12, 0.24, 0.97),
    pole: v(-0.62, 0.49, -0.26),
    pose: 'book',
  })
  return humanJointSlots(kacho.rig).hands[0]!.getWorldPosition(v())
}

function listen(t: number, { twins: { fugetsu } }: ReunionTunnel) {
  const turns = arc(t, [8.52, 9.89, 10.61, 11.77])
  const notices = ease(fingers, face, t)
  fugetsu.head.rotation.y += 0.85 * turns
  fugetsu.head.rotation.x += 0.085 * notices * (1 - ease(face, 15.61, t))
  fugetsu.rig.figure.rotation.z +=
    0.021 * ease(fingers + 0.12, face, t) * (1 - ease(15.64, 16.55, t))
}

function cameraTrack(t: number, camera: THREE.PerspectiveCamera, stage: ReunionTunnel) {
  const givesRoom = ease(start, 7.32, t)
  const settles = ease(7.11, 8.25, t)
  const leans = ease(10.58, fingers, t)
  const reunion = ease(face, 18.46, t)
  const fugetsu = stage.twins.fugetsu.head.getWorldPosition(v())
  const kacho = stage.twins.kacho.head.getWorldPosition(v())
  const at = v(
    -0.37 - 0.34 * givesRoom + 0.1 * settles,
    0.56 + 0.32 * settles,
    2.17 + 0.76 * givesRoom,
  )
  at.addScaledVector(v(-0.045, -0.015, -0.35), leans)
  at.lerp(v(-0.59, 0.93, 2.03), reunion)
  const look = v(
    0.025 + 0.075 * settles,
    0.65 + 0.11 * settles - 0.076 * leans,
    0.71 - 0.41 * givesRoom,
  )
  look.y += 0.24 * ease(face - 0.12, 15.97, t)
  const joined = kacho.lerp(fugetsu, 0.48).add(v(0, -0.13, 0))
  look.lerp(joined, reunion)
  const apparition = arc(t, [face - 0.13, face + 0.2, face + 0.61, face + 1.06])
  const portrait = stage.twins.kacho.head.getWorldPosition(v())
  at.lerp(portrait.clone().add(v(-0.23, 0.055, 1.34)), 0.82 * apparition)
  look.lerp(portrait.add(v(0, -0.073, 0)), 0.97 * apparition)
  frame(camera, { at, look, fov: 57 - 13 * givesRoom - 3 * leans + 5 * reunion - 12 * apparition })
}

function voiceAt(t: number, cues: MouthAt): MouthAt {
  return (speaker) => {
    const mouth = cues(speaker)
    if (mouth || speaker !== 'fugetsu') return mouth
    const first = arc(t, [call - 0.035, call + 0.07, call + 0.24, call + 0.39])
    const last = arc(t, [call + 0.33, call + 0.46, call + 0.61, call + 0.78])
    return [0.64 * first + 0.34 * last, 1 + 0.16 * first - 0.17 * last]
  }
}

export function emptyDoor(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = reunionTunnel()
  passageColours(stage)(8)
  const light = emptyDoorLight(stage)
  return (elapsed: number, cues: MouthAt) => {
    const t = start + elapsed
    doorMotion(t, stage)
    poseReunion(t, stage, { mouthAt: voiceAt(t, cues) })
    const hand = handFirst(t, stage)
    listen(t, stage)
    const greeting = arc(t, [face - 0.14, face + 0.14, face + 0.61, face + 1.15])
    if (greeting > 0) {
      const { kacho } = stage.twins
      const wink = arc(t, [face + 0.08, face + 0.22, face + 0.48, face + 0.72])
      kacho.head.rotation.y -= 0.12 * greeting
      kacho.head.rotation.z += 0.11 * greeting
      animateFace(kacho, {
        t,
        smile: 0.64 * greeting,
        look: 0.22,
        details: {
          eye: 0.95 - 0.4 * wink,
          eyeAsymmetry: 0.96 * wink,
          brow: 0.2,
          mouthSkew: 0.13 * greeting,
        },
      })
    }
    light(t, hand)
    cameraTrack(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
