import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { playReveal, revealCamera } from './openingReveal'
import { animateKuroroRun, kuroroPathAt } from './kuroroRun'
import { crossedBlows, tableauCamera, tableauImpact, tableauStart } from './openingFightTableau'
import { plantFightFeet } from './openingFightFootwork'

const { clamp, lerp, smoothstep } = THREE.MathUtils
export const confrontationLanding = 42.96
const jump = { windup: 40.62, launch: 41.55, land: confrontationLanding }
const exchange = { show: 45.38, grip: 46.13, release: 46.34 }
const fight = { start: 53.4, firstHit: 54.04, reply: 54.88, runCut: 57.03 }
export const panoramaCut = 58.33
export const engineCut = 59.7
const sharlHit = 40.36
const landing = new THREE.Vector3(-1.55, 0, -0.78)
const handoff = new THREE.Vector3(-0.49, 1.03, -0.51)
const glance = new THREE.Vector3()
const cameraTarget = new THREE.Vector3()

type Reveal = Parameters<typeof playReveal>[0]
type Face = ReturnType<typeof createExpressionFace>
type Voice = readonly (number | undefined)[]
interface Performer {
  cast: CastModel
  face: Face
}

interface Confrontation {
  franklin: Performer
  sharl: Performer
  kuroro: Performer
  reveal: Reveal
  cassette: THREE.Object3D
  grip: (palm: THREE.Object3D) => void
}

function beat(t: number, marks: [number, number, number, number]) {
  const [start, peak, release, end] = marks
  return smoothstep(t, start, peak) * (1 - smoothstep(t, release, end))
}

function speak(face: Face, t: number, expression: Partial<typeof EXPRESSION_REST>) {
  const blink = Math.max(0, 1 - Math.abs(((t + (expression.gaze ?? 0)) % 3.17) - 1.7) / 0.1)
  drawExpressionFace(
    face,
    { ...EXPRESSION_REST, ...expression, eye: (expression.eye ?? 0.94) * (1 - blink * 0.93) },
    t,
  )
}

function playUvo(reveal: Reveal, t: number, jaw: number) {
  if (t <= jump.windup) {
    playReveal(reveal, Math.min(t, 40), jaw)
    return
  }
  playReveal(reveal, 40, 0)
  const { model, rig } = reveal.actor
  const take = smoothstep(t, jump.windup, 40.94)
  const pose = [
    rig.figure,
    rig.torso,
    rig.head,
    ...rig.arms,
    ...rig.legs,
    ...rig.knees,
    ...model.joints.feet,
    ...model.joints.elbows,
  ]
  const previous = take < 1 ? pose.map((part) => part.quaternion.clone()) : []
  const coil = beat(t, [jump.windup, 41.36, 41.39, jump.launch])
  const flight = clamp((t - jump.launch) / (jump.land - jump.launch), 0, 1)
  const gather = beat(t, [jump.launch, 42.07, 42.32, 42.89])
  const push = beat(t, [41.39, jump.launch, 41.64, 41.93])
  const hit = beat(t, [42.82, 43.06, 43.16, 43.58])
  const confront = smoothstep(t, 43.35, 44.34)
  const argument = beat(t, [49.3, 50.07, 50.91, 51.5])
  const start = model.root.position.clone()
  model.root.position.lerpVectors(start, landing, flight)
  const elevation = model.root.position.y + 12.8 * flight * (1 - flight)
  model.root.rotation.y = lerp(0.94, 1.6, smoothstep(t, 40.72, 42.08)) - 0.35 * confront
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.32 * coil + 0.23 * push + 0.28 * gather + 0.43 * hit
      rig.legs[0].rotation.x += -0.52 * coil - 1.22 * gather - 0.73 * hit
      rig.legs[1].rotation.x += -0.36 * coil - 0.18 * gather - 0.58 * hit
      rig.knees[0].rotation.x += 0.92 * coil + 1.27 * gather + 1.11 * hit
      rig.knees[1].rotation.x += 0.83 * coil + 0.84 * gather + 0.94 * hit
      rig.arms[0].rotation.x += 0.55 * coil - 1.39 * gather - 0.45 * hit - 0.84 * argument
      rig.arms[1].rotation.x += 0.46 * coil + 0.38 * gather - 0.76 * push - 0.53 * hit
      rig.arms[0].rotation.z -= 0.49 * hit + 0.24 * argument
      rig.arms[1].rotation.z += 0.53 * hit + 0.21 * confront
      model.joints.elbows[0].rotation.x -= 0.68 * argument + 0.39 * gather
      rig.head.rotation.x += 0.26 * coil + 0.14 * gather - 0.17 * confront
      rig.head.rotation.y -= 0.18 * confront
    },
  })
  previous.forEach((rotation, index) => pose[index].quaternion.slerp(rotation, 1 - take))
  model.root.position.y = 0
  settleOn(model.root, model.joints.feet)
  model.root.position.y = lerp(elevation, model.root.position.y + elevation, take)
  speak(reveal.face, t, { jaw, brow: 0.44 + 0.28 * argument, gazeY: -0.15 - 0.25 * coil })
}

function playFranklin({ cast: { model }, face }: Performer, t: number, jaw: number) {
  const square = smoothstep(t, 41.34, 43.64)
  const brace = beat(t, [42.46, 42.87, 43.06, 43.87])
  const cover = beat(t, [44.14, 44.9, 47.15, 47.86])
  const hand = beat(t, [exchange.show, 45.9, exchange.release, 46.72])
  const reply = beat(t, [51.19, 51.51, 52.51, 53.55])
  const plant = beat(t, [43.1, 43.35, 43.49, 43.78])
  const close = smoothstep(t, 43.06, 43.78)
  model.root.position.set(-0.1 - 0.52 * close, 0, -0.14 - 0.03 * close)
  model.root.rotation.y = lerp(-0.58, -1.32, square) - 0.28 * cover
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.18 * brace + 0.13 * reply
      rig.torso.rotation.y += 0.38 * hand + 0.22 * cover
      rig.legs[0].rotation.x -= 0.57 * plant + 0.21 * brace
      rig.legs[1].rotation.x -= 0.31 * brace
      rig.knees[0].rotation.x += 0.9 * plant + 0.33 * brace
      rig.knees[1].rotation.x += 0.49 * brace
      rig.arms[0].rotation.set(
        -0.89 + 0.48 * square - 0.26 * hand,
        -0.1 - 0.74 * hand,
        0.36 * (1 - square) + 0.59 * hand,
      )
      model.joints.elbows[0].rotation.x = -1.04 + 0.6 * square - 0.72 * hand
      rig.arms[1].rotation.x -= 0.34 + 0.44 * brace + 0.57 * cover + 0.39 * reply
      rig.arms[1].rotation.z += 0.21 + 0.45 * cover + 0.24 * reply
      model.joints.elbows[1].rotation.x -= 0.65 * cover + 0.54 * reply
      rig.head.rotation.x -= 0.33 * (1 - square) - 0.12 * brace
      rig.head.rotation.y += 0.78 * hand + 0.21 * reply
    },
  })
  settleOn(model.root, model.joints.feet)
  speak(face, t, { jaw, brow: 0.35 + 0.25 * brace, gaze: 0.56 * hand, mouthPress: 0.36 * square })
}

function playSharl({ cast: { model }, face }: Performer, t: number, jaw: number) {
  const give = smoothstep(t, 42.37, 43.48)
  const alarm = beat(t, [40.22, sharlHit, 40.59, 41.08])
  const knock = smoothstep(t, sharlHit, 40.77)
  const spill = beat(t, [sharlHit, 40.68, 43.24, 45.05])
  const air = Math.sin(Math.PI * smoothstep(t, sharlHit, 40.81))
  const follow = smoothstep(t, 47.15, 47.98)
  const lean = beat(t, [47.12, 47.48, 47.66, 48.32])
  model.root.position.set(-0.61 + 0.79 * knock - 0.15 * give, 0, -0.55 - 1.48 * knock)
  model.root.rotation.y = lerp(-0.42, -1.03, knock) - 0.39 * follow
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x -= 1.06 * spill
      rig.figure.rotation.z += 0.22 * spill
      rig.arms[0].rotation.x -= 0.81 * alarm + 0.78 * spill
      rig.arms[1].rotation.x -= 1.06 * alarm
      rig.arms[1].rotation.z += 0.55 * alarm
      model.joints.elbows[0].rotation.x -= 0.61 * alarm
      rig.head.rotation.x += -0.46 * (1 - give) + 0.23 * alarm
      rig.legs[0].rotation.x += 0.39 * air
      rig.legs[1].rotation.x += 0.46 * spill - 0.27 * air
      rig.knees[0].rotation.x += 0.49 * spill
      rig.knees[1].rotation.x += 0.65 * spill
      rig.head.rotation.y -= 0.72 * alarm + 0.71 * follow
      rig.torso.rotation.x += 0.12 * lean - 0.19 * alarm
      rig.torso.rotation.y -= 0.48 * follow
      rig.torso.rotation.z += 0.1 * lean
    },
  })
  settleOn(model.root, model.joints.feet)
  model.root.position.y += 0.2 * air - 0.18 * spill
  speak(face, t, { jaw, eye: 0.96 + 0.33 * alarm, gaze: -0.41 * give - 0.28 * lean })
}

function approachCassette({ model }: CastModel, t: number) {
  const approach = smoothstep(t, 44.53, 45.92)
  const first = beat(t, [44.5, 44.76, 44.86, 45.17])
  const second = beat(t, [45.08, 45.39, 45.5, 45.91])
  const reach = beat(t, [45.45, 46.05, 46.27, 46.59])
  model.root.position.set(1.18 - 1.14 * approach, 0, -0.27 - 0.32 * approach)
  model.root.rotation.y = lerp(-0.83, -1.48, approach)
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.13 * reach
      rig.legs[0].rotation.x -= 0.5 * first - 0.16 * second
      rig.legs[1].rotation.x -= 0.48 * second - 0.14 * first
      rig.knees[0].rotation.x += 0.68 * first + 0.38 * reach
      rig.knees[1].rotation.x += 0.66 * second + 0.36 * reach
      rig.arms[1].rotation.set(-0.4 - 0.51 * reach, -0.35 * reach, 0.19)
      model.joints.elbows[1].rotation.x = -1.08 + 0.55 * reach
      rig.head.rotation.x += -0.51 * (1 - approach)
      rig.head.rotation.y += -0.29 * (1 - approach)
    },
  })
  settleOn(model.root, model.joints.feet)
}

export function playConfrontationKuroro({ cast, face }: Performer, t: number, jaw: number) {
  const listen = smoothstep(t, engineCut, 60.03)
  const check = beat(t, [54.1, 54.45, 54.68, 55.22])
  if (t <= 46.49) approachCassette(cast, t)
  else animateKuroroRun(cast, t, { listen, check })
  speak(face, t, {
    jaw,
    gaze: 0.55 * listen,
    gazeY: -0.63 * check,
    brow: 0.21 + 0.28 * listen,
    mouthPress: 0.23,
  })
}

function aimHand(
  actor: CastModel,
  target: THREE.Vector3,
  options: { side: number; blend: number },
) {
  const { side, blend } = options
  const arm = actor.rig.arms[side]
  const palm = actor.model.joints.hands[side]
  const parent = arm.parent!
  const from = parent.worldToLocal(palm.getWorldPosition(new THREE.Vector3())).sub(arm.position)
  const to = parent.worldToLocal(target.clone()).sub(arm.position)
  const rotation = new THREE.Quaternion().setFromUnitVectors(from.normalize(), to.normalize())
  arm.quaternion.slerp(rotation.multiply(arm.quaternion.clone()), blend)
}

function playScrapFight(stage: Confrontation, t: number, voice: Voice) {
  const { franklin, reveal } = stage
  const uvo = reveal.actor
  const entry = smoothstep(t, fight.start, 53.83)
  const first = beat(t, [53.73, fight.firstHit, 54.1, 54.29])
  const reply = beat(t, [54.65, fight.reply, 54.94, 55.16])
  const clash = beat(t, [55.4, tableauImpact, 55.82, 56.19])
  const franklinReel = beat(t, [fight.firstHit, 54.14, 54.27, 54.63])
  const uvoReel = beat(t, [fight.reply, 55.01, 55.14, 55.39])
  const followsKuroro = beat(t, [55.83, 56.1, 56.78, 57.23])
  const boys = [
    {
      cast: uvo,
      face: reveal.face,
      yaw: 1.01,
      side: 1,
      attack: first + clash,
      reel: uvoReel,
      stride: first + 0.6 * clash,
      jaw: voice[3] ?? 0,
    },
    {
      cast: franklin.cast,
      face: franklin.face,
      yaw: -2.13,
      side: 0,
      attack: reply + clash,
      reel: franklinReel,
      stride: reply + 0.55 * clash,
      jaw: voice[0] ?? 0,
    },
  ]
  for (const [index, { cast, face, yaw, side, attack, reel, stride, jaw }] of boys.entries()) {
    const { model } = cast
    const sign = 1 - 2 * index
    const step = 0.22 * stride - 0.27 * reel
    model.root.position.x += sign * (step - 0.055 * entry)
    model.root.position.z += sign * (0.57 * step) + 0.1 * reel
    model.root.rotation.y = lerp(model.root.rotation.y, yaw, entry)
    model.animate(t, 'idle', {
      motion(rig) {
        rig.figure.rotation.x += 0.09 * entry + 0.13 * stride - 0.31 * reel
        rig.torso.rotation.y += sign * (0.54 * attack - 0.48 * reel)
        rig.torso.rotation.z += sign * (0.12 * attack - 0.3 * reel)
        rig.head.rotation.y += sign * (0.42 * reel + 0.55 * followsKuroro * (1 - clash))
        rig.legs[side].rotation.x -= 0.37 * stride
        rig.knees[side].rotation.x += 0.47 * stride + 0.18 * entry
        rig.legs[1 - side].rotation.x += 0.13 * stride
        rig.knees[1 - side].rotation.x += 0.23 * reel
        rig.arms[side].rotation.set(-0.74 - 0.95 * attack, 0, sign * (0.31 - 0.24 * attack))
        rig.arms[1 - side].rotation.x -= 0.75 * entry + 0.52 * reel
        model.joints.elbows[side].rotation.x = -1.65 + 1.52 * attack
        model.joints.elbows[1 - side].rotation.x = -1.34 * entry
      },
    })
    settleOn(model.root, model.joints.feet)
    plantFightFeet(cast, index === 0 ? 'uvo' : 'franklin', t)
    for (const hand of model.joints.hands) humanHandRig(hand)?.pose('fist', 0.85 * entry)
    speak(face, t, { jaw, brow: 0.68 - 0.24 * reel, eye: 0.92 - 0.22 * reel })
  }
  const nearCheek = new THREE.Vector3()
  for (const [index, boy] of boys.entries()) {
    const opponent = boys[1 - index].cast
    const sign = 1 - 2 * index
    opponent.rig.head.getWorldPosition(nearCheek)
    nearCheek.add(new THREE.Vector3(-0.2 * sign, -0.035 - 0.22 * clash, -0.12 * sign))
    aimHand(boy.cast, nearCheek, { side: boy.side, blend: boy.attack })
  }
  if (t >= tableauStart) {
    crossedBlows({ franklin: franklin.cast, uvo }, t)
    const impact = beat(t, [55.62, tableauImpact, 55.86, 56.16])
    speak(franklin.face, t, {
      jaw: voice[0],
      eye: 0.88 - impact * 0.61,
      brow: 0.72,
      mouthPress: 0.62,
      gaze: -0.57,
    })
    speak(reveal.face, t, {
      jaw: voice[3],
      eye: 0.86 - impact * 0.58,
      brow: 0.66,
      mouthPress: 0.61,
      gaze: 0.58,
    })
  }
}

export function playConfrontation(stage: Confrontation, t: number, voice: Voice) {
  const { franklin, sharl, kuroro, reveal, cassette, grip } = stage
  playUvo(reveal, t, voice[3] ?? 0)
  playFranklin(franklin, t, voice[0] ?? 0)
  if (t >= fight.start && t < panoramaCut) {
    const combatTime = t < fight.runCut ? t : 53.73 + (t - fight.runCut) * 1.15
    playScrapFight(stage, combatTime, voice)
  }
  playSharl(sharl, t, voice[1] ?? 0)
  const stone = reveal.rock
  const flight = smoothstep(t, 40.12, sharlHit)
  stone.visible = t >= 40.12 && t < sharlHit + 0.15
  if (stone.visible) {
    stone.position.set(
      lerp(-2.87, -0.56, flight),
      lerp(1.63, 1.28, flight),
      lerp(-0.75, -0.5, flight),
    )
    stone.position.y -= 0.8 * smoothstep(t, sharlHit, sharlHit + 0.15)
    stone.rotation.set(t * 3, 0, t * 5)
  }
  playConfrontationKuroro(kuroro, t, voice[2] ?? 0)
  const reach = beat(t, [45.55, 46.02, 46.22, 46.54])
  aimHand(franklin.cast, handoff, { side: 0, blend: reach })
  grip(franklin.cast.model.joints.hands[0])
  const sender = cassette.position.clone()
  const yaw = cassette.quaternion.clone()
  aimHand(kuroro.cast, sender, { side: 1, blend: reach })
  grip(kuroro.cast.model.joints.hands[1])
  const pass = smoothstep(t, exchange.grip, exchange.release)
  cassette.position.lerp(sender, 1 - pass)
  cassette.quaternion.slerp(yaw, 1 - pass)
}

function jumpCamera(camera: THREE.PerspectiveCamera, stage: Confrontation, t: number) {
  const take = smoothstep(t, jump.windup, jump.launch)
  const landingView = smoothstep(t, jump.launch, jump.land)
  const actor = stage.reveal.actor.model.root.position
  camera.position.set(
    lerp(-8.98, -0.88, landingView) - 1.01 * take * (1 - landingView),
    lerp(stage.reveal.height + 1.14, 1.71, landingView),
    4.34 + 0.66 * Math.sin(Math.PI * landingView) + 0.42 * landingView,
  )
  camera.lookAt(actor.x + 0.46 + 0.71 * landingView, actor.y + 0.95 - 0.22 * landingView, actor.z)
  return 32
}

export function confrontationCamera(
  camera: THREE.PerspectiveCamera,
  stage: Confrontation,
  t: number,
) {
  if (t < 40.07 || (t >= 40.85 && t < jump.windup)) return revealCamera(camera, 40, stage.reveal)
  if (t < 40.85) {
    const recoil = smoothstep(t, sharlHit, 40.81)
    camera.position.set(-2.2 + 0.14 * recoil, 1.47 - 0.16 * recoil, 0.93)
    camera.lookAt(-0.49 + 0.44 * recoil, 1.05 - 0.33 * recoil, -0.72 - 0.51 * recoil)
    return 32
  }
  if (t < 43.2) return jumpCamera(camera, stage, t)
  if (t < 45.66) {
    const creep = smoothstep(t, 43.2, 45.66)
    camera.position.set(-2.21 + 0.16 * creep, 1.57, 1.99 - 0.19 * creep)
    camera.lookAt(-0.46, 1.26, -0.43)
    return 37
  }
  if (t < 46.65) {
    const at = stage.cassette.position
    camera.position.set(at.x - 0.15, at.y + 0.64, at.z - 1.2)
    camera.lookAt(at.x + 0.025, at.y + 0.06, at.z)
    return 53
  }
  if (t < 49.22) {
    const follow = smoothstep(t, 46.65, 49.22)
    const lag = 0.18 * smoothstep(t, 46.65, 47.47)
    glance.copy(kuroroPathAt(t - lag))
    camera.position.set(glance.x + 2.82, 1.36 - 0.3 * follow, glance.z + 1.64 - 1.25 * follow)
    cameraTarget.set(glance.x - 0.62 * (1 - follow), 0.86, glance.z - 0.49)
    camera.lookAt(cameraTarget)
    return 33
  }
  if (t < fight.start) {
    const creep = smoothstep(t, 49.22, 53.43)
    camera.position.set(-0.87 - 0.24 * creep, 1.55 + 0.13 * creep, 2.56 - 0.24 * creep)
    camera.lookAt(-1.08 + 0.07 * creep, 1.28 + 0.05 * creep, -0.39)
    return 43
  }
  if (t < fight.runCut) {
    if (t >= tableauStart) return tableauCamera(camera, t)
    if (t >= 54.29 && t < 54.68) {
      return kuroroListenCamera(camera, stage.kuroro.cast.model.root.position, t)
    }
    const track = smoothstep(t, fight.start, fight.runCut)
    camera.position.set(-2.63 + 0.29 * track, 1.44 - 0.12 * track, 2.66 - 0.27 * track)
    camera.lookAt(-1.07 + 0.13 * track, 0.91 + 0.03 * track, -0.46)
    return 32
  }
  const at = stage.kuroro.cast.model.root.position
  if (t < panoramaCut) {
    const pace = smoothstep(t, fight.runCut, panoramaCut)
    camera.position.set(at.x - 0.63 - 0.08 * pace, 1.48 + 0.13 * pace, at.z - 2.74)
    camera.lookAt(at.x - 0.15 - 0.18 * pace, 0.81, at.z + 1.2)
    return 29
  }
  if (t < engineCut) {
    const drift = smoothstep(t, panoramaCut, engineCut)
    camera.position.set(5.2 - 0.88 * drift, 11.6, -7.5 - 0.95 * drift)
    camera.lookAt(0.9 - 0.47 * drift, 0.85, -20.1)
    return 21
  }
  return kuroroListenCamera(camera, at, t)
}

export function kuroroListenCamera(camera: THREE.PerspectiveCamera, at: THREE.Vector3, t: number) {
  const listen = smoothstep(t, engineCut, 60)
  camera.position.set(at.x + 2.21 - 0.6 * listen, 1.48 + 0.05 * listen, at.z - 1.49 + 0.27 * listen)
  camera.lookAt(at.x + 0.02 + 0.26 * listen, 0.96 + 0.27 * listen, at.z - 0.22 - 0.31 * listen)
  return lerp(38, 51, listen)
}
