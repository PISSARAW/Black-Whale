import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { preparePlayback, playPlayback, playbackCamera, playbackSceneAt } from './openingPlayback'
import { prepareRangerBroadcast, updateRangerBroadcast } from './openingRangerBroadcast'
import { playVideoRoom } from './openingVideoRoom'
import { placeKuroroFoot } from './kuroroFootPlacement'

const { lerp, smoothstep } = THREE.MathUtils
const roomCut = 0.42
type Voice = readonly (number | undefined)[]

export function prepareRangerDiscovery() {
  const playback = preparePlayback()
  const { av } = playback.video
  const screen = av.room.getObjectByName('av-crt-screen') as THREE.Mesh
  screen.parent!.rotation.y = -2.01
  const broadcast = prepareRangerBroadcast(screen)
  return { playback, broadcast, av }
}
type Discovery = ReturnType<typeof prepareRangerDiscovery>

function pulse(t: number, cuts: readonly [number, number, number, number]) {
  const [a, b, c, d] = cuts
  return smoothstep(t, a, b) * (1 - smoothstep(t, c, d))
}

function draw(
  actor: Discovery['av']['paku'],
  t: number,
  expression: Partial<typeof EXPRESSION_REST>,
) {
  drawExpressionFace(actor.face, { ...EXPRESSION_REST, ...expression }, t + 160)
}

interface HandAction {
  side: number
  target: THREE.Vector3
  weight: number
  fingers: HumanHandPose
}

function playHand(cast: CastModel, action: HandAction) {
  const { side, target, weight, fingers } = action
  const { model, rig } = cast
  const hand = model.joints.hands[side]
  const arm = { root: rig.arms[side], hinge: model.joints.elbows[side], end: hand }
  reachHumanLimb(arm, target, { weight, reference: arm.root.quaternion.clone() })
  humanHandRig(hand)?.pose(fingers, weight)
}

function softenBlink(time: number, marks: readonly number[]) {
  return (
    1 -
    0.92 *
      Math.max(...marks.map((mark) => pulse(time, [mark - 0.09, mark, mark + 0.02, mark + 0.13])))
  )
}

function pakuFootwork(cast: CastModel, t: number, lean: number) {
  const step = smoothstep(t, 1.94, 2.64)
  const gather = smoothstep(t, 3.4, 4.07)
  cast.model.root.position.set(
    0.88 + 0.155 * step + 0.035 * gather + 0.033 * lean,
    0,
    -0.99 + 0.09 * step,
  )
  settleOn(cast.model.root, cast.model.joints.feet)
  cast.model.root.position.y -= 0.022 * lean
  for (const [side, phase] of [gather, step].entries()) {
    const yaw = 1.13 - 0.62 * phase
    const site = new THREE.Vector3(side ? 0.085 : -0.085, 0.047, 0.018)
    site.applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw)
    site.x += 0.88 + 0.19 * phase
    site.z += -0.99 + 0.09 * phase
    site.y += 0.065 * Math.sin(Math.PI * phase)
    placeKuroroFoot(cast, { point: site, yaw, pitch: 0.14 * Math.sin(2 * Math.PI * phase) }, side)
  }
}

function playPaku(stage: Discovery, t: number, jaw: number) {
  const { paku } = stage.av
  const { cast } = paku
  const { model } = cast
  const recognition = pulse(t, [1.73, 2.17, 2.6, 3.49])
  const gasp = pulse(t, [0.49, 0.97, 1.94, 2.68])
  const thrill = pulse(t, [2.68, 3.19, 3.63, 5.57])
  const lost = pulse(t, [7.73, 8.44, 9.59, 10.74])
  const wantsIt = pulse(t, [11.88, 12.36, 13.0, 13.67])
  const singledOut = pulse(t, [16.01, 16.83, 18.39, 19.12])
  const joy = smoothstep(t, 18.32, 19.47)
  const backToScreen = smoothstep(t, 19.27, 19.96)
  const toKuroro =
    pulse(t, [3.39, 4.1, 5.94, 7.32]) + smoothstep(t, 8.49, 9.1) - 0.62 * backToScreen
  const breath = pulse(t, [1.9, 2.16, 2.28, 2.55]) + 0.7 * pulse(t, [13.3, 13.64, 13.83, 14.16])
  const lean = 0.56 * recognition + 0.56 * thrill - 0.68 * singledOut
  const nod = pulse(t, [19.1, 19.27, 19.33, 19.62])
  const release = pulse(t, [19.25, 19.48, 19.67, 19.94])
  model.root.rotation.y = 1.13 - 0.7 * toKuroro + 0.09 * thrill + 0.53 * gasp
  model.animate(160 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.26 * lean - 0.085 * breath + 0.125 * wantsIt - 0.14 * gasp
      rig.figure.rotation.z -= 0.16 * thrill - 0.07 * singledOut
      rig.torso.rotation.y += 0.34 * thrill - 0.21 * singledOut + 0.27 * gasp
      rig.torso.rotation.x -= 0.11 * wantsIt + 0.08 * breath
      rig.head.rotation.y += 0.21 * thrill - 0.27 * toKuroro + 0.26 * backToScreen + 0.82 * gasp
      rig.head.rotation.x += -0.23 * recognition + 0.17 * lost - 0.17 * wantsIt + 0.23 * nod
      rig.head.rotation.z += 0.14 * lost + 0.18 * wantsIt - 0.16 * joy
      rig.arms[0].rotation.set(-0.2 - 0.39 * thrill - 0.34 * gasp, 0.17, -0.18 - 0.18 * breath)
      model.joints.elbows[0].rotation.x = -0.35 - 0.67 * thrill - 0.47 * gasp
      rig.arms[1].rotation.set(
        -0.2 - 0.23 * singledOut - 0.22 * wantsIt,
        -0.16,
        0.17 + 0.18 * breath,
      )
      model.joints.elbows[1].rotation.x = -0.36 - 0.63 * singledOut - 0.39 * wantsIt
    },
  })
  pakuFootwork(cast, t, lean)
  playHand(cast, {
    side: 0,
    target: new THREE.Vector3(1.43, 1.09, -0.82),
    weight: thrill * 0.84,
    fingers: 'point',
  })
  const heldAtChest = 0.95 * Math.max(wantsIt, singledOut) * (1 - 0.46 * joy)
  const chest = model.root.localToWorld(new THREE.Vector3(0.075, 1.0, 0.16))
  playHand(cast, { side: 1, target: chest, weight: heldAtChest, fingers: 'relaxed' })
  for (const side of [0, 1]) {
    const lifted = model.root.localToWorld(new THREE.Vector3(side ? 0.2 : -0.22, 1.1, 0.24))
    playHand(cast, { side, target: lifted, weight: 0.78 * gasp, fingers: 'guard' })
  }
  draw(paku, t, {
    jaw: Math.max(jaw, 0.89 * gasp + 0.15 * breath + 0.22 * release),
    eye:
      (0.83 + 0.43 * gasp + 0.41 * recognition + 0.24 * singledOut + 0.15 * wantsIt - 0.11 * joy) *
      softenBlink(t, [1.81, 3.71, 6.11, 8.57, 11.83, 13.43, 15.71, 18.97]),
    eyeAsymmetry: 0.15 * lost - 0.1 * joy,
    brow: 0.5 * gasp + 0.64 * recognition + 0.29 * thrill - 0.45 * lost + 0.53 * singledOut,
    browAsymmetry: 0.31 * lost + 0.15 * wantsIt,
    gazeY: 0.22 * recognition - 0.33 * lost - 0.28 * singledOut + 0.21 * joy,
    gaze: 0.32 * backToScreen + 0.16 * toKuroro - 0.48 * gasp,
    smile: 0.74 * thrill - 0.13 * lost + 0.19 * wantsIt + 0.67 * joy,
    cheekRaise: 0.44 * thrill + 0.52 * joy,
    mouthSkew: 0.18 * joy - 0.12 * lost,
    mouthWidth: 0.38 * gasp + 0.26 * thrill + 0.26 * joy + 0.12 * release - 0.14 * wantsIt,
    mouthPress: 0.24 * singledOut * (1 - joy),
  })
}

function kuroroSteps(cast: CastModel, t: number, hesitation: number) {
  const travel = smoothstep(t, 9.53, 11.3)
  const x = lerp(1.62, 1.55, travel)
  cast.model.root.position.set(x, 0, lerp(-0.43, 0.32, travel))
  settleOn(cast.model.root, cast.model.joints.feet)
  cast.model.root.position.y -= 0.025 * hesitation
  for (const [side, takeoff, land] of [
    [0, 9.42, 10.13],
    [1, 10.28, 11.21],
  ]) {
    const phase = smoothstep(t, takeoff, land)
    const yaw = lerp(1.7, 3.32, phase)
    const point = new THREE.Vector3(side ? 0.087 : -0.087, 0.048, 0.035)
    point.applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw)
    point.x += lerp(1.62, 1.55, phase)
    point.z += lerp(-0.43, side ? 0.38 : 0.24, phase)
    point.y += 0.072 * Math.sin(Math.PI * phase)
    placeKuroroFoot(cast, { point, yaw, pitch: 0.1 * Math.sin(2 * Math.PI * phase) }, side)
  }
}

function playKuroro(stage: Discovery, t: number, jaw: number) {
  const { kuroro } = stage.av
  const { cast } = kuroro
  const { model } = cast
  const herDelight = pulse(t, [3.16, 3.75, 4.25, 5.76])
  const satisfied = pulse(t, [0.56, 1.01, 2.01, 2.76])
  const explain = pulse(t, [4.25, 4.89, 6.25, 7.41])
  const hesitation = pulse(t, [9.44, 10.2, 11.35, 11.96])
  const idea = pulse(t, [11.63, 12.22, 12.98, 13.73])
  const herAnswer = pulse(t, [14.0, 14.66, 15.25, 16.11])
  const offer = pulse(t, [15.52, 16.29, 17.73, 19.36])
  const writing = pulse(t, [13.54, 14.04, 14.64, 15.14])
  const lips = pulse(t, [14.94, 15.4, 16.19, 16.82])
  const trust = smoothstep(t, 16.69, 19.12)
  const turn = smoothstep(t, 8.61, 11.11)
  const glance = pulse(t, [3.4, 4.13, 6.51, 7.55])
  const nod = pulse(t, [15.47, 15.72, 15.83, 16.13])
  model.root.rotation.y = 1.7 + 1.74 * turn + 0.36 * glance + 0.33 * satisfied
  model.animate(160 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.1 * explain + 0.14 * hesitation + 0.09 * offer
      rig.torso.rotation.y += 0.34 * offer - 0.34 * idea - 0.2 * hesitation + 0.17 * satisfied
      rig.torso.rotation.z += 0.16 * hesitation - 0.08 * trust
      rig.head.rotation.x += 0.15 * explain + 0.33 * hesitation - 0.29 * idea + 0.24 * nod
      rig.head.rotation.y += 1.1 * glance + 0.14 * turn - 0.35 * hesitation + 0.69 * satisfied
      rig.head.rotation.z += 0.11 * herDelight - 0.15 * herAnswer - 0.13 * trust
      rig.arms[1].rotation.set(-0.27 - 0.36 * explain - 0.25 * idea, -0.18, 0.14 + 0.09 * idea)
      model.joints.elbows[1].rotation.x = -0.3 - 0.76 * explain - 0.49 * idea
      rig.arms[0].rotation.set(-0.19 - 0.21 * hesitation - 0.32 * offer, 0.15, -0.16 - 0.11 * offer)
      model.joints.elbows[0].rotation.x = -0.34 - 0.63 * hesitation - 0.7 * offer
    },
  })
  kuroroSteps(cast, t, hesitation)
  playHand(cast, {
    side: 1,
    target: new THREE.Vector3(1.42, 1.0, 0.005),
    weight: 0.78 * idea,
    fingers: 'guard',
  })
  const offerHand = model.root.localToWorld(new THREE.Vector3(-0.24, 0.99, 0.32))
  playHand(cast, { side: 0, target: offerHand, weight: 0.74 * offer, fingers: 'relaxed' })
  const writingHand = model.root.localToWorld(
    new THREE.Vector3(0.23 + 0.055 * Math.sin((t - 13.54) * 13.4), 1.01, 0.32),
  )
  playHand(cast, { side: 1, target: writingHand, weight: 0.82 * writing, fingers: 'fist' })
  const mouth = cast.rig.head.localToWorld(new THREE.Vector3(-0.07, -0.14, 0.21))
  playHand(cast, { side: 0, target: mouth, weight: 0.81 * lips, fingers: 'point' })
  draw(kuroro, t, {
    jaw,
    eye:
      (0.86 + 0.1 * herDelight - 0.28 * hesitation + 0.31 * idea - 0.07 * trust) *
      softenBlink(t, [2.65, 5.08, 7.88, 10.13, 11.72, 14.96, 17.02]),
    brow: 0.24 * herDelight - 0.22 * hesitation + 0.49 * idea + 0.21 * offer,
    browAsymmetry: 0.21 * hesitation - 0.13 * offer,
    gazeY: -0.51 * hesitation + 0.34 * idea,
    gaze: 0.26 * herDelight - 0.28 * hesitation + 0.18 * idea - 0.43 * satisfied,
    smile:
      0.14 +
      0.72 * satisfied +
      0.28 * herDelight -
      0.2 * hesitation +
      0.39 * herAnswer +
      0.38 * trust,
    mouthWidth: 0.3 * satisfied,
    cheekRaise: 0.37 * satisfied + 0.27 * trust + 0.18 * herDelight,
    mouthPress: 0.48 * hesitation * (1 - Math.min(1, jaw * 4)),
    mouthSkew: 0.18 * trust,
  })
}

export function playRangerDiscovery(stage: Discovery, t: number, voice: Voice) {
  const local = t - 160
  if (local < roomCut) {
    playPlayback(stage.playback, 159.96 + local * 0.32, voice)
    return
  }
  const { video } = stage.playback
  playVideoRoom(video, 153.41, [])
  video.overlay.visible = false
  stage.av.door.rotation.y = -0.93
  const signal = smoothstep(local, 0.47, 0.9)
  video.glow.color
    .setHex(0xa6c3ef)
    .lerp(new THREE.Color(0xf1a9cc), 0.57 * pulse(local, [1.15, 1.52, 4, 7]))
  video.glow.intensity = signal * (4.6 + 0.39 * Math.sin(local * 29))
  playKuroro(stage, local, voice[2] ?? 0)
  playPaku(stage, local, voice[6] ?? 0)
}

export function discoveryCamera(camera: THREE.PerspectiveCamera, stage: Discovery, t: number) {
  const s = t - 160
  if (s < roomCut) return playbackCamera(camera, stage.playback, 159.96 + s * 0.32)
  if (s < 2.18) {
    const pull = smoothstep(s, roomCut, 2.18)
    camera.position.set(1.74 - 0.4 * pull, 1.192 + 0.168 * pull, -0.49 - 2.22 * pull)
    camera.lookAt(lerp(2.186, 1.5, pull), lerp(1.163, 1.23, pull), lerp(-0.486, -0.66, pull))
    return lerp(23, 26, pull)
  }
  if (s < 6.92) {
    const orbit = smoothstep(s, 2.18, 6.92)
    camera.position.set(2.25 + 0.085 * orbit, 1.29 + 0.085 * orbit, -1.65 + 0.11 * orbit)
    camera.lookAt(1.24 + 0.16 * orbit, 1.2 + 0.025 * orbit, -0.46 - 0.055 * orbit)
    return lerp(34, 36, orbit)
  }
  if (s < 8.18) {
    camera.position.set(1.62, 1.22, -0.89)
    camera.lookAt(2.19, 1.15, -0.49)
    return 27
  }
  if (s < 9.78 || s >= 17.91) {
    const held = smoothstep(s, 17.91, 19.9)
    camera.position.set(1.48 - 0.12 * held, 1.34 + 0.029 * held, -0.14 - 0.067 * held)
    camera.lookAt(1.055 + 0.015 * held, 1.2 + 0.075 * held, -0.91)
    return lerp(35, 38, held)
  }
  if (s < 12.12) {
    const push = smoothstep(s, 9.78, 12.12)
    camera.position.set(0.3 + 0.043 * push, 1.29 + 0.087 * push, -1.07 + 0.57 * push)
    camera.lookAt(1.58, 1.18 + 0.11 * push, -0.16 + 0.38 * push)
    return lerp(36, 46, push)
  }
  if (s < 13.58) {
    const breath = smoothstep(s, 12.12, 13.58)
    camera.position.set(0.63 + 0.12 * breath, 1.37, 0.24 - 0.11 * breath)
    camera.lookAt(1.07, 1.25 + 0.029 * breath, -0.91)
    return lerp(42, 47, breath)
  }
  if (s < 16.83) {
    const closer = smoothstep(s, 13.58, 16.83)
    camera.position.set(0.39 + 0.13 * closer, 1.29 + 0.08 * closer, -0.3 - 0.04 * closer)
    camera.lookAt(1.52, 1.19 + 0.035 * closer, 0.3)
    return lerp(35, 40, closer)
  }
  const offer = smoothstep(s, 15.78, 18.42)
  camera.position.set(0.33 + 0.14 * offer, 1.3 + 0.08 * offer, -0.23 - 0.07 * offer)
  camera.lookAt(1.55, 1.21 + 0.045 * offer, 0.29)
  return lerp(41, 49, offer)
}

export function discoverySceneAt(stage: Discovery, t: number) {
  return t - 160 < roomCut ? playbackSceneAt(stage.playback, t - 0.04) : stage.av.scene
}

export function discoveryFeed(stage: Discovery, renderer: THREE.WebGLRenderer, t: number) {
  if (t - 160 >= roomCut) updateRangerBroadcast(stage.broadcast, renderer, t - 160)
}
