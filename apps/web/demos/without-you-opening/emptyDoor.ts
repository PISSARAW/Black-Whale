import * as THREE from 'three'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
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
  const ajar = ease(crack, fingers + .23, t)
  const open = ease(face - .47, 15.54, t)
  if (t >= crack) stage.entry.leaf.rotation.y = -.47 * ajar - 1.09 * open
}

function handFirst(t: number, { entry, twins: { kacho } }: ReunionTunnel) {
  const sheltered = arc(t, [crack, fingers - .15, face - .19, 15.45])
  const duck = arc(t, [crack, fingers - .15, 15.55, 16.22])
  kacho.root.position.x -= .026 * sheltered
  const behindLeaf = arc(t, [crack, fingers, face + .04, face + .49])
  kacho.root.position.z -= .14 * duck * (1 - ease(face, 15.83, t)) + .32 * behindLeaf
  kacho.rig.figure.rotation.x += .055 * duck
  kacho.head.rotation.x += .09 * duck
  const head = kacho.head.getWorldPosition(v())
  kacho.rig.figure.position.y += (.73 - head.y) * duck
  settleLegs(kacho, .96 * duck, { spread: .15, trail: -.36 })
  const edge = entry.leaf.localToWorld(v(-.78, -.085, .035))
  edge.x = THREE.MathUtils.lerp(-.327, -.270, ease(fingers, face - .1, t))
  edge.z = -.035 + .05 * ease(fingers, face - .1, t)
  touch(kacho, 0, {
    point: edge,
    amount: .99 * sheltered,
    fingers: v(.96, .19, -.17),
    palm: v(-.12, .24, .97),
    pole: v(-.62, .49, -.26),
    pose: 'book',
  })
  return humanJointSlots(kacho.rig).hands[0]!.getWorldPosition(v())
}

function listen(t: number, { twins: { fugetsu } }: ReunionTunnel) {
  const turns = arc(t, [8.52, 9.89, 10.61, 11.77])
  const notices = ease(fingers, face, t)
  fugetsu.head.rotation.y += .85 * turns
  fugetsu.head.rotation.x += .085 * notices * (1 - ease(face, 15.61, t))
  fugetsu.rig.figure.rotation.z += .021 * ease(fingers + .12, face, t) * (1 - ease(15.64, 16.55, t))
}

function cameraTrack(t: number, camera: THREE.PerspectiveCamera, stage: ReunionTunnel) {
  const givesRoom = ease(start, 7.32, t)
  const settles = ease(7.11, 8.25, t)
  const leans = ease(10.58, fingers, t)
  const reunion = ease(face, 18.46, t)
  const fugetsu = stage.twins.fugetsu.head.getWorldPosition(v())
  const kacho = stage.twins.kacho.head.getWorldPosition(v())
  const at = v(-.37 - .34 * givesRoom + .10 * settles, .56 + .32 * settles, 2.17 + .76 * givesRoom)
  at.addScaledVector(v(-.045, -.015, -.35), leans)
  at.lerp(v(-.59, .93, 2.03), reunion)
  const look = v(.025 + .075 * settles, .65 + .11 * settles - .076 * leans, .71 - .41 * givesRoom)
  look.y += .24 * ease(face - .12, 15.97, t)
  const joined = kacho.lerp(fugetsu, .48).add(v(0, -.13, 0))
  look.lerp(joined, reunion)
  const apparition = arc(t, [face - .13, face + .20, face + .61, face + 1.06])
  const portrait = stage.twins.kacho.head.getWorldPosition(v())
  at.lerp(portrait.clone().add(v(-.23, .055, 1.34)), .82 * apparition)
  look.lerp(portrait.add(v(0, -.073, 0)), .97 * apparition)
  frame(camera, { at, look, fov: 57 - 13 * givesRoom - 3 * leans + 5 * reunion - 12 * apparition })
}

function voiceAt(t: number, cues: MouthAt): MouthAt {
  return (speaker) => {
    const mouth = cues(speaker)
    if (mouth || speaker !== 'fugetsu') return mouth
    const first = arc(t, [call - .035, call + .07, call + .24, call + .39])
    const last = arc(t, [call + .33, call + .46, call + .61, call + .78])
    return [.64 * first + .34 * last, 1 + .16 * first - .17 * last]
  }
}

export function emptyDoor(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = reunionTunnel()
  passageColours(stage)(8)
  const light = emptyDoorLight(stage)
  return (elapsed: number, cues: MouthAt) => {
    const t = start + elapsed
    doorMotion(t, stage)
    poseReunion(t, stage, voiceAt(t, cues))
    const hand = handFirst(t, stage)
    listen(t, stage)
    const greeting = arc(t, [face - .14, face + .14, face + .61, face + 1.15])
    if (greeting > 0) {
      const { kacho } = stage.twins
      const wink = arc(t, [face + .08, face + .22, face + .48, face + .72])
      kacho.head.rotation.y -= .12 * greeting
      kacho.head.rotation.z += .11 * greeting
      animateFace(kacho, {
        t,
        smile: .64 * greeting,
        look: .22,
        details: { eye: .95 - .40 * wink, eyeAsymmetry: .96 * wink, brow: .20, mouthSkew: .13 * greeting },
      })
    }
    light(t, hand)
    cameraTrack(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
