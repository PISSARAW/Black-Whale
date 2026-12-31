import * as THREE from 'three'
import { addHumanHandRig, humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { holdDinoBook, prepareDinoBook } from './openingFirstScriptBook'
import {
  buildFounder,
  buildSupporting,
  type CastModel,
} from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { ensembleSupporting } from '../../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { namedSupporting } from './cast/namedSupporting'
import { accent, pacePaku } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import {
  express,
  prepareCourtyard,
  reach,
  screeningCourtyardEnd,
  screeningCourtyardFrame,
  stillFeet,
} from './openingScreeningDay'
import { playCookieRush, prepareCookieRush } from './openingScreeningWelcome'
import { cookieCallCamera } from './openingScreeningCamera'

const { smoothstep, lerp } = THREE.MathUtils
type Voice = readonly (number | undefined)[]
type Route = Parameters<typeof pacePaku>[2]['route']
type Key = Route['keys'][number]
const rush = [30, 31, 32, 33] as const

const salassaRoute: Route = {
  keys: [
    [0.32, -2.53, -0.77, 0, 0],
    [1.32, -2.29, 0.13, 0.61, 0.92],
    [2.23, -1.56, 0.6, 0.91, 0.13],
    [3.3, -0.68, 0.54, 0, 0],
    [3.65, -0.52, 0.53, 0.79, 0],
    [4.35, 0.25, 0.19, 0.93, -0.72],
    [4.91, 0.61, -0.08, 0, 0],
    [10.24, 0.61, -0.08, 0, 0],
    [10.89, 0.65, 0.57, 0, 0.83],
    [11.54, 0.6, 0.89, -0.32, 0.3],
    [12.42, 0.31, 1.01, -0.12, -0.1],
    [13.32, 0.05, 0.85, -0.38, -0.09],
    [14.08, -0.28, 0.75, 0, 0],
  ],
  contacts: [
    0.46, 0.86, 1.28, 1.67, 2.01, 2.35, 2.72, 3.04, 3.28, 3.65, 3.99, 4.29, 4.63, 4.9, 10.24, 10.56,
    10.91, 11.25, 11.56, 11.91, 12.24, 12.62, 12.98, 13.34, 13.7, 14.06, 14.28,
  ],
  heading: [2.1, -2.64],
  rush,
}

const phinksRoute: Route = {
  keys: [
    [10.35, 0.39, -1.12, 0, 0],
    [10.72, 0.59, -0.68, 0.37, 0.96],
    [11.18, 0.82, -0.09, 0, 0],
  ],
  contacts: [10.47, 10.78, 11.14, 11.34],
  heading: [-0.65, 0.35],
  rush,
}

function arrival(first: Key, last: Key, yaw: number): Route {
  return {
    keys: [first, last],
    contacts: Array.from({ length: 10 }, (_, step) => lerp(first[0], last[0] + 0.12, step / 9)),
    rush,
    heading: [yaw, yaw],
  }
}

const guestRoute = arrival([9.11, 2.99, 2.14, -0.45, -0.38], [12.64, 1.36, 0.53, 0, 0], -2.26)
const pakuRoute = arrival([12.7, -3.73, 1.82, 0.43, -0.23], [16.12, -1.65, 0.12, 0, 0], 1.61)
const sheeraRoute = arrival([12.95, -3.74, 2.56, 0.43, -0.25], [16.5, -1.67, 1.04, 0, 0], 1.63)
const feitanFollowing = arrival([10.32, 1.02, -1.18, 0, 0], [11.34, 1.47, -0.21, 0, 0], 0.16)

type Court = ReturnType<typeof prepareCourtyard>
type Actor = Court['kuroro']

function addCast(court: Court) {
  const visitor = ensembleSupporting.find((actor) => actor.id === 'young-auditorium-spectator')!
  const guest = addInvitationActor(
    court.scene,
    buildSupporting({
      ...visitor,
      id: 'guest-at-the-cookie-tray',
      profile: {
        ...visitor.profile,
        shirt: 0x929978,
        jacket: 0x657a64,
        hair: 0x382c29,
        signatures: [],
      },
    }),
  )
  const paku = addInvitationActor(
    court.scene,
    buildFounder(
      foundersKuroro.find((actor) => actor.id === 'pakunoda')!,
      'child',
    ),
  )
  const sheera = addInvitationActor(
    court.scene,
    buildSupporting(namedSupporting.find((actor) => actor.id === 'sheila')!),
  )
  const book = prepareDinoBook(sheera.cast)
  const offered = court.tray.getObjectByName('cookie-offered-by-phinks')!
  const cookie = offered.clone()
  offered.name = 'cookie-offered-by-phinks'
  cookie.name = 'cookie-from-phinks'
  cookie.visible = false
  guest.cast.model.joints.hands[1].add(cookie)
  return { guest, paku, sheera, feitan: court.feitan, cookie, offered, book }
}

type Cast = ReturnType<typeof addCast>

function salassa(actor: Actor, t: number, jaw: number) {
  const { cast } = actor
  const { rig, model } = cast
  pacePaku(cast, t, { route: salassaRoute, glance: 0, relaxedWalk: true })
  const interrupt = smoothstep(t, 0.08, 0.76)
  const offer = accent(t, [4.24, 4.98, 8.97, 9.75])
  const silent = accent(t, [4.63, 4.99, 6.44, 6.72])
  const lifted = accent(t, [14.35, 15.26, 17.28, 18.43])
  const bounce = accent(t, [15.15, 15.38, 15.58, 16.03])
  const turn = smoothstep(t, 12.85, 14.14)
  const forward = accent(t, [2.71, 3.41, 3.86, 4.48])
  const carry = accent(t, [2.67, 3.28, 9.6, 10.36])
  const clockwise = Math.atan2(
    Math.sin(-2.97 - model.root.rotation.y),
    Math.cos(-2.97 - model.root.rotation.y),
  )
  model.root.rotation.y += clockwise * carry + 0.13 * turn
  rig.figure.rotation.x += 0.1 * forward + 0.12 * offer - 0.09 * bounce
  rig.torso.rotation.y += 0.16 * offer - 0.34 * turn
  rig.torso.rotation.z *= 1 - 0.75 * carry
  rig.head.rotation.y += 0.45 * (1 - interrupt) - 0.12 * interrupt + 0.23 * offer + 0.11 * turn
  rig.head.rotation.x += 0.18 * forward - 0.2 * offer - 0.1 * bounce
  if (t >= 14.18) {
    for (const [side, signed] of [-1, 1].entries()) {
      rig.arms[side].rotation.set(
        -0.2 - 0.92 * lifted,
        signed * 0.17,
        signed * (0.18 + 0.58 * lifted),
      )
      model.joints.elbows[side].rotation.x = -0.32 - 1.13 * lifted
      pointThumbUp(model.joints.hands[side], lifted)
    }
    stillFeet(cast, -2.64)
  }
  express(actor, 20 + t, {
    jaw,
    eye: 0.87 + 0.22 * offer + 0.17 * bounce,
    brow: 0.46 * offer + 0.28 * lifted,
    smile: 0.17 + 0.43 * interrupt + 0.28 * lifted - 0.47 * silent,
    mouthPress: 0.17 * silent,
    cheekRaise: 0.21 + 0.43 * lifted,
    gazeY: -0.4 * forward + 0.22 * offer,
  })
}

function pointThumbUp(hand: THREE.Object3D, amount: number) {
  const grip = humanHandRig(hand)!
  grip.pose('thumbs-up', amount)
  const base = grip.thumb.proximal.getWorldPosition(new THREE.Vector3())
  const tip = grip.thumb.distal.getWorldPosition(new THREE.Vector3())
  const turn = new THREE.Quaternion().setFromUnitVectors(
    tip.sub(base).normalize(),
    THREE.Object3D.DEFAULT_UP,
  )
  const parent = hand.parent!.getWorldQuaternion(new THREE.Quaternion())
  const raised = parent.clone().invert().multiply(turn).multiply(parent).multiply(hand.quaternion)
  hand.quaternion.slerp(raised, 0.86 * amount)
}

function phinks(actor: Actor, t: number, jaw: number) {
  const { cast } = actor
  const { rig, model } = cast
  if (t >= 10.35) pacePaku(cast, t, { route: phinksRoute, glance: 0, relaxedWalk: true })
  const caught = accent(t, [4.82, 5.5, 6.11, 6.72])
  const hesitate = accent(t, [7.12, 8.1, 9.34, 10.22])
  const basketLook = accent(t, [4.28, 4.92, 8.87, 9.24])
  const call = accent(t, [10.99, 11.38, 12.76, 13.29])
  const swallow = accent(t, [9.87, 10.02, 10.1, 10.25])
  const yieldToRizole = accent(t, [10.14, 10.28, 10.32, 10.56])
  const lookToRizole = accent(t, [9.48, 9.73, 10.08, 10.38])
  const endGesture = 1 - smoothstep(t, 0, 0.64)
  rig.figure.rotation.x += -0.12 * caught + 0.045 * call
  rig.torso.rotation.y += 0.31 * basketLook - 0.16 * hesitate + 0.09 * call - 0.12 * lookToRizole
  rig.torso.rotation.x -= 0.055 * swallow
  rig.arms[0].rotation.x -= 0.14 * endGesture + 0.44 * caught
  model.joints.elbows[0].rotation.x -= 0.73 * caught
  rig.head.rotation.x +=
    0.22 * caught + 0.11 * hesitate - 0.1 * call - 0.23 * swallow + 0.23 * yieldToRizole
  rig.head.rotation.y += 0.53 * basketLook - 0.21 * hesitate - 0.51 * lookToRizole
  express(actor, 20 + t, {
    jaw,
    eye: 0.87 + 0.38 * caught + 0.26 * call,
    brow: 0.6 * caught + 0.27 * hesitate - 0.26 * swallow,
    smile: 0.12 + 0.38 * call + 0.18 * smoothstep(t, 9.3, 10.1),
    gazeY: -0.46 * caught + 0.19 * call,
    mouthPress: 0.79 * swallow + 0.49 * yieldToRizole,
  })
}

function witnesses(court: Court, t: number, jaw: number) {
  const { uvo, kuroro, lisores } = court
  const insist = accent(t, [9.18, 9.53, 10.05, 10.44])
  lisores.cast.rig.torso.rotation.y += 0.24 * insist
  lisores.cast.rig.head.rotation.y += 0.62 * insist
  lisores.cast.rig.head.rotation.x -= 0.14 * insist
  express(lisores, 20 + t, {
    eye: 0.91 - 0.18 * insist,
    gaze: 0.35 * insist,
    brow: 0.37 * insist,
    mouthPress: 0.53 * insist,
  })
  const watch = smoothstep(t, 1.35, 2.57)
  const reaction = accent(t, [0.2, 0.44, 0.87, 1.31])
  const acknowledge = accent(t, [16.9, 17.14, 17.33, 17.69])
  const soften = smoothstep(t, 10.64, 12.17)
  const reply = smoothstep(t, 13.4, 14.83)
  uvo.cast.rig.torso.rotation.y += 0.31 * watch - 0.14 * soften
  uvo.cast.rig.head.rotation.y += 0.51 * watch - 0.43 * reply
  uvo.cast.rig.head.rotation.x -= 0.15 * watch
  express(uvo, 20 + t, { eye: 0.9 + 0.16 * watch, smile: 0.16 + 0.15 * soften, brow: 0.18 * watch })

  const { rig, model } = kuroro.cast
  const pass = accent(t, [2.4, 3.08, 3.6, 4.2])
  model.root.rotation.y -= 0.51 * pass
  rig.figure.rotation.x += 0.13 * pass
  stillFeet(kuroro.cast, 0.54)
  const free = smoothstep(t, 3.1, 3.94)
  rig.torso.rotation.y -= 0.41 * watch + 0.1 * reply
  rig.head.rotation.y +=
    0.31 * reaction - 0.73 * watch - 0.16 * reply + 0.42 * smoothstep(t, 14.09, 14.7)
  rig.head.rotation.x += 0.2 * watch - 0.32 * reply - 0.079 * reaction + 0.2 * acknowledge
  for (const [side, signed] of [-1, 1].entries()) {
    rig.arms[side].rotation.x = lerp(rig.arms[side].rotation.x, -0.14, free)
    rig.arms[side].rotation.z = lerp(rig.arms[side].rotation.z, signed * 0.13, free)
    model.joints.elbows[side].rotation.x = lerp(model.joints.elbows[side].rotation.x, -0.28, free)
  }
  express(kuroro, 20 + t, {
    jaw,
    eye: 0.91 + 0.29 * reaction + 0.25 * watch - 0.19 * reply,
    brow: 0.33 * watch - 0.1 * reply - 0.22 * reaction,
    mouthPress: 0.31 * reaction,
    gazeY: -0.36 * watch + 0.22 * reply,
    smile: 0.08 + 0.42 * soften + 0.14 * acknowledge,
  })
}

function orientPalm(
  hand: THREE.Object3D,
  tray: THREE.Object3D,
  grip: { side: number; facing: number; weight: number },
) {
  const { side, facing, weight } = grip
  const world = tray.getWorldQuaternion(new THREE.Quaternion())
  const fingers = new THREE.Vector3(-0.2 * side * facing, 0.04, facing)
    .normalize()
    .applyQuaternion(world)
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(world)
  const right = up.clone().cross(fingers).normalize()
  up.copy(fingers).cross(right).normalize()
  const basis = new THREE.Matrix4().makeBasis(right, fingers.negate(), up)
  const parent = hand.parent!.getWorldQuaternion(new THREE.Quaternion())
  const rotation = parent.invert().multiply(new THREE.Quaternion().setFromRotationMatrix(basis))
  hand.quaternion.rotateTowards(rotation, 1.24 * weight)
  humanHandRig(hand)?.pose('book', 0.86 * weight)
}

function gripTray(
  cast: CastModel,
  handoff: { tray: THREE.Object3D; weight: number; facing: number; edge: number },
) {
  const { tray, weight, facing, edge } = handoff
  if (weight <= 0) return
  const { model, rig } = cast
  for (const [side, signed] of [-1, 1].entries()) {
    const root = rig.arms[side]
    const hinge = model.joints.elbows[side]
    const end = model.joints.hands[side]
    const home = end.getWorldPosition(new THREE.Vector3())
    const handle = new THREE.Vector3(signed * facing * 0.23, -0.055, -facing * edge)
    const target = home.lerp(tray.localToWorld(handle), weight)
    target.y -= 0.071 * Math.sin(Math.PI * weight)
    const pole = model.root.localToWorld(new THREE.Vector3(0.37 * signed, 0.62, 0.015))
    reachHumanLimb({ root, hinge, end }, target, { pole, reference: root.quaternion.clone() })
    orientPalm(end, tray, { side: signed, facing, weight })
  }
}

function passTray(court: Court, t: number) {
  const { tray, kuroro } = court
  const start = new THREE.Vector3(-0.746, 0.794, -0.042)
  const startYaw = 0.7
  const meet = smoothstep(t, 2.85, 3.39)
  const fetch = smoothstep(t, 3.5, 4.12)
  const share = smoothstep(t, 10.19, 10.74)
  const lift = accent(t, [4.26, 4.99, 9.64, 10.62])
  const orange = court.salassa.cast.model.root.position
  const phinks = court.phinks.cast.model.root.position
  const overhead = accent(t, [10.63, 11.28, 12.41, 12.97])
  // The return follows the same path so the bottom also clears his hair on the way down.
  const overHead = smoothstep(overhead, 0.87, 1)
  const serve = smoothstep(t, 12.61, 13.06)
  const crown = court.phinks.cast.rig.head.localToWorld(new THREE.Vector3(0, 0.19, 0))
  const swap = new THREE.Vector3(-0.782, 0.807, 0.069)
  const salassaAt = new THREE.Vector3(
    orange.x - 0.038 - 0.066 * lift,
    0.835 + 0.303 * lift,
    orange.z - 0.347 - 0.107 * lift,
  )
  const phinksAt = new THREE.Vector3(
    phinks.x + 0.067 * serve,
    lerp(0.87 + 0.017 * serve, crown.y + 0.105, overhead),
    lerp(phinks.z + 0.338, crown.z + 0.126, overHead),
  )
  const point = start.lerp(swap, meet).lerp(salassaAt, fetch).lerp(phinksAt, share)
  tray.position.copy(kuroro.cast.model.root.worldToLocal(point))
  const yaw = lerp(lerp(startYaw, 0.07, meet), 0.12 + 0.15 * serve, share)
  tray.rotation.set(
    -0.033 * lift + 0.016 * serve,
    yaw - kuroro.cast.model.root.rotation.y,
    0.021 * lift,
  )
  gripTray(kuroro.cast, { tray, weight: 1 - smoothstep(t, 3.4, 3.82), facing: 1, edge: 0.09 })
  gripTray(court.salassa.cast, {
    tray,
    weight: accent(t, [2.72, 3.43, 10.47, 10.86]),
    facing: -1,
    edge: 0.09,
  })
  gripTray(court.phinks.cast, { tray, weight: smoothstep(t, 10.17, 10.72), facing: 1, edge: 0.09 })
}

const entranceRoutes = [
  arrival([0.31, 0.51, -4.96, 0, -0.88], [3.7, 0.51, -7.95, 0, 0], Math.PI),
  arrival([0.76, -0.14, -2.63, 0, -0.86], [6.8, -0.14, -8.13, 0, 0], Math.PI),
  arrival([0.61, 0.91, -4.61, 0, -0.83], [4.6, 0.91, -8.21, 0, 0], Math.PI),
]

function throughTheDoor(court: Court, t: number) {
  for (const [index, { actor }] of court.visitors.entries()) {
    const route = entranceRoutes[index]
    pacePaku(actor.cast, t, { route, glance: 0, relaxedWalk: true })
    express(actor, 20 + t, { smile: 0.38 })
  }
}

function lateArrivals(cast: Cast, t: number, voice: Voice) {
  pacePaku(cast.guest.cast, t, { route: guestRoute, glance: 0, relaxedWalk: true })
  const pick = accent(t, [12.7, 13.06, 13.18, 13.47])
  const { offered } = cast
  const at = offered.getWorldPosition(new THREE.Vector3())
  const hand = cast.guest.cast.model.joints.hands[1]
  reach(cast.guest.cast, {
    side: 1,
    weight: pick,
    point: at.clone().add(new THREE.Vector3(0.046, 0.028, 0.011)),
  })
  const take = smoothstep(t, 13.14, 13.31)
  humanHandRig(hand)?.pose('book', Math.max(pick, take))
  offered.visible = t < 13.14
  cast.cookie.visible = !offered.visible
  cast.cookie.position.copy(
    hand.worldToLocal(at).lerp(new THREE.Vector3(0.008, -0.039, 0.018), take),
  )
  cast.cookie.rotation.set(Math.PI / 2, 0, 0)
  cast.guest.cast.model.root.visible = t >= 9.11
  express(cast.guest, 20 + t, { smile: 0.38 + 0.28 * pick, gazeY: -0.26 * pick })

  for (const [actor, route, jaw] of [
    [cast.paku, pakuRoute, voice[6]],
    [cast.sheera, sheeraRoute, voice[8]],
  ] as const) {
    actor.cast.model.root.visible = t >= route.keys[0][0]
    pacePaku(actor.cast, t, { route, glance: 0, relaxedWalk: true })
    const tease = accent(t, [17.02, 17.63, 19.34, 19.99])
    actor.cast.rig.head.rotation.x -= 0.16 * tease
    actor.cast.rig.head.rotation.z += 0.11 * tease
    actor.cast.rig.torso.rotation.y += 0.2 * tease
    express(actor, 20 + t, { jaw: jaw ?? 0, smile: 0.28 + 0.43 * tease, brow: 0.29 * tease })
  }
  holdDinoBook(cast.sheera.cast, cast.book, 0.08 * smoothstep(t, 17.45, 18.18))
  if (t >= 10.32) {
    pacePaku(cast.feitan.cast, t, { route: feitanFollowing, glance: -0.08, relaxedWalk: true })
    express(cast.feitan, 20 + t, { gaze: -0.42, brow: 0.11 })
  }
}

function interventionCamera(camera: THREE.PerspectiveCamera, court: Court, t: number) {
  if (t < 0.24) return screeningCourtyardEnd(camera, court)
  if (t < 1.23) {
    const head = court.kuroro.cast.rig.head.getWorldPosition(new THREE.Vector3())
    camera.position.copy(head).add(new THREE.Vector3(0.72, 0.035, 0.83))
    camera.lookAt(head.x + 0.012, head.y - 0.033, head.z)
    return 57
  }
  if (t < 3.08) {
    const follow = smoothstep(t, 0.32, 3.08)
    camera.position.set(-2.51 + 0.83 * follow, 1.39, 2.66 + 0.07 * follow)
    camera.lookAt(-1.64 + 0.57 * follow, 1.04, -0.16 + 0.65 * follow)
    return 32
  }
  if (t < 4.21) {
    const lean = smoothstep(t, 3.08, 4.21)
    camera.position.set(-1.65 + 0.11 * lean, 1.57, 1.72)
    camera.lookAt(-0.67, 0.91, 0.18)
    return 41
  }
  if (t < 6.55) {
    const follow = smoothstep(t, 4.21, 4.96)
    camera.position.set(2.18 - 0.13 * follow, 1.36 + 0.08 * follow, -0.26 - 0.09 * follow)
    camera.lookAt(0.45 + 0.19 * follow, 1.18 + 0.02 * follow, -0.5 - 0.14 * follow)
    return 40
  }
  if (t < 9.45) {
    camera.position.set(2.39, 1.47, 0.35)
    camera.lookAt(0.62, 1.12, -0.57)
    return 34
  }
  if (t < 13.55) return cookieCallCamera(camera, court, t)
  if (t < 17.67) {
    const linger = smoothstep(t, 13.55, 17.67)
    camera.position.set(-1.25 + 0.08 * linger, 1.44 - 0.03 * linger, 1.49 + 0.06 * linger)
    camera.lookAt(-0.48 + 0.03 * linger, 1.12 + 0.02 * linger, 0.39)
    return 30
  }
  const linger = smoothstep(t, 17.67, 20)
  camera.position.set(0.2 + 0.12 * linger, 1.75 + 0.02 * linger, 2.15 - 0.09 * linger)
  camera.lookAt(-1.13, 1.09, 0.36)
  return 31
}

export function prepareSalassaIntervention() {
  const court = prepareCourtyard()
  const cast = addCast(court)
  const crowd = prepareCookieRush(court.crowd)

  for (const {
    cast: { model, profile },
  } of [court.salassa, court.kuroro, court.phinks, cast.guest, cast.sheera])
    for (const side of ['left', 'right'] as const)
      addHumanHandRig({ THREE, root: model.root, profile, side })
  return {
    actors: { kuroro: court.kuroro, salassa: court.salassa, paku: cast.paku, sheera: cast.sheera },
    camera: (camera: THREE.PerspectiveCamera, time: number) =>
      interventionCamera(camera, court, time - 280),
    scene: () => court.scene,
    play(time: number, voice: Voice) {
      const t = time - 280
      screeningCourtyardFrame(court, 20, [])
      if (t < 0.02) {
        passTray(court, t)
        cast.offered.visible = true
        cast.cookie.visible = false
        cast.guest.cast.model.root.visible = false
        cast.paku.cast.model.root.visible = false
        cast.sheera.cast.model.root.visible = false
        return
      }
      salassa(court.salassa, t, voice[9] ?? 0)
      phinks(court.phinks, t, voice[4] ?? 0)
      witnesses(court, t, voice[2] ?? 0)
      throughTheDoor(court, t)
      passTray(court, t)
      lateArrivals(cast, t, voice)
      playCookieRush(crowd, t)
    },
  }
}
