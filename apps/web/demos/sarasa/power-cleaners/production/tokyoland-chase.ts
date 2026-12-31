import * as T from 'three'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { settleOn } from '../../../succession-opening/onirique/contact'
import { placeKuroroFoot } from '../../meteor-city/kuroroFootPlacement'
import type { Actor, block, gestureHand, Mouths, show } from './tokyoland'
import { buildChaseStreet, paintTrail, streetX } from './tokyoland-chase-set'
import { pitX, pitZ } from './tokyoland-trap-set'

type Staging = {
  red: Actor
  green: Actor
  purple: Actor
  orange: Actor
  show: typeof show
  block: typeof block
  gestureHand: typeof gestureHand
}

const { smoothstep } = T.MathUtils
const fps = 24
const findCut = 1.63
const clueCut = 4.93
const turnCut = 8.44
const launch = 10.18
const streetCut = 11.58
const paceCut = 15.18
const finalCut = 18.06
const strideSeconds = 0.54

function setCamera(
  camera: T.PerspectiveCamera,
  view: { at: T.Vector3Tuple; aim: T.Vector3Tuple; fov: number },
) {
  camera.position.set(...view.at)
  camera.lookAt(...view.aim)
  camera.fov = view.fov
  camera.updateProjectionMatrix()
}

function parkCamera(camera: T.PerspectiveCamera, time: number) {
  const arrive = smoothstep(time, findCut, clueCut)
  if (time < clueCut) {
    setCamera(camera, {
      at: [pitX + 0.82 - 0.16 * arrive, 2.98 - 0.78 * arrive, pitZ + 3.42 - 0.42 * arrive],
      aim: [pitX, 0.68 + 0.41 * arrive, pitZ + 0.76],
      fov: 40,
    })
  } else if (time < turnCut) {
    const clue = smoothstep(time, clueCut, turnCut)
    setCamera(camera, {
      at: [pitX - 1.43 + 0.26 * clue, 1.2 + 0.25 * clue, pitZ + 2.83],
      aim: [pitX + 0.54, 1.05, pitZ + 1.49],
      fov: 47,
    })
  } else {
    const chase = Math.max(0, time - launch)
    setCamera(camera, {
      at: [pitX - 1.92 + 0.55 * chase, 1.41 - 0.19 * chase, pitZ + 4.21 + 2.23 * chase],
      aim: [pitX + 0.13, 1.04, pitZ + 2.08 + 2.0 * chase],
      fov: 45,
    })
  }
}

function callForPink(stage: Staging, time: number, jaw: number) {
  const appear = smoothstep(time, 1.49, 3.05)
  const call = smoothstep(time, 1.98, 2.35) * (1 - smoothstep(time, 3.16, 3.76))
  const { purple, block, gestureHand } = stage
  block(purple, {
    time: 40 + time,
    at: [pitX - 0.49, pitZ + 2.44 - 0.98 * appear],
    turn: 2.94 - 0.36 * call,
    stride: 0.69 * (1 - appear),
    gesture: call,
    jaw,
    mood: 'flustered',
  })
  purple.cast.rig.figure.rotation.x += 0.23 * appear
  purple.cast.rig.head.rotation.x += 0.33 * appear
  gestureHand(purple, 0, {
    target: [pitX - 0.48, 1.23, pitZ + 0.98],
    weight: 0.69 * call,
    fingers: 'relaxed',
  })
}

function spotTrail(stage: Staging, time: number, jaw: number) {
  const arrive = smoothstep(time, 2.84, 5.2)
  const showTrail = smoothstep(time, 4.81, 5.55) * (1 - smoothstep(time, 7.92, 8.62))
  const { orange, block, gestureHand } = stage
  block(orange, {
    time: 40 + time,
    at: [pitX + 0.69, pitZ + 2.73 - 0.73 * arrive],
    turn: -2.35 + 1.78 * showTrail,
    stride: 0.66 * (1 - arrive),
    gesture: 0.8 * showTrail,
    jaw,
    mood: 'friendly',
  })
  orange.cast.rig.head.rotation.x += 0.3 * showTrail
  gestureHand(orange, 1, {
    target: [pitX + 0.54, 0.87, pitZ + 2.52],
    weight: showTrail,
    fingers: 'point',
  })
}

function arriveToHelp(stage: Staging, time: number, redJaw: number) {
  const arrive = smoothstep(time, 6.36, 8.94)
  const point = smoothstep(time, 9.2, 10.17)
  const { red, green, block, gestureHand } = stage
  block(red, {
    time: 40 + time,
    at: [pitX + 0.59 - 0.35 * arrive, pitZ + 3.91 - 1.57 * arrive],
    turn: -2.42 + 2.69 * point,
    stride: 0.74 * (1 - arrive),
    gesture: point,
    jaw: redJaw,
    mood: 'challenge',
  })
  block(green, {
    time: 40 + time,
    at: [pitX + 1.15 - 0.46 * arrive, pitZ + 4.26 - 1.36 * arrive],
    turn: -2.38 + 2.18 * point,
    stride: 0.71 * (1 - arrive),
    gesture: 0.17 * point,
    jaw: 0,
    mood: 'friendly',
  })
  gestureHand(red, 1, {
    target: [pitX + 0.48, 1.48, pitZ + 2.87],
    weight: 0.88 * point,
    fingers: 'point',
  })
}

type Route = { x: number; z: number; pace: number; delay: number; yaw: number; phase: number }

function pathAt(route: Route, seconds: number) {
  const time = seconds - route.delay
  const head = 0.13 * Math.sin(time * 0.84)
  return new T.Vector3(route.x + head, 0, route.z + route.pace * time)
}

function strikeAt(route: Route, elapsed: number, side: number) {
  const width = side === 0 ? -0.103 : 0.103
  const centre = pathAt(route, elapsed + 0.094)
  centre.x += width
  centre.y = 0.056
  return centre
}

function strideFoot(route: Route, elapsed: number, side: number) {
  const offset = (side * 0.5 + route.phase) * strideSeconds
  const strike = Math.floor((elapsed - offset) / strideSeconds) * strideSeconds + offset
  const phase = elapsed - strike
  const lift = smoothstep(phase, 0.183, strideSeconds)
  const point = strikeAt(route, strike, side).lerp(
    strikeAt(route, strike + strideSeconds, side),
    lift,
  )
  point.y += 0.25 * Math.sin(lift * Math.PI)
  const toe = 0.42 * smoothstep(phase, 0.129, 0.215) * (1 - lift) - 0.17 * lift
  return { point, yaw: route.yaw, pitch: toe }
}

export function run(
  actor: Actor,
  route: Route,
  cue: { time: number; clock: number; jaw: number; glance: number },
) {
  const { model } = actor.cast
  const { time, clock, jaw, glance } = cue
  const phase = (clock / strideSeconds - route.phase) * 2 * Math.PI
  const arms = Math.cos(phase) * 0.68
  const bounce = 0.041 - 0.073 * Math.cos(phase * 2)
  model.root.position.copy(pathAt(route, clock))
  model.root.rotation.y = route.yaw
  model.animate(40 + time, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.26
      rig.figure.rotation.z += 0.044 * Math.sin(phase)
      rig.torso.rotation.y -= 0.16 * Math.cos(phase)
      rig.head.rotation.x -= 0.24
      rig.head.rotation.y += glance
      rig.arms[0].rotation.set(-0.53 + arms, -0.11, -0.23)
      rig.arms[1].rotation.set(-0.53 - arms, 0.11, 0.23)
      model.joints.elbows[0].rotation.x = -1.03 - 0.25 * (arms + 1)
      model.joints.elbows[1].rotation.x = -1.12 + 0.22 * arms
    },
  })
  settleOn(model.root, model.joints.feet)
  model.root.position.y += -0.043 + bounce
  for (const side of [0, 1]) {
    placeKuroroFoot(actor.cast, strideFoot(route, clock, side), side)
    humanHandRig(model.joints.hands[side])?.pose('fist', 0.84)
  }
  actor.shadow.position.set(model.root.position.x, 0.013, model.root.position.z)
  drawExpressionFace(actor.face, {
    ...EXPRESSION_REST,
    jaw: jaw + 0.08,
    eye: 1.01,
    brow: -0.29,
    gaze: glance * 0.48,
    teeth: 0.39 * jaw,
  })
}

const roadRed = { x: streetX + 0.56, z: -6.71, pace: 3.22, delay: 0, yaw: 0.1, phase: 0.13 }
const roadGreen = { x: streetX - 0.75, z: -8.13, pace: 3.14, delay: 0, yaw: 0.06, phase: -0.23 }
const parkRed = { x: pitX + 0.27, z: pitZ + 2.31, pace: 2.89, delay: 0, yaw: 0.34, phase: 0.15 }
const parkGreen = {
  x: pitX - 0.39,
  z: pitZ + 1.94,
  pace: 3.13,
  delay: 0.21,
  yaw: 0.37,
  phase: 0.41,
}

function runTogether(stage: Staging, time: number, voice: { red: number; green: number }) {
  const inStreet = time >= streetCut
  const clock = time - (inStreet ? streetCut : launch)
  const look = smoothstep(time, 13.47, 14.19) * (1 - smoothstep(time, 17.14, 17.78))
  run(stage.red, inStreet ? roadRed : parkRed, { time, clock, jaw: voice.red, glance: -0.2 * look })
  run(stage.green, inStreet ? roadGreen : parkGreen, {
    time,
    clock,
    jaw: voice.green,
    glance: 0.41 * look,
  })
}

function streetCamera(camera: T.PerspectiveCamera, time: number) {
  const z = pathAt(roadRed, time - streetCut).z
  const beat = smoothstep(time, streetCut, paceCut)
  if (time < paceCut) {
    // Chapter 396, p. 116: Red fills the right foreground, Green runs behind him on the left.
    setCamera(camera, {
      at: [streetX - 0.44 + 0.12 * beat, 1.01 + 0.18 * beat, z + 2.86 - 0.26 * beat],
      aim: [streetX + 0.11, 1.01, z - 0.24],
      fov: 50,
    })
  } else if (time < finalCut) {
    setCamera(camera, {
      at: [streetX - 1.77, 1.45, z + 1.94],
      aim: [streetX - 0.04, 1.16, z - 0.41],
      fov: 47,
    })
  } else {
    const exit = smoothstep(time, finalCut, 20)
    setCamera(camera, {
      at: [streetX - 1.68, 1.62, z - 3.19 - 1.8 * exit],
      aim: [streetX + 0.1, 1.23, z + 2.0 + exit],
      fov: 49,
    })
  }
}

export function prepareTokyolandChase(scene: T.Scene, camera: T.PerspectiveCamera, stage: Staging) {
  const street = buildChaseStreet(scene)
  const trail = paintTrail(scene)

  return (frame: number, mouths: Mouths, voiceFrame = frame) => {
    const time = frame / fps
    const inStreet = time >= streetCut
    const voice = { red: mouths.red?.[voiceFrame] ?? 0, green: mouths.green?.[voiceFrame] ?? 0 }
    street.visible = inStreet
    trail.visible = time >= 1.22 && !inStreet
    stage.show(stage.red, time >= 6.36)
    stage.show(stage.green, time >= 6.36)
    stage.show(stage.purple, time >= findCut && !inStreet)
    stage.show(stage.orange, time >= 2.84 && !inStreet)
    if (time < findCut) return
    if (!inStreet) {
      callForPink(stage, time, mouths.purple?.[frame] ?? 0)
      spotTrail(stage, time, mouths.orange?.[frame] ?? 0)
    }
    if (time >= launch) runTogether(stage, time, voice)
    else if (time >= 6.36) arriveToHelp(stage, time, voice.red)
    if (inStreet) streetCamera(camera, time)
    else parkCamera(camera, time)
  }
}
