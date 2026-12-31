import * as THREE from 'three'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { settleOn } from '../../succession-opening/onirique/contact'
import { buildFounder, buildSupporting } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { foundersUvo } from '../../../src/lib/scenery/meteor-city/cast/foundersUvo'
import { namedSupporting } from './cast/namedSupporting'
import { trackCentre } from '../../../src/lib/scenery/meteor-city/dump'
import { accent } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import { buildOpeningMotorcycle } from './openingMotorcycle'
import { express, reach, stillFeet } from './openingScreeningDay'
import { makeDumpSet } from './openingSet'
import { portrait } from './openingTroupeBeginningsCamera'

type Voice = readonly (number | undefined)[]
const { smoothstep, lerp } = THREE.MathUtils
const bagAt = new THREE.Vector3(0.56, 0.046, -18.44)
const travelStart = 11.6
const secondStart = -9.2
const stopZ = -18.2

export function prepareForestJourney() {
  const { scene } = makeDumpSet()
  const bike = buildOpeningMotorcycle(scene)
  const kuroro = addInvitationActor(
    scene,
    buildFounder(
      foundersKuroro.find(({ id }) => id === 'chrollo-lucilfer')!,
      'child',
    ),
  )
  const uvo = addInvitationActor(
    scene,
    buildFounder(
      foundersUvo.find(({ id }) => id === 'uvogin')!,
      'child',
    ),
  )
  const sharl = addInvitationActor(
    scene,
    buildFounder(
      foundersKuroro.find(({ id }) => id === 'shalnark')!,
      'child',
    ),
  )
  const paku = addInvitationActor(
    scene,
    buildFounder(
      foundersKuroro.find(({ id }) => id === 'pakunoda')!,
      'child',
    ),
  )
  const donor = buildSupporting(namedSupporting.find(({ id }) => id === 'sarasa')!)
  const bag = new THREE.Group()
  const purse = donor.model.root.getObjectByName('salassa-heart-bag')!
  bag.add(purse.clone())
  bag.children[0].position.set(0, 0, 0)
  const strap = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, 0.048, 0.014),
    new THREE.Vector3(-0.14, 0.2, 0.012),
    new THREE.Vector3(0.033, 0.31, 0.01),
    new THREE.Vector3(0.23, 0.23, 0.013),
    new THREE.Vector3(0.15, 0.12, 0.014),
    new THREE.Vector3(0.06, 0.047, 0.013),
  ])
  bag.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(strap, 32, 0.009, 7),
      new THREE.MeshStandardMaterial({ color: 0x714842 }),
    ),
  )
  scene.add(bag)
  return { scene, bike, kuroro, uvo, sharl, paku, bag }
}

type Journey = ReturnType<typeof prepareForestJourney>
function motorcycle(stage: Journey, t: number) {
  const second = t >= 18
  const stop = smoothstep(t, 19.02, 20.48)
  const z = second
    ? lerp(secondStart, stopZ, smoothstep(t, 18, 20.48))
    : travelStart - (1 - Math.exp(-t / 2.45)) * t * 3.08
  const { bike, uvo, kuroro } = stage
  bike.root.position.set(0.56 * trackCentre(z), 0.004, z)
  const lean = second ? -0.19 * accent(t, [18.5, 19.03, 19.65, 20.42]) : 0.085 * Math.sin(t * 1.48)
  bike.root.rotation.set(
    0.013 * Math.sin(t * 8) * (1 - stop),
    Math.PI + 0.09 * Math.cos(z * 0.17),
    lean,
  )
  bike.front.rotation.x = (travelStart - z) / 0.275
  bike.back.rotation.x = bike.front.rotation.x
  bike.fork.rotation.y = lean * -0.66
  return { riders: [uvo, kuroro], stop }
}

function ride(stage: Journey, t: number, voice: Voice) {
  const { bike } = stage
  const { riders, stop } = motorcycle(stage, t)
  for (const [index, actor] of riders.entries()) {
    const { cast } = actor
    const { rig, model } = cast
    bike.root.add(model.root)
    model.root.position.set(0, 0.2, index ? -0.53 : 0.1)
    model.root.rotation.set(0, 0, 0)
    model.animate(t + 670, 'idle', {
      motion() {
        rig.figure.rotation.x += (index ? 0.24 : 0.37) - 0.17 * stop
        rig.figure.rotation.z += 0.036 * Math.sin(t * 11 + index)
        rig.head.rotation.x += -0.23 + 0.2 * stop
        rig.head.rotation.y += index ? -0.32 * accent(t, [4.23, 5.18, 6.56, 7.72]) : -0.09
        rig.legs.forEach((leg, side) => {
          leg.rotation.set(index ? -1.14 : -1.04, 0, side ? 0.26 : -0.26)
          rig.knees[side].rotation.x = 1.84
        })
      },
    })
    const middle = rig.legs[0].getWorldPosition(new THREE.Vector3())
    middle.lerp(rig.legs[1].getWorldPosition(new THREE.Vector3()), 0.5)
    const hip = bike.root.worldToLocal(middle)
    model.root.position.y += 0.752 - hip.y
    model.root.position.z += (index ? -0.431 : 0.016) - hip.z
    for (const side of [0, 1]) {
      const signed = side ? 1 : -1
      const grip = index
        ? bike.root.localToWorld(new THREE.Vector3(signed * 0.151, 0.885, -0.11))
        : bike.fork.localToWorld(new THREE.Vector3(signed * 0.23, 0.945, -0.171))
      const shoulder = rig.arms[side]
      const pole = bike.root.localToWorld(new THREE.Vector3(signed * 0.47, 0.83, 0.21))
      reachHumanLimb(
        { root: shoulder, hinge: model.joints.elbows[side], end: model.joints.hands[side] },
        grip,
        { weight: 1, pole, reference: shoulder.quaternion.clone() },
      )
      humanHandRig(model.joints.hands[side])?.pose('fist', index ? 0.66 : 0.91)
      const foot = bike.root.localToWorld(
        new THREE.Vector3(signed * 0.193, index ? 0.379 : 0.35, index ? -0.42 : -0.055),
      )
      const leg = rig.legs[side]
      reachHumanLimb({ root: leg, hinge: rig.knees[side], end: model.joints.feet[side] }, foot, {
        weight: 0.95,
        pole: bike.root.localToWorld(new THREE.Vector3(signed * 0.3, 0.67, index ? -0.16 : 0.3)),
        reference: leg.quaternion.clone(),
      })
    }
    express(actor, t, { jaw: voice[index ? 2 : 3] ?? 0, eye: 0.97, brow: -0.29, mouthPress: 0.26 })
  }
}

function roadSearch(stage: Journey, t: number, voice: Voice) {
  const { sharl, paku } = stage
  for (const [index, actor] of [sharl, paku].entries()) {
    const { cast } = actor
    const { model, rig } = cast
    const call = accent(t, [10.78 + index * 0.42, 11.45 + index * 0.42, 13.11, 14.14])
    model.root.position.set(index ? 0.72 : -0.52, 0, index ? -5.68 : -5.13)
    model.root.rotation.y = index ? 1.14 : 0.51
    model.animate(t + 670, 'idle', {
      motion() {
        rig.head.rotation.y += 0.55 * Math.sin(t * 1.91 + index)
        rig.figure.rotation.x += 0.13 * call
      },
    })
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, model.root.rotation.y)
    for (const side of [0, 1]) {
      const grip = rig.head.localToWorld(new THREE.Vector3(side ? 0.112 : -0.112, -0.14, 0.118))
      reach(cast, { side, point: grip, weight: call * (index ? 0.54 : 0.97) })
    }
    express(actor, t, { jaw: voice[index ? 6 : 1] ?? 0, brow: -0.47, eye: 1.22 })
  }
}

function roadside(stage: Journey, t: number, voice: Voice) {
  const { bag, kuroro, uvo } = stage
  motorcycle(stage, 21)
  const lift = smoothstep(t, 22.88, 24.49)
  const squat = accent(t, [21.64, 22.56, 23.54, 25.2])
  const realization = smoothstep(t, 24.32, 27.61)
  bag.position.copy(bagAt).lerp(new THREE.Vector3(0.42, 0.88, -18.13), lift)
  bag.rotation.set(-Math.PI / 2 + lift * 1.58, 0.38, -0.18 * lift, 'YXZ')
  for (const [index, actor] of [kuroro, uvo].entries()) {
    const { cast } = actor
    const { model, rig } = cast
    stage.scene.add(model.root)
    model.root.position.set(index ? -1.07 : 0.12, 0, index ? -17.9 : -17.98)
    model.root.rotation.set(0, index ? 1.85 : 2.59, 0)
    model.animate(t + 670, 'idle', {
      motion() {
        if (!index) {
          rig.figure.rotation.x += 0.59 * squat
          rig.knees[0].rotation.x += 0.59 * squat
          rig.knees[1].rotation.x += 0.6 * squat
        }
        rig.head.rotation.x += (index ? 0.19 : 0.38) * squat - 0.31 * realization
        rig.head.rotation.y -= index ? 0.18 * realization : 0.41 * realization
        rig.head.rotation.z += 0.026 * Math.sin(t * 17) * realization
      },
    })
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, model.root.rotation.y)
    if (!index)
      reach(cast, {
        side: 0,
        point: bag.position.clone().add(new THREE.Vector3(-0.045, -0.022, 0.04)),
        weight: smoothstep(t, 22.27, 23.04),
      })
    express(actor, t, {
      jaw: voice[index ? 3 : 2] ?? 0,
      brow: -0.52 * realization,
      lift: 0.013 * realization,
      eye: 1.02 + 0.35 * realization,
      frown: 0.39 * realization,
      tears: 0.55 * realization,
      mouthPress: 0.48 * realization,
    })
  }
}

export function playForestJourney(stage: Journey, t: number, voice: Voice) {
  const mounted = t < 10.77 || (t >= 18 && t < 20.94)
  const scanning = t >= 10.77 && t < 18
  stage.bike.root.visible = !scanning
  stage.uvo.cast.model.root.visible = !scanning
  stage.kuroro.cast.model.root.visible = !scanning
  stage.sharl.cast.model.root.visible = scanning
  stage.paku.cast.model.root.visible = scanning
  stage.bag.visible = t >= 20.94
  if (mounted) ride(stage, t, voice)
  else if (scanning) roadSearch(stage, t, voice)
  else roadside(stage, t, voice)
}

export function forestJourneyCamera(camera: THREE.PerspectiveCamera, stage: Journey, t: number) {
  const { x, z } = stage.bike.root.position
  if (t < 1.98) {
    camera.position.set(x + 0.76, 0.35, z - 1.23)
    camera.lookAt(x - 0.02, 0.38, z - 0.59)
    return 45
  }
  if (t < 6.36) {
    camera.position.set(x + 2.82, 1.14, z - 1.86)
    camera.lookAt(x, 1.01, z + 0.06)
    return 39
  }
  if (t < 8.67) {
    camera.position.set(x - 1.12, 1.48, z + 1.66)
    camera.lookAt(x, 1.13, z - 0.16)
    return 44
  }
  if (t < 14.36) {
    camera.position.set(1.64, 4.02, 0.38)
    camera.lookAt(-0.12, 0.91, -8.8)
    return 38
  }
  if (t < 20.94) {
    camera.position.set(x + 1.86, 1.05, z - 2.54)
    camera.lookAt(x, 0.88, z + 0.13)
    return 43
  }
  if (t < 22.94) {
    camera.position.set(0.91, 0.54, -17.7)
    camera.lookAt(bagAt)
    return 38
  }
  if (t < 25.58) {
    camera.position.set(1.7, 1.13, -19.86)
    camera.lookAt(0.07, 0.78, -18.01)
    return 42
  }
  return portrait(camera, stage.kuroro, { x: 0.79, z: -1.08, height: -0.01, lens: 42 })
}
