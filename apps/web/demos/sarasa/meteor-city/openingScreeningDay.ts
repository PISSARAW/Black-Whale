import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { reachHumanLimb } from '../../../src/lib/tour/humanLimbReach'
import { addHumanHandRig, humanHandRig, smoothHumanHand } from '../../../src/lib/tour/humanHandRig'
import { drawExpressionFace } from '../../../src/lib/tour/expressions/faceRig'
import { EXPRESSION_REST } from '../../../src/lib/tour/expressions/types'
import { buildFounder, buildSupporting, type CastModel } from './cast/castModel'
import { ensembleSupporting } from './cast/ensembleSupporting'
import { foundersKuroro } from './cast/foundersKuroro'
import { foundersMachi } from './cast/foundersMachi'
import { foundersUvo } from './cast/foundersUvo'
import { namedSupporting } from './cast/namedSupporting'
import { buildChurchApproach } from './churchApproach'
import { placeKuroroFoot } from './kuroroFootPlacement'
import { accent, pacePaku } from './openingInvitationMotion'
import { softenInvitationNeck } from './openingInvitationNeck'
import { addInvitationActor } from './openingInvitationStreet'
import {
  playRecordingRoom,
  prepareRecordingRoom,
  recordingRoomCamera,
  recordingRoomFeed,
  takeHandoff,
} from './openingRecordingRoom'
import { box, tape } from './openingSet'
import {
  cookieTray,
  dressScreeningRizole,
  playScreeningCrowd,
  prepareScreeningCrowd,
} from './openingScreeningWelcome'
import { churchCut, courtyardCamera, friendsArrival } from './openingScreeningCamera'

const { smoothstep } = THREE.MathUtils
const cassetteCut = 2.21
type Actor = ReturnType<typeof addInvitationActor>
type Voice = readonly (number | undefined)[]
type Route = Parameters<typeof pacePaku>[2]['route']

function stride(options: {
  start: number
  x: number
  z: number
  distance: number
  duration: number
  yaw?: number
}): Route {
  const { start, x, z, distance, duration, yaw = Math.PI } = options
  const end = start + duration
  const speed = -distance / duration
  return {
    keys: [
      [start, x, z, 0, speed],
      [end - 0.48, x, z - distance + 0.29 * Math.sign(distance), 0, speed * 0.75],
      [end, x, z - distance, 0, 0],
    ],
    contacts: Array.from({ length: Math.ceil(duration / 0.37) + 1 }, (_, step) =>
      Math.min(end, start + step * 0.37),
    ),
    rush: [30, 31, 32, 33],
    heading: [yaw, yaw],
  }
}

const cookieRoute: Route = {
  keys: [
    [1.16, -0.57, 7.4, 0, -0.91],
    [6.3, -0.45, 3.04, 0.08, -0.82],
    [10.26, -0.2, 0.76, 0, -0.48],
    [11.11, -0.2, 0.44, 0, 0],
    [12.42, -0.2, 0.44, 0, 0],
    [13.23, -0.14, -0.01, 0.12, -0.91],
    [15.92, -0.14, -2.63, 0, 0],
  ],
  contacts: [
    ...Array.from({ length: 26 }, (_, count) => 1.16 + count * 0.376),
    10.94,
    11.14,
    12.69,
    13.05,
    13.44,
    13.83,
    14.19,
    14.56,
    14.94,
    15.29,
    15.6,
    15.9,
  ],
  rush: [30, 31, 32, 33],
  heading: [Math.PI, Math.PI],
}

export function prepareCourtyard() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xdcd1ae)
  scene.fog = new THREE.FogExp2(0xd7cbb0, 0.021)
  const sun = new THREE.DirectionalLight(0xffdfb8, 2.12)
  sun.position.set(-5.4, 8, 4.2)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 10, bottom: -10, far: 33 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.028
  const approach = buildChurchApproach(true)
  approach.traverse((part) => {
    if (part instanceof THREE.Mesh) {
      part.receiveShadow = true
      part.castShadow = true
    }
  })
  const ground = box([95, 0.3, 95], [0, -0.43, -4], 0x98846b)
  ground.castShadow = false
  ground.receiveShadow = true
  scene.add(approach, ground, sun, new THREE.HemisphereLight(0xedebdf, 0x8c6e51, 1.92))

  const kuroro = addInvitationActor(
    scene,
    buildFounder(
      foundersKuroro.find((it) => it.id === 'chrollo-lucilfer')!,
      'child',
    ),
  )
  const lisores = addInvitationActor(
    scene,
    buildSupporting(namedSupporting.find((it) => it.id === 'lisores')!),
  )
  dressScreeningRizole(lisores.cast)
  const uvo = addInvitationActor(
    scene,
    buildFounder(
      foundersUvo.find((it) => it.id === 'uvogin')!,
      'child',
    ),
  )
  addHumanHandRig({ THREE, root: uvo.cast.model.root, profile: uvo.cast.profile, side: 'left' })
  smoothHumanHand(THREE, uvo.cast.model.joints.hands[0])
  const phinks = addInvitationActor(
    scene,
    buildFounder(
      foundersMachi.find((it) => it.id === 'phinks-magcub')!,
      'child',
    ),
  )
  const feitan = addInvitationActor(
    scene,
    buildFounder(
      foundersMachi.find((it) => it.id === 'feitan-portor')!,
      'child',
    ),
  )
  const salassa = addInvitationActor(
    scene,
    buildSupporting(namedSupporting.find((it) => it.id === 'sarasa')!),
  )
  const visitors = [
    {
      id: 'young-auditorium-spectator',
      route: stride({ start: 0.43, x: 0.51, z: 7.24, distance: 12.2, duration: 13 }),
    },
    {
      id: 'older-auditorium-spectator',
      route: cookieRoute,
    },
    {
      id: 'first-auditorium-volunteer',
      route: stride({ start: 2.07, x: 0.91, z: 8.19, distance: 12.8, duration: 13.2 }),
    },
  ].map(({ id, route }) => {
    const design = ensembleSupporting.find((it) => it.id === id)!
    const visitor =
      id === 'young-auditorium-spectator'
        ? { ...design, profile: { ...design.profile, signatures: [] } }
        : design
    return { actor: addInvitationActor(scene, buildSupporting(visitor)), route }
  })
  const tray = cookieTray(true)
  kuroro.cast.model.root.add(tray)
  const hostTray = cookieTray()
  hostTray.name = 'plateau-de-biscuits-de-rizole'
  lisores.cast.model.root.add(hostTray)
  const cookie = tray.getObjectByName('cookie-to-share')!
  const received = cookie.clone()
  visitors[1].actor.cast.model.joints.hands[1].add(received)
  const crowd = prepareScreeningCrowd(scene)
  return {
    scene,
    kuroro,
    lisores,
    uvo,
    phinks,
    feitan,
    salassa,
    visitors,
    tray,
    hostTray,
    cookie,
    received,
    crowd,
  }
}
type Courtyard = ReturnType<typeof prepareCourtyard>

export function express(actor: Actor, t: number, cues: Partial<typeof EXPRESSION_REST>) {
  softenInvitationNeck(actor.cast)
  const blink = Math.max(0, 1 - Math.abs((t % 3.13) - 1.18) / 0.105)
  drawExpressionFace(
    actor.face,
    { ...EXPRESSION_REST, ...cues, eye: (cues.eye ?? 0.93) * (1 - 0.91 * blink) },
    260 + t,
  )
}

export function reach(
  cast: CastModel,
  target: { side: number; point: THREE.Vector3; weight: number },
) {
  const { side, point, weight } = target
  const root = cast.rig.arms[side]
  const hinge = cast.model.joints.elbows[side]
  const end = cast.model.joints.hands[side]
  const pole = cast.model.root.localToWorld(new THREE.Vector3(side ? 0.39 : -0.39, 0.82, 0.08))
  reachHumanLimb({ root, hinge, end }, point, { weight, pole, reference: root.quaternion.clone() })
  humanHandRig(end)?.pose('book', weight)
}

export function stillFeet(
  cast: CastModel,
  yaw: number,
  surface?: number | ((x: number, z: number) => number),
) {
  cast.model.joints.feet.forEach((_, side) => {
    const point = new THREE.Vector3(side ? 0.088 : -0.088, 0, side ? 0.061 : -0.012)
      .applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw)
      .add(cast.model.root.position)
    const level = typeof surface === 'function' ? surface(point.x, point.z) : (surface ?? 0)
    point.y = level + 0.049
    placeKuroroFoot(cast, { point, yaw, pitch: 0 }, side)
  })
}

function host(stage: Courtyard, t: number, jaw: number) {
  const { lisores, hostTray } = stage
  const { cast } = lisores
  const { model } = cast
  const wave = accent(t, [2.41, 3.02, 5.18, 5.84])
  const offer = accent(t, [7.6, 8.44, 9.69, 10.77])
  const check = smoothstep(t, 15.06, 16.68)
  model.root.position.set(-1.85, 0, -0.47)
  model.root.rotation.y = 0.42
  model.animate(260 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.11 * offer
      rig.torso.rotation.y += 0.21 * wave + 0.43 * check
      rig.head.rotation.y += 0.19 * wave + 0.46 * check
      rig.head.rotation.x += 0.11 * offer - 0.13 * wave
      rig.arms[1].rotation.set(-0.25 - 1.72 * wave - 0.78 * offer, -0.18, 0.16 + 0.29 * wave)
      model.joints.elbows[1].rotation.x = -0.34 - 0.82 * wave + 0.12 * offer
      rig.arms[1].rotation.z += 0.12 * wave * Math.sin(t * 11)
    },
  })
  settleOn(model.root, model.joints.feet)
  hostTray.position.set(0, 0.96 + 0.034 * offer, 0.32 + 0.058 * offer)
  hostTray.rotation.set(-0.035 * offer, 0.036 * check, 0)
  for (const [side, signed] of [-1, 1].entries())
    reach(cast, {
      side,
      weight: 1,
      point: hostTray.localToWorld(new THREE.Vector3(signed * 0.195, -0.035, 0.024)),
    })
  express(lisores, t, { jaw, smile: 0.4 + 0.27 * wave, brow: 0.24 * check, gaze: 0.29 * check })
}

function welcome(stage: Courtyard, t: number, jaw: number) {
  const { kuroro, tray } = stage
  const { cast } = kuroro
  const { model } = cast
  const offer = accent(t, [10.26, 10.99, 12.68, 13.51])
  const tap = accent(t, [14.5, 14.68, 14.77, 15.05])
  const recognize = smoothstep(t, 14.87, 15.76)
  model.root.position.set(-0.94, 0, -0.26)
  model.root.rotation.y = 0.54 + 0.28 * recognize
  model.animate(260 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.1 * offer - 0.09 * tap
      rig.figure.rotation.z -= 0.09 * tap
      rig.torso.rotation.y += 0.34 * recognize
      rig.head.rotation.x += 0.18 * offer - 0.23 * tap - 0.14 * recognize
      rig.head.rotation.y += 0.68 * recognize
      rig.arms[0].rotation.set(-0.59, 0.1, -0.24)
      rig.arms[1].rotation.set(-0.59, -0.1, 0.24)
      model.joints.elbows.forEach((joint) => (joint.rotation.x = -0.77))
    },
  })
  settleOn(model.root, model.joints.feet)
  stillFeet(cast, 0.54)
  tray.position.set(-0.027 * recognize, 0.78 + 0.093 * offer + 0.03 * tap, 0.29 + 0.075 * offer)
  tray.rotation.set(-0.09 * offer, -0.12 * recognize, 0.058 * tap)
  for (const [side, signed] of [-1, 1].entries())
    reach(cast, {
      side,
      weight: 1,
      point: tray.localToWorld(new THREE.Vector3(signed * 0.206, -0.046, 0.01)),
    })
  express(kuroro, t, {
    jaw,
    smile: 0.56 * (1 - recognize) + 0.09,
    eye: 0.89 + 0.58 * tap + 0.21 * recognize,
    brow: 0.59 * tap + 0.21 * recognize,
    mouthPress: 0.31 * recognize,
    gaze: 0.44 * recognize,
  })
}

function visitorsAtGate(stage: Courtyard, t: number) {
  stage.visitors.forEach(({ actor, route }, index) => {
    pacePaku(actor.cast, t, {
      route,
      glance: -0.31 * accent(t, [6.9 + index, 7.66 + index, 9.3 + index, 10.8 + index]),
      relaxedWalk: true,
    })
    if (route === cookieRoute) shareCookie(stage, t)
    express(actor, t + index * 0.59, { smile: 0.47, brow: 0.12 })
  })
}

function shareCookie(stage: Courtyard, t: number) {
  const { cast } = stage.visitors[1].actor
  const pause = accent(t, [10.31, 11.28, 12.48, 13.04])
  const pick = accent(t, [10.89, 11.55, 11.69, 12.06])
  const hold = accent(t, [11.55, 12.13, 12.58, 13.34])
  const { rig, model } = cast
  rig.head.rotation.y += 0.62 * pause
  rig.head.rotation.x += 0.25 * pick
  rig.torso.rotation.y += 0.29 * pause
  rig.arms[1].rotation.x -= 0.57 * hold
  model.joints.elbows[1].rotation.x -= 0.98 * hold
  const cookieAt = stage.cookie.getWorldPosition(new THREE.Vector3())
  reach(cast, {
    side: 1,
    weight: pick,
    point: cookieAt.add(new THREE.Vector3(0.026, 0.034, 0.012)),
  })
  humanHandRig(model.joints.hands[1])?.pose('guard', 0.73 * Math.max(pick, hold))
  stage.cookie.visible = t < 11.61
  stage.received.visible = !stage.cookie.visible
  stage.received.position.set(0.004, -0.024, 0.017)
  stage.received.rotation.set(Math.PI / 2, 0, 0)
}

const uvoRoute = stride({
  start: 13.41,
  x: -0.39,
  z: -2.25,
  distance: -1.6,
  duration: 1.47,
  yaw: -0.59,
})
const phinksRoute = stride({
  start: 17.63,
  x: 0.39,
  z: -2.96,
  distance: -1.84,
  duration: 1.48,
  yaw: -0.65,
})
const feitanRoute = stride({
  start: 17.65,
  x: 1.02,
  z: -2.99,
  distance: -1.81,
  duration: 1.55,
  yaw: -0.52,
})

function challenge(stage: Courtyard, t: number, voice: Voice) {
  const { uvo, phinks, feitan, kuroro, salassa } = stage
  const contact = accent(t, [14.12, 14.55, 15.38, 15.92])
  const respond = accent(t, [17.91, 18.27, 19.45, 20.1])
  const lean = smoothstep(t, 14.25, 15.08)
  const threat = accent(t, [15.78, 16.45, 17.68, 18.43])
  const { cast } = uvo
  pacePaku(cast, t, { route: uvoRoute, glance: 0, relaxedWalk: true })
  cast.rig.figure.rotation.x += 0.11 * lean
  cast.rig.torso.rotation.y -= 0.21 * lean
  cast.rig.head.rotation.y -= 0.19 * lean + 0.12 * threat
  cast.rig.head.rotation.x += 0.14 * lean - 0.12 * threat
  const shoulder = kuroro.cast.rig.arms[1]
    .getWorldPosition(new THREE.Vector3())
    .add(new THREE.Vector3(0.067, 0.082, 0.085))
  reach(cast, { side: 0, weight: contact, point: shoulder })
  const hand = cast.model.joints.hands[0]
  humanHandRig(hand)?.pose('guard', 0.92 * contact)
  const handWorld = hand.getWorldQuaternion(new THREE.Quaternion())
  const fingerAxis = new THREE.Vector3(0, -1, 0).applyQuaternion(handWorld)
  const overShoulder = new THREE.Vector3(-0.19, -0.94, 0.29).normalize()
  const swing = new THREE.Quaternion().setFromUnitVectors(fingerAxis, overShoulder)
  const handLocal = hand
    .parent!.getWorldQuaternion(new THREE.Quaternion())
    .invert()
    .multiply(swing.multiply(handWorld))
  hand.quaternion.slerp(handLocal, contact)
  cast.rig.arms[1].rotation.x -= 0.31 * threat
  cast.model.joints.elbows[1].rotation.x -= 0.76 * threat
  express(uvo, t, {
    jaw: voice[3] ?? 0,
    brow: 0.18 * lean + 0.38 * threat,
    eye: 0.88 - 0.21 * threat,
    smile: 0.19 * lean + 0.71 * threat,
    mouthSkew: 0.32 * threat,
    cheekRaise: 0.42 * threat,
  })

  pacePaku(phinks.cast, t, { route: phinksRoute, glance: -0.35 * respond, relaxedWalk: true })
  phinks.cast.rig.torso.rotation.x += 0.09 * respond
  phinks.cast.rig.arms[0].rotation.x -= 0.43 * respond
  phinks.cast.model.joints.elbows[0].rotation.x -= 0.57 * respond
  express(phinks, t, { jaw: voice[4] ?? 0, brow: 0.3 * respond, smile: 0.38 * respond })
  pacePaku(feitan.cast, t, { route: feitanRoute, glance: -0.19 * respond, relaxedWalk: true })
  express(feitan, t, { gaze: -0.28 * respond, brow: -0.21 })

  salassa.cast.model.root.position.set(-2.53, 0, -0.77)
  salassa.cast.model.root.rotation.y = 2.1
  salassa.cast.model.animate(260 + t, 'idle', {
    motion(rig) {
      rig.torso.rotation.y += 0.27 * lean
      rig.figure.rotation.x += 0.098 * lean
      rig.head.rotation.y += 0.45 * lean
      rig.head.rotation.x -= 0.14 * lean
    },
  })
  settleOn(salassa.cast.model.root, salassa.cast.model.joints.feet)
  express(salassa, t, { eye: 0.89 + 0.24 * lean, smile: 0.19 - 0.16 * lean })
  uvo.cast.model.root.visible = t >= 13.5
  phinks.cast.model.root.visible = t >= friendsArrival
  feitan.cast.model.root.visible = t >= friendsArrival
}

export function screeningCourtyardFrame(court: Courtyard, t: number, voice: Voice) {
  host(court, t, voice[5] ?? 0)
  welcome(court, t, voice[2] ?? 0)
  visitorsAtGate(court, t)
  playScreeningCrowd(court.crowd, t)
  challenge(court, t, voice)
}

export function screeningCourtyardEnd(camera: THREE.PerspectiveCamera, court: Courtyard) {
  return courtyardCamera(camera, court, 20)
}

export function prepareScreeningDay() {
  const recording = prepareRecordingRoom()
  const court = prepareCourtyard()
  const cassetteScene = new THREE.Scene()
  cassetteScene.background = new THREE.Color(0xdfd7c6)
  const vhs = tape()
  vhs.rotation.set(-0.17, -0.24, 0.49)
  const light = new THREE.DirectionalLight(0xffeed9, 2.65)
  light.position.set(-1, 2, 3)
  cassetteScene.add(vhs, light, new THREE.HemisphereLight(0xebe6d7, 0x585143, 1.4))
  return {
    camera(camera: THREE.PerspectiveCamera, time: number) {
      const t = time - 260
      if (t < 0.24) return recordingRoomCamera(camera, takeHandoff + t)
      if (t >= churchCut) return courtyardCamera(camera, court, t)
      if (t >= cassetteCut) {
        const close = smoothstep(t, cassetteCut, churchCut)
        camera.position.set(0.018, 0.032, 0.46 - 0.034 * close)
        camera.lookAt(0, -0.003, 0)
        return 43
      }
      const close = smoothstep(t, 0.24, cassetteCut)
      camera.position.set(1.3 + 0.05 * close, 1.28 + 0.01 * close, 1.48 - 0.06 * close)
      camera.lookAt(0.19, 1.12 + 0.02 * close, 0.62)
      return 49
    },
    play(time: number, voice: Voice) {
      const t = time - 260
      if (t < cassetteCut) {
        playRecordingRoom(recording, takeHandoff + t, voice)
        return
      }
      if (t >= churchCut) screeningCourtyardFrame(court, t, voice)
    },
    scene(time: number) {
      const t = time - 260
      if (t < cassetteCut) return recording.av.scene
      return t < churchCut ? cassetteScene : court.scene
    },
    feed(renderer: THREE.WebGLRenderer, time: number) {
      if (time - 260 < cassetteCut) recordingRoomFeed(recording, renderer, takeHandoff + time - 260)
    },
  }
}
