import * as THREE from 'three'
import { reachHumanLimb } from '../../../src/lib/tour/humanLimbReach'
import { humanHandRig } from '../../../src/lib/tour/humanHandRig'
import { settleOn } from '../../succession-opening/onirique/contact'
import { buildFounder, buildSupporting } from './cast/castModel'
import { foundersKuroro } from './cast/foundersKuroro'
import { foundersUvo } from './cast/foundersUvo'
import { namedSupporting } from './cast/namedSupporting'
import { trackCentre } from './dump'
import { accent } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import { buildOpeningMotorcycle } from './openingMotorcycle'
import { express, reach, stillFeet } from './openingScreeningDay'
import { makeDumpSet } from './openingSet'
import { portrait } from './openingTroupeBeginningsCamera'

type Voice = readonly (number | undefined)[]
const { smoothstep, lerp } = THREE.MathUtils
const bagAt = new THREE.Vector3(.56, .046, -18.44)
const travelStart = 11.6
const secondStart = -9.2
const stopZ = -18.2

export function prepareForestJourney() {
  const { scene } = makeDumpSet()
  const bike = buildOpeningMotorcycle(scene)
  const kuroro = addInvitationActor(scene, buildFounder(foundersKuroro.find(({ id }) => id === 'chrollo-lucilfer')!, 'child'))
  const uvo = addInvitationActor(scene, buildFounder(foundersUvo.find(({ id }) => id === 'uvogin')!, 'child'))
  const sharl = addInvitationActor(scene, buildFounder(foundersKuroro.find(({ id }) => id === 'shalnark')!, 'child'))
  const paku = addInvitationActor(scene, buildFounder(foundersKuroro.find(({ id }) => id === 'pakunoda')!, 'child'))
  const donor = buildSupporting(namedSupporting.find(({ id }) => id === 'sarasa')!)
  const bag = new THREE.Group()
  const purse = donor.model.root.getObjectByName('salassa-heart-bag')!
  bag.add(purse.clone())
  bag.children[0].position.set(0, 0, 0)
  const strap = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.06, .048, .014), new THREE.Vector3(-.14, .20, .012),
    new THREE.Vector3(.033, .31, .01), new THREE.Vector3(.23, .23, .013),
    new THREE.Vector3(.15, .12, .014), new THREE.Vector3(.06, .047, .013),
  ])
  bag.add(new THREE.Mesh(new THREE.TubeGeometry(strap, 32, .009, 7),
    new THREE.MeshStandardMaterial({ color: 0x714842 })))
  scene.add(bag)
  return { scene, bike, kuroro, uvo, sharl, paku, bag }
}

type Journey = ReturnType<typeof prepareForestJourney>
function motorcycle(stage: Journey, t: number) {
  const second = t >= 18
  const stop = smoothstep(t, 19.02, 20.48)
  const z = second ? lerp(secondStart, stopZ, smoothstep(t, 18, 20.48))
    : travelStart - (1 - Math.exp(-t / 2.45)) * t * 3.08
  const { bike, uvo, kuroro } = stage
  bike.root.position.set(.56 * trackCentre(z), .004, z)
  const lean = (second ? -.19 * accent(t, [18.5, 19.03, 19.65, 20.42]) : .085 * Math.sin(t * 1.48))
  bike.root.rotation.set(.013 * Math.sin(t * 8) * (1 - stop), Math.PI + .09 * Math.cos(z * .17), lean)
  bike.front.rotation.x = (travelStart - z) / .275
  bike.back.rotation.x = bike.front.rotation.x
  bike.fork.rotation.y = lean * -.66
  return { riders: [uvo, kuroro], stop }
}

function ride(stage: Journey, t: number, voice: Voice) {
  const { bike } = stage
  const { riders, stop } = motorcycle(stage, t)
  for (const [index, actor] of riders.entries()) {
    const { cast } = actor
    const { rig, model } = cast
    bike.root.add(model.root)
    model.root.position.set(0, .20, index ? -.53 : .10)
    model.root.rotation.set(0, 0, 0)
    model.animate(t + 670, 'idle', {
      motion() {
        rig.figure.rotation.x += (index ? .24 : .37) - .17 * stop
        rig.figure.rotation.z += .036 * Math.sin(t * 11 + index)
        rig.head.rotation.x += -.23 + .20 * stop
        rig.head.rotation.y += index ? -.32 * accent(t, [4.23, 5.18, 6.56, 7.72]) : -.09
        rig.legs.forEach((leg, side) => {
          leg.rotation.set(index ? -1.14 : -1.04, 0, side ? .26 : -.26)
          rig.knees[side].rotation.x = 1.84
        })
      },
    })
    const middle = rig.legs[0].getWorldPosition(new THREE.Vector3())
    middle.lerp(rig.legs[1].getWorldPosition(new THREE.Vector3()), .5)
    const hip = bike.root.worldToLocal(middle)
    model.root.position.y += .752 - hip.y
    model.root.position.z += (index ? -.431 : .016) - hip.z
    for (const side of [0, 1]) {
      const signed = side ? 1 : -1
      const grip = index
        ? bike.root.localToWorld(new THREE.Vector3(signed * .151, .885, -.11))
        : bike.fork.localToWorld(new THREE.Vector3(signed * .23, .945, -.171))
      const shoulder = rig.arms[side]
      const pole = bike.root.localToWorld(new THREE.Vector3(signed * .47, .83, .21))
      reachHumanLimb({ root: shoulder, hinge: model.joints.elbows[side], end: model.joints.hands[side] },
        grip, { weight: 1, pole, reference: shoulder.quaternion.clone() })
      humanHandRig(model.joints.hands[side])?.pose('fist', index ? .66 : .91)
      const foot = bike.root.localToWorld(new THREE.Vector3(signed * .193, index ? .379 : .35, index ? -.42 : -.055))
      const leg = rig.legs[side]
      reachHumanLimb({ root: leg, hinge: rig.knees[side], end: model.joints.feet[side] }, foot, {
        weight: .95, pole: bike.root.localToWorld(new THREE.Vector3(signed * .30, .67, index ? -.16 : .30)),
        reference: leg.quaternion.clone(),
      })
    }
    express(actor, t, { jaw: voice[index ? 2 : 3] ?? 0, eye: .97, brow: -.29, mouthPress: .26 })
  }
}

function roadSearch(stage: Journey, t: number, voice: Voice) {
  const { sharl, paku } = stage
  for (const [index, actor] of [sharl, paku].entries()) {
    const { cast } = actor
    const { model, rig } = cast
    const call = accent(t, [10.78 + index * .42, 11.45 + index * .42, 13.11, 14.14])
    model.root.position.set(index ? .72 : -.52, 0, index ? -5.68 : -5.13)
    model.root.rotation.y = index ? 1.14 : .51
    model.animate(t + 670, 'idle', {
      motion() {
        rig.head.rotation.y += .55 * Math.sin(t * 1.91 + index)
        rig.figure.rotation.x += .13 * call
      },
    })
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, model.root.rotation.y)
    for (const side of [0, 1]) {
      const grip = rig.head.localToWorld(new THREE.Vector3(side ? .112 : -.112, -.14, .118))
      reach(cast, { side, point: grip, weight: call * (index ? .54 : .97) })
    }
    express(actor, t, { jaw: voice[index ? 6 : 1] ?? 0, brow: -.47, eye: 1.22 })
  }
}

function roadside(stage: Journey, t: number, voice: Voice) {
  const { bag, kuroro, uvo } = stage
  motorcycle(stage, 21)
  const lift = smoothstep(t, 22.88, 24.49)
  const squat = accent(t, [21.64, 22.56, 23.54, 25.20])
  const realization = smoothstep(t, 24.32, 27.61)
  bag.position.copy(bagAt).lerp(new THREE.Vector3(.42, .88, -18.13), lift)
  bag.rotation.set(-Math.PI / 2 + lift * 1.58, .38, -.18 * lift, 'YXZ')
  for (const [index, actor] of [kuroro, uvo].entries()) {
    const { cast } = actor
    const { model, rig } = cast
    stage.scene.add(model.root)
    model.root.position.set(index ? -1.07 : .12, 0, index ? -17.90 : -17.98)
    model.root.rotation.set(0, index ? 1.85 : 2.59, 0)
    model.animate(t + 670, 'idle', {
      motion() {
        if (!index) {
          rig.figure.rotation.x += .59 * squat
          rig.knees[0].rotation.x += .59 * squat
          rig.knees[1].rotation.x += .60 * squat
        }
        rig.head.rotation.x += (index ? .19 : .38) * squat - .31 * realization
        rig.head.rotation.y -= index ? .18 * realization : .41 * realization
        rig.head.rotation.z += .026 * Math.sin(t * 17) * realization
      },
    })
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, model.root.rotation.y)
    if (!index) reach(cast, { side: 0, point: bag.position.clone().add(new THREE.Vector3(-.045, -.022, .040)),
      weight: smoothstep(t, 22.27, 23.04) })
    express(actor, t, { jaw: voice[index ? 3 : 2] ?? 0, brow: -.52 * realization, lift: .013 * realization,
      eye: 1.02 + .35 * realization, frown: .39 * realization, tears: .55 * realization, mouthPress: .48 * realization })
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
    camera.position.set(x + .76, .35, z - 1.23)
    camera.lookAt(x -.02, .38, z - .59)
    return 45
  }
  if (t < 6.36) {
    camera.position.set(x + 2.82, 1.14, z - 1.86)
    camera.lookAt(x, 1.01, z + .06)
    return 39
  }
  if (t < 8.67) {
    camera.position.set(x - 1.12, 1.48, z + 1.66)
    camera.lookAt(x, 1.13, z - .16)
    return 44
  }
  if (t < 14.36) {
    camera.position.set(1.64, 4.02, .38)
    camera.lookAt(-.12, .91, -8.8)
    return 38
  }
  if (t < 20.94) {
    camera.position.set(x + 1.86, 1.05, z - 2.54)
    camera.lookAt(x, .88, z + .13)
    return 43
  }
  if (t < 22.94) {
    camera.position.set(.91, .54, -17.70)
    camera.lookAt(bagAt)
    return 38
  }
  if (t < 25.58) {
    camera.position.set(1.70, 1.13, -19.86)
    camera.lookAt(.07, .78, -18.01)
    return 42
  }
  return portrait(camera, stage.kuroro, { x: .79, z: -1.08, height: -.01, lens: 42 })
}
