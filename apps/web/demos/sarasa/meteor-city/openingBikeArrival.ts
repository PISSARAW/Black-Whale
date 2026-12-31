import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { buildFounder, type CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersMachi } from '../../../src/lib/scenery/meteor-city/cast/foundersMachi'
import { kuroroPathAt } from './kuroroRun'
import { kuroroListenCamera, playConfrontationKuroro } from './openingConfrontation'
import { addRidingGoggles, buildOpeningMotorcycle } from './openingMotorcycle'

const { clamp, lerp, smoothstep } = THREE.MathUtils
const stop = 65.93
const launch = 75.78
const reactionEnd = 69.72
const offer = 71.48
const release = 72.62
const kuroroPlace = kuroroPathAt(60)
const stopX = kuroroPlace.x - 0.86
const stopZ = kuroroPlace.z - 0.18
const sharedTape = new THREE.Vector3(stopX + 0.44, 1.125, stopZ + 0.305)
const tapeFacing = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25, -0.3, 0.085))
const dustCount = 84

type Actor = { cast: CastModel; face: ReturnType<typeof createExpressionFace> }
type Voice = readonly (number | undefined)[]

function makeRider(id: string, root: THREE.Object3D): Actor {
  const cast = buildFounder(
    foundersMachi.find((item) => item.id === id)!,
    'child',
  )
  cast.model.lod.near.traverse((part) => {
    if (part instanceof THREE.Mesh) part.castShadow = true
  })
  root.add(cast.model.root)
  return {
    cast,
    face: createExpressionFace({
      THREE,
      head: cast.rig.head,
      skin: cast.profile.skin,
      mouth: cast.rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
    }),
  }
}

function makeDust(scene: THREE.Scene) {
  const geometry = new THREE.BufferGeometry()
  const positions = new THREE.Float32BufferAttribute(new Float32Array(dustCount * 3), 3)
  geometry.setAttribute('position', positions)
  const material = new THREE.PointsMaterial({
    size: 0.035,
    color: 0xa29675,
    transparent: true,
    depthWrite: false,
  })
  const cloud = new THREE.Points(geometry, material)
  cloud.frustumCulled = false
  scene.add(cloud)
  return { cloud, positions, material }
}

interface BikeOptions {
  scene: THREE.Scene
  kuroro: Actor
  cassette: THREE.Object3D
  grip: (palm: THREE.Object3D) => void
}

export function prepareBikeArrival(options: BikeOptions) {
  const bike = buildOpeningMotorcycle(options.scene)
  const phinks = makeRider('phinks-magcub', bike.root)
  addRidingGoggles(phinks.cast.rig.head)
  const feitan = makeRider('feitan-portor', bike.root)
  const rim = new THREE.DirectionalLight(0xffc184, 0)
  const fill = new THREE.DirectionalLight(0xa6c8c0, 0)
  options.scene.add(rim, fill, rim.target, fill.target)
  return { ...options, bike, phinks, feitan, rim, fill, dust: makeDust(options.scene) }
}
type Stage = ReturnType<typeof prepareBikeArrival>

function beat(t: number, marks: [number, number, number, number]) {
  const [start, peak, release, end] = marks
  return smoothstep(t, start, peak) * (1 - smoothstep(t, release, end))
}

function skid(t: number) {
  return beat(t, [64.78, 65.39, 65.54, 65.99])
}

function demand(t: number) {
  return beat(t, [70.2, 70.57, 71.78, 72.62])
}

function roadPosition(t: number, target: THREE.Vector3) {
  const inMotion = clamp((t - 60) / (stop - 60), 0, 1)
  const inRoad = Math.sin((inMotion * Math.PI) / 2)
  const outMotion = clamp((t - launch) / 4.22, 0, 1)
  const outRoad = outMotion * outMotion * (1.42 - 0.42 * outMotion)
  const steerIn = Math.sin(Math.PI * inMotion) * 0.6
  return target.set(
    stopX - steerIn - 0.36 * skid(t) + 0.42 * outRoad,
    0.004,
    stopZ - 19.8 * (1 - inRoad) + 12.1 * outRoad,
  )
}

function bikeMotion(stage: Stage, t: number) {
  const { root, front, back, fork } = stage.bike
  roadPosition(t, root.position)
  const before = roadPosition(t - 0.03, new THREE.Vector3())
  const after = roadPosition(t + 0.03, new THREE.Vector3())
  const direction = after.sub(before)
  const brake = beat(t, [64.87, 65.6, 65.9, 66.31])
  const slide = skid(t)
  const accelerate = beat(t, [75.53, 76.15, 76.47, 77.74])
  const roadHeading = Math.atan2(direction.x, Math.max(0.001, direction.z))
  const straighten = beat(t, [65.21, stop, launch, 76.22])
  root.rotation.y = roadHeading * (1 - straighten) + 0.64 * slide
  root.rotation.z =
    -0.1 * brake -
    0.2 * slide +
    0.09 * accelerate +
    0.024 * Math.sin(t * 3.2) * (1 - smoothstep(t, 64.8, stop))
  fork.rotation.y = 0.1 * brake - 0.48 * slide - 0.28 * accelerate
  const travel = root.position.z - stopZ
  front.rotation.x = travel / 0.275
  const locked = smoothstep(t, 65.08, 65.32) * (1 - smoothstep(t, 65.91, 66.08))
  back.rotation.x = lerp(travel, -0.43, locked) / 0.275
}

function riderLight(stage: Stage, t: number) {
  const show = beat(t, [63.45, 64.19, 66.87, 67.74])
  const kick = beat(t, [73.37, 73.76, 75.83, 77.08])
  const at = stage.bike.root.position
  stage.rim.target.position.copy(at)
  stage.rim.position.set(at.x - 1.67, 2.45, at.z - 1.66)
  stage.rim.intensity = 0.76 * show + 0.52 * kick
  stage.fill.target.position.copy(at)
  stage.fill.position.set(at.x + 1.12, 1.95, at.z + 0.6)
  stage.fill.intensity = 0.29 * show + 0.18 * kick
}

function face(actor: Actor, t: number, expression: Partial<typeof EXPRESSION_REST>) {
  const blink = Math.max(0, 1 - Math.abs((t % 3.06) - 1.15) / 0.1)
  drawExpressionFace(
    actor.face,
    { ...EXPRESSION_REST, ...expression, eye: (expression.eye ?? 0.9) * (1 - 0.92 * blink) },
    t,
  )
}

function armTo(cast: CastModel, target: THREE.Vector3, options: { side: number; weight: number }) {
  const { model, rig } = cast
  const arm = rig.arms[options.side]
  const hinge = model.joints.elbows[options.side]
  const end = model.joints.hands[options.side]
  const pole = model.root.localToWorld(new THREE.Vector3(options.side ? 0.48 : -0.48, 0.7, 0.19))
  reachHumanLimb({ root: arm, hinge, end }, target, {
    ...options,
    pole,
    reference: arm.quaternion.clone(),
  })
}

function phinksPose(stage: Stage, t: number, jaw: number) {
  const { phinks, bike } = stage
  const { model } = phinks.cast
  const wait = beat(t, [65.52, 66.04, 75.36, 76.42])
  const nudge = beat(t, [65.27, 65.87, 65.97, 66.27])
  const palm = beat(t, [70.43, 70.97, 72.49, 73.11])
  const pocket = beat(t, [72.47, 73.21, 75.1, 75.79])
  const joke = beat(t, [74.32, 75.02, 75.37, 76.24])
  const composure = beat(t, [65.8, 66.66, 67.32, 69.25])
  const charm = beat(t, [69.18, 69.85, 70.22, 70.6])
  const press = demand(t)
  const glance = beat(t, [69.7, 70.1, 70.28, 70.53])
  const slide = skid(t)
  model.root.position.set(0.047 * wait, 0.213 - 0.068 * wait - 0.025 * nudge, 0.13 - 0.068 * nudge)
  model.root.rotation.y = 0.12 * wait
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.12 + 0.23 * nudge - 0.07 * wait - 0.11 * composure + 0.095 * press
      rig.torso.rotation.y += 0.35 * wait + 0.18 * joke + 0.1 * press
      rig.torso.rotation.z += 0.1 * slide - 0.1 * composure
      rig.head.rotation.y += 0.88 * wait + 0.14 * joke
      rig.head.rotation.x +=
        0.14 * palm + 0.17 * glance - 0.13 * press - 0.075 * joke - 0.13 * composure
      rig.head.rotation.z += 0.11 * composure - 0.1 * joke + 0.09 * charm - 0.055 * press
      rig.arms[0].rotation.set(-0.77, -0.09, -0.19)
      rig.arms[1].rotation.set(-0.77 + 0.52 * pocket, 0.09 - 0.16 * palm, 0.19 + 0.19 * palm)
      model.joints.elbows[0].rotation.x = -0.62
      model.joints.elbows[1].rotation.x = -0.63 - 0.63 * pocket
      rig.legs[0].rotation.set(-0.99, 0, -0.21)
      rig.legs[1].rotation.set(-1.07 + 0.93 * wait, 0, 0.22 + 0.35 * wait)
      rig.knees[0].rotation.x = 1.76
      rig.knees[1].rotation.x = 1.81 - 1.62 * wait
      model.joints.feet[0].rotation.x = -0.58
      model.joints.feet[1].rotation.x = -0.58 + 0.51 * wait
    },
  })
  for (const side of [0, 1]) {
    const handle = bike.fork.localToWorld(new THREE.Vector3(side ? 0.23 : -0.23, 0.945, -0.171))
    const holding = side === 0 ? 1 : 1 - Math.min(1, palm + pocket)
    armTo(phinks.cast, handle, { side, weight: holding })
    humanHandRig(model.joints.hands[side])?.pose('fist', 0.6 * holding + 0.24 * pocket)
  }
  if (wait > 0) {
    const { rig } = phinks.cast
    const shoe = model.joints.feet[1]
    const target = new THREE.Vector3(bike.root.position.x + 0.39, 0.048, stopZ + 0.21)
    reachHumanLimb({ root: rig.legs[1], hinge: rig.knees[1], end: shoe }, target, {
      weight: wait,
      pole: new THREE.Vector3(target.x + 0.055, 0.53, target.z + 0.22),
      reference: rig.legs[1].quaternion.clone(),
    })
  }
  face(phinks, t, {
    jaw,
    smile: 0.19 + 0.59 * joke + 0.35 * composure + 0.62 * charm - 0.22 * press,
    brow: 0.24 * palm - 0.22 * joke - 0.12 * composure - 0.2 * charm + 0.62 * press,
    eye: 0.92 + 0.13 * charm - 0.27 * press,
    browAsymmetry: 0.24 * composure + 0.24 * joke + 0.34 * charm - 0.13 * press,
    mouthSkew: 0.45 * composure + 0.38 * joke + 0.31 * charm,
    mouthPress: 0.64 * press * (1 - Math.min(1, jaw * 3)),
    frown: 0.24 * press,
    gaze: 0.41 * wait + 0.17 * press,
    gazeY: -0.48 * glance + 0.12 * press,
  })
}

function feitanPose(stage: Stage, t: number) {
  const { feitan } = stage
  const { model } = feitan.cast
  const slow = beat(t, [64.94, 65.84, 66.0, 66.41])
  const slide = skid(t)
  const watch = beat(t, [66.41, 67.47, 73.1, 74.23])
  const hangOn = smoothstep(t, 75.5, 76.18)
  model.root.position.set(0, 0.295, -0.335 + 0.04 * slow)
  model.root.rotation.y = 0.16 * watch
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.12 + 0.23 * slow + 0.2 * hangOn
      rig.figure.rotation.z += 0.11 * slide
      rig.head.rotation.y += 0.86 * watch - 0.18 * hangOn
      rig.head.rotation.x += 0.13 * watch - 0.19 * slow
      rig.arms[0].rotation.set(-0.54 - 0.33 * hangOn, 0.08, -0.12)
      rig.arms[1].rotation.set(-0.6 - 0.35 * hangOn, -0.08, 0.12 + 0.13 * watch)
      model.joints.elbows.forEach((hinge) => {
        hinge.rotation.x = -0.54 - 0.21 * hangOn
      })
      rig.legs[0].rotation.set(-1.22, 0, -0.25)
      rig.legs[1].rotation.set(-1.17, 0, 0.25)
      rig.knees.forEach((knee) => {
        knee.rotation.x = 1.96
      })
      model.joints.feet.forEach((foot) => {
        foot.rotation.x = -0.55
      })
    },
  })
  face(feitan, t, { gaze: 0.35 * watch, brow: 0.18 * watch })
}

function kuroroPose(stage: Stage, t: number, jaw: number) {
  const { kuroro } = stage
  if (t <= 61.04) {
    playConfrontationKuroro(kuroro, t, jaw)
    kuroro.cast.rig.head.rotation.y += 0.15 * smoothstep(t, 60.12, 61.04)
    return
  }
  const { model } = kuroro.cast
  const rotate = smoothstep(t, 61.04, 65.2)
  const admire = beat(t, [61.87, 63.18, 64.39, 67.76])
  const smile = beat(t, [62.98, 63.44, 65.47, 66.11])
  const fixedLook = beat(t, [65.88, 66.24, 68.47, 69.28])
  const firstSmile = beat(t, [66.24, 66.85, 67.08, 67.48])
  const holdBack = beat(t, [67.22, 67.63, 68.0, 68.65])
  const smileReturns = beat(t, [67.97, 68.31, 68.43, 68.98])
  const tapeLook = beat(t, [68.57, 68.89, 69.1, 69.47])
  const followBike = beat(t, [75.71, 76.54, 79.2, 80.16])
  const atBike = stage.bike.root.position
  const heading = Math.atan2(atBike.x - kuroroPlace.x, atBike.z - kuroroPlace.z)
  const rockBack = beat(t, [64.31, 65.6, 65.9, 66.71])
  const handout = beat(t, [offer, 72.26, 72.55, 73.22])
  const leave = smoothstep(t, launch, 78.72)
  model.root.position.set(kuroroPlace.x + 0.045 * rockBack, 0, kuroroPlace.z - 0.03 * rockBack)
  model.root.rotation.y = lerp(-Math.PI - 0.47, heading, rotate * (1 - 0.63 * leave)) + 1.52 * leave
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x +=
        0.07 * admire + 0.11 * followBike - 0.1 * rockBack + 0.036 * fixedLook
      rig.torso.rotation.y += 0.2 * handout + 0.14 * leave
      rig.knees[0].rotation.x += 0.21 * rockBack
      rig.knees[1].rotation.x += 0.25 * rockBack
      rig.arms[1].rotation.set(
        -0.18 - 0.46 * handout + 0.13 * leave,
        0.09 + 0.12 * handout,
        0.19 + 0.28 * handout,
      )
      model.joints.elbows[1].rotation.x = -0.61 + 0.19 * handout + 0.28 * leave
      rig.head.rotation.y += (0.61 - 0.25 * admire) * (1 - rotate) - 0.24 * followBike
      rig.head.rotation.x +=
        -0.095 * rotate +
        0.29 * handout -
        0.17 * admire -
        0.17 * followBike -
        0.092 * fixedLook +
        0.061 * holdBack +
        0.21 * tapeLook
      rig.head.rotation.z +=
        0.13 * admire + 0.09 * followBike + 0.057 * firstSmile - 0.065 * holdBack
    },
  })
  settleOn(model.root, model.joints.feet)
  face(kuroro, t, {
    jaw: jaw + 0.13 * admire * (1 - 0.7 * smile) * (1 - fixedLook),
    gaze: 0.16 * admire - 0.26 * leave - 0.32 * fixedLook + 0.24 * tapeLook,
    gazeY: -0.46 * handout + 0.16 * admire + 0.19 * followBike + 0.17 * fixedLook - 0.63 * tapeLook,
    brow: 0.21 + 0.21 * rockBack - 0.17 * admire - 0.12 * fixedLook,
    lift: 0.012 * admire + 0.009 * fixedLook,
    eye: 0.95 + 0.29 * admire - 0.1 * smile - 0.09 * holdBack,
    smile:
      0.69 * smile + 0.58 * followBike + 0.76 * firstSmile + 0.14 * holdBack + 0.48 * smileReturns,
    cheekRaise:
      0.19 * smile + 0.13 * followBike + 0.32 * firstSmile + 0.19 * holdBack + 0.24 * smileReturns,
    mouthPress: 0.48 * holdBack * (1 - Math.min(1, jaw * 4)),
    mouthWidth: 0.26 * firstSmile - 0.21 * holdBack + 0.14 * smileReturns,
    mouthSkew:
      0.24 * smile + 0.23 * followBike + 0.46 * firstSmile + 0.17 * holdBack + 0.36 * smileReturns,
  })
}

function passTape(stage: Stage, t: number) {
  const { cassette, kuroro, phinks, grip } = stage
  const present = beat(t, [offer, 72.16, 72.65, 73.24])
  const reach = beat(t, [71.74, 72.28, 72.67, 73.1])
  const withdraw = smoothstep(t, 72.63, 73.18)
  if (present > 0) {
    const give = sharedTape.clone().add(new THREE.Vector3(0.071, 0.002, -0.023))
    armTo(kuroro.cast, give, { side: 1, weight: present * (1 - withdraw) })
  }
  const receive = smoothstep(t, 72.41, release)
  if (reach > 0) {
    const take = sharedTape.clone().add(new THREE.Vector3(-0.073, 0.008, -0.018))
    armTo(phinks.cast, take, { side: 1, weight: reach })
    humanHandRig(phinks.cast.model.joints.hands[1])?.pose('fist', 0.2 + 0.54 * receive)
  }
  grip(receive >= 1 ? phinks.cast.model.joints.hands[1] : kuroro.cast.model.joints.hands[1])
  cassette.position.lerp(sharedTape, present)
  cassette.quaternion.slerp(tapeFacing, present)
  // Phinks tucks the tape under his jacket before his hand returns to the bar.
  cassette.visible = t < 75.47
}

function roadDust(stage: Stage, t: number) {
  const { cloud, positions, material } = stage.dust
  const near = beat(t, [62.5, 64, 65.91, 67.08])
  const away = beat(t, [75.83, 76.37, 77.59, 79.6])
  const plume = beat(t, [64.93, 65.41, 65.95, 67.03])
  cloud.visible = near + away > 0
  material.opacity = 0.39 * near + 0.52 * away + 0.38 * plume
  material.size = 0.035 + 0.034 * plume
  const origin = new THREE.Vector3()
  for (let index = 0; index < dustCount; index++) {
    const time = ((index * 31) % 83) / 82
    const age = time * (0.83 + plume * 0.46)
    roadPosition(t - age, origin)
    const scatter = skid(t - age)
    const dispersal = (0.12 + 0.53 * time) * Math.sin(index * 2.4)
    positions.setXYZ(
      index,
      origin.x + dispersal - scatter * (0.27 + 1.65 * time),
      0.027 + (0.36 + 0.37 * scatter) * time * Math.abs(Math.cos(index * 3.2)),
      origin.z - 0.65 - time * 0.64,
    )
  }
  positions.needsUpdate = true
}

export function playBikeArrival(stage: Stage, t: number, voice: Voice) {
  bikeMotion(stage, t)
  riderLight(stage, t)
  kuroroPose(stage, t, voice[2] ?? 0)
  phinksPose(stage, t, voice[4] ?? 0)
  feitanPose(stage, t)
  stage.cassette.visible = true
  passTape(stage, t)
  roadDust(stage, t)
}

function wheelCamera(camera: THREE.PerspectiveCamera, stage: Stage, t: number) {
  const wheel = stage.bike.front.getWorldPosition(new THREE.Vector3())
  const track = smoothstep(t, 63.53, 64.22)
  camera.position.set(wheel.x + 1.18, 0.205 + 0.08 * track, wheel.z + 0.51 - 0.55 * track)
  camera.lookAt(wheel.x, 0.33 + 0.07 * track, wheel.z - 0.12)
  return 36
}

function approachCamera(camera: THREE.PerspectiveCamera, stage: Stage, t: number) {
  const bike = stage.bike.root.position
  const approach = smoothstep(t, 64.22, 65.94)
  camera.position.set(
    bike.x - 2.37 - 0.56 * approach,
    0.49 + 0.32 * approach,
    bike.z + 2.5 - 0.25 * approach,
  )
  camera.lookAt(bike.x + 0.04 + 0.4 * approach, 0.9 + 0.022 * approach, bike.z + 0.03)
  return 29
}

function stoppedReactionCamera(camera: THREE.PerspectiveCamera, stage: Stage, t: number) {
  const close = smoothstep(t, stop + 0.025, reactionEnd)
  const at = stage.kuroro.cast.model.root.position
  camera.position.set(
    kuroroPlace.x - 0.48 + 0.17 * close,
    1.28 + 0.04 * close,
    kuroroPlace.z + 1.52 - 0.15 * close,
  )
  camera.lookAt(at.x - 0.017, 1.29 + 0.035 * close, at.z - 0.03)
  return 60
}

export function bikeArrivalCamera(camera: THREE.PerspectiveCamera, stage: Stage, t: number) {
  if (t < 61.04) return kuroroListenCamera(camera, kuroroPlace, 60)
  if (t < 62.7) {
    const push = smoothstep(t, 61.04, 62.7)
    camera.position.set(
      kuroroPlace.x + 1.35 - 0.37 * push,
      1.3 + 0.14 * push,
      kuroroPlace.z + 0.71 - 0.16 * push,
    )
    camera.lookAt(stopX - 0.12, 0.58 + 0.08 * push, stopZ - 9.3 + 0.7 * push)
    return 32
  }
  if (t < 63.53) {
    const inch = smoothstep(t, 62.7, 63.53)
    camera.position.set(
      kuroroPlace.x - 0.26 - 0.19 * inch,
      1.27,
      kuroroPlace.z - 1.49 + 0.12 * inch,
    )
    camera.lookAt(kuroroPlace.x, 1.28 + 0.05 * inch, kuroroPlace.z)
    return 58
  }
  if (t < 64.22) return wheelCamera(camera, stage, t)
  if (t < stop + 0.025) return approachCamera(camera, stage, t)
  if (t < reactionEnd) return stoppedReactionCamera(camera, stage, t)
  if (t < 71.5) {
    const push = smoothstep(t, reactionEnd, 71.5)
    const head = stage.phinks.cast.rig.head.getWorldPosition(new THREE.Vector3())
    camera.position.set(stopX + 1.05 - 0.13 * push, head.y + 0.05, stopZ + 1.22 - 0.18 * push)
    camera.lookAt(head.x, head.y + 0.045, head.z)
    return 52
  }
  if (t < 71.94) {
    camera.position.set(stopX - 0.58, 1.63, stopZ + 1.27)
    camera.lookAt(kuroroPlace.x, 1.25, kuroroPlace.z)
    return 66
  }
  if (t < 73.37) {
    const at = stage.cassette.position
    camera.position.set(at.x + 0.18, at.y + 0.43, at.z + 0.92)
    camera.lookAt(at.x + 0.025, at.y + 0.03, at.z)
    return 52
  }
  if (t < 75.84) {
    const push = smoothstep(t, 73.37, 75.84)
    camera.position.set(stopX + 1.0, 1.47 + 0.08 * push, stopZ + 1.31 - 0.1 * push)
    camera.lookAt(stopX - 0.015, 1.51, stopZ + 0.03)
    return 59
  }
  if (t < 78.8) {
    const follow = smoothstep(t, 75.84, 78.7)
    const bike = stage.bike.root.position
    camera.position.set(kuroroPlace.x + 1.27, 1.38 + 0.17 * follow, kuroroPlace.z - 1.43)
    camera.lookAt(
      lerp(kuroroPlace.x - 0.3, bike.x, follow),
      0.95,
      lerp(stopZ + 1.0, bike.z + 1.0, follow),
    )
    return 34
  }
  const turn = smoothstep(t, 78.8, 80)
  camera.position.set(kuroroPlace.x - 1.42 + 0.37 * turn, 1.37, kuroroPlace.z + 1.37 - 0.15 * turn)
  camera.lookAt(kuroroPlace.x - 0.03, 1.29, kuroroPlace.z)
  return 60
}
