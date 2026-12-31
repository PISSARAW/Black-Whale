import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { addHumanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import {
  absenceHamletCamera,
  churchSkylineCamera,
  playAbsenceHamlet,
  prepareAbsenceHamlet,
  prepareChurchSkyline,
} from './openingAbsenceHamlet'
import { absenceVanCamera, playAbsenceVan, prepareAbsenceVan } from './openingAbsenceVan'
import { accent } from './openingInvitationMotion'
import { express, stillFeet } from './openingScreeningDay'
import { playHall, prepareHall } from './openingScreeningStart'
import { box } from './openingSet'
import { makeTroupe } from './openingTroupeBeginnings'
import { portrait, type Troupe } from './openingTroupeBeginningsCamera'
import { prepareTapeSearch } from './openingTroupeDream'
import { playWorkshop, prepareTroupeWorkshop, salassaWorkshopChair } from './openingTroupeWorkshop'

type Voice = readonly (number | undefined)[]
const { smoothstep } = THREE.MathUtils
const vanCut = 6.42
const roomCut = 22.05
const skylineCut = 25.49
const doorCut = 29.27
const hallCut = 37.25
const returnCut = 41.02

const backroomCues = [
  { who: 'sheera', voice: 8, begin: 58.5, end: 59.99, toward: 'kuroro' },
  { who: 'kuroro', voice: 2, begin: 60.14, end: 61.14, toward: 'sheera' },
  { who: 'sheera', voice: 8, begin: 61.23, end: 62.27, toward: 'kuroro' },
  { who: 'phinks', voice: 4, begin: 74.37, end: 76.77, toward: 'kuroro' },
  { who: 'uvo', voice: 3, begin: 77.06, end: 79.91, toward: 'kuroro' },
  { who: 'paku', voice: 6, begin: 80.39, end: 82.45, toward: 'kuroro' },
] as const

function playLabels(
  { salassa, cassettes }: ReturnType<typeof prepareTapeSearch>,
  grip: ReturnType<typeof addHumanHandRig>,
  t: number,
) {
  const { cast } = salassa
  const { model, rig } = cast
  const bend = accent(t, [0.33, 1.56, 2.37, 3.8])
  const pick = smoothstep(t, 1.73, 2.54)
  const hear = smoothstep(t, 4.27, 5.2)
  model.root.position.set(0.03, 0, -1.025)
  model.root.rotation.y = 1.68 - 0.19 * pick
  model.animate(t + 570, 'idle', {
    motion() {
      rig.figure.rotation.x += 0.3 * bend
      rig.torso.rotation.x += 0.085 * bend
      rig.knees[0].rotation.x += 0.34 * bend
      rig.knees[1].rotation.x += 0.39 * bend
      rig.head.rotation.x += 0.27 * bend + 0.24 * pick - 0.39 * hear
      rig.head.rotation.y += 0.53 * hear
    },
  })
  settleOn(model.root, model.joints.feet)
  model.root.position.y -= 0.09 * bend
  stillFeet(cast, 1.68)
  const cassette = cassettes[0]
  const at = new THREE.Vector3(0.41, 0.392, -0.975)
  cassette.position.copy(at).lerp(new THREE.Vector3(0.32, 0.775, -0.897), pick)
  cassette.rotation.set(-Math.PI / 2 + 1.18 * pick, 0.39 - 0.51 * pick, -0.31 * pick, 'YXZ')
  const approach = smoothstep(t, 0.51, 1.73)
  const edge = cassette.localToWorld(new THREE.Vector3(-0.071, 0, -0.024))
  const wrist = edge.clone().add(new THREE.Vector3(-0.047, -0.014, 0.012))
  const hand = model.joints.hands[0]
  const shoulder = rig.arms[0]
  const pole = model.root.localToWorld(new THREE.Vector3(-0.39, 0.7, 0.31))
  reachHumanLimb({ root: shoulder, hinge: model.joints.elbows[0], end: hand }, wrist, {
    weight: approach,
    pole,
    reference: shoulder.quaternion.clone(),
  })
  const forearm = hand.parent!.getWorldQuaternion(new THREE.Quaternion())
  const fingerAt = new THREE.Vector3(0, -1, 0).applyQuaternion(
    hand.getWorldQuaternion(new THREE.Quaternion()),
  )
  const towardEdge = edge.sub(hand.getWorldPosition(new THREE.Vector3())).normalize()
  const turn = new THREE.Quaternion().setFromUnitVectors(fingerAt, towardEdge)
  hand.quaternion.rotateTowards(
    forearm.clone().invert().multiply(turn).multiply(forearm).multiply(hand.quaternion),
    0.86 * approach,
  )
  grip.pose('book', smoothstep(t, 1.49, 1.84))
  const held = smoothstep(t, 1.73, 1.95)
  if (held > 0) {
    const contact = cassette.localToWorld(new THREE.Vector3(-0.071, 0, -0.024))
    const fingers = hand.localToWorld(new THREE.Vector3(0, -0.048, 0.014))
    cassette.position.addScaledVector(fingers.sub(contact), held)
  }
  express(salassa, t, {
    smile: 0.43 * (1 - hear),
    eye: 0.9 + 0.26 * hear,
    brow: 0.34 * hear,
    gazeY: -0.29 * bend,
  })
}

function labelsCamera(
  camera: THREE.PerspectiveCamera,
  search: ReturnType<typeof prepareTapeSearch>,
  t: number,
) {
  if (t < 1.38) {
    camera.position.set(0.68, 0.84, -0.21)
    camera.lookAt(0.61, 0.39, -1.13)
    return 42
  }
  if (t < 4.32) {
    const move = smoothstep(t, 1.38, 4.32)
    camera.position.set(1.15 + 0.16 * move, 1.2 + 0.18 * move, -0.25 + 0.08 * move)
    camera.lookAt(0.2, 0.74 + 0.18 * move, -1.06)
    return 48
  }
  return portrait(camera, search.salassa, { x: 1.26, z: 0.4, height: 0.04, lens: 45 })
}

function backroomCamera(camera: THREE.PerspectiveCamera, group: Troupe, t: number) {
  if (t < doorCut) {
    camera.position.set(-2.33, 1.55, 3.2)
    camera.lookAt(-0.54, 1.03, -0.86)
    return 33
  }
  if (t < 47.11) {
    camera.position.set(1.7, 1.52, 3.45)
    camera.lookAt(0.66, 1.09, -0.81)
    return 35
  }
  if (t < 49.3) return portrait(camera, group.paku, { x: 0.78, z: 1.29 })
  return portrait(camera, group.kuroro, { x: 0.53, z: -1.15, height: 0.1, lens: 45 })
}

export function prepareSalassaAbsence() {
  const search = prepareTapeSearch()
  search.scene.add(box([0.66, 0.14, 0.56], [0.68, 0.305, -1.17], 0x756654))
  for (const [index, cassette] of search.cassettes.entries()) {
    if (index > 0) cassette.position.add(new THREE.Vector3(-0.04, 0.141, 0.063))
  }
  const { model, profile, rig } = search.salassa.cast
  // The generic shirt and lapel cards live on the figure. Follow the bent torso in this close view.
  const shirt = rig.figure.children.find(
    (part): part is THREE.Mesh<THREE.PlaneGeometry> =>
      part instanceof THREE.Mesh &&
      part.geometry instanceof THREE.PlaneGeometry &&
      part.geometry.parameters.width === 0.16 &&
      part.geometry.parameters.height === 0.28,
  )
  for (const part of rig.figure.children) {
    if (
      part instanceof THREE.Mesh &&
      part.geometry instanceof THREE.PlaneGeometry &&
      part.geometry.parameters.width === 0.1 &&
      part.geometry.parameters.height === 0.3
    )
      part.visible = false
  }
  if (shirt) {
    shirt.visible = false
    const neckline = new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [-0.077, 0.212, 0.195, 0, -0.031, 0.162, 0.077, 0.212, 0.195],
        3,
      ),
    )
    neckline.computeVertexNormals()
    rig.torso.add(new THREE.Mesh(neckline, shirt.material))
  }
  const tapeGrip = addHumanHandRig({ THREE, root: model.root, profile, side: 'left' })
  const van = prepareAbsenceVan()
  const backroom = prepareTroupeWorkshop()
  const group = makeTroupe(backroom.scene)
  backroom.scene.add(salassaWorkshopChair())
  const skyline = prepareChurchSkyline()
  const hamlet = prepareAbsenceHamlet()
  const hall = prepareHall()
  return {
    camera(camera: THREE.PerspectiveCamera, time: number) {
      const t = time - 570
      if (t < vanCut) return labelsCamera(camera, search, t)
      if (t < roomCut) return absenceVanCamera(camera, van, t)
      if (t < skylineCut) return churchSkylineCamera(camera, t)
      if (t >= doorCut && t < hallCut) return absenceHamletCamera(camera, hamlet, t)
      if (t >= hallCut && t < returnCut) {
        camera.position.set(-0.49, 6.4, 10.77)
        camera.lookAt(-0.14, 2.6, -11.85)
        return 36
      }
      return backroomCamera(camera, group, t)
    },
    scene(time: number) {
      const t = time - 570
      if (t < vanCut) return search.scene
      if (t < roomCut) return van.scene
      if (t < skylineCut) return skyline
      if (t >= doorCut && t < hallCut) return hamlet.scene
      if (t >= hallCut && t < returnCut) return hall.room
      return backroom.scene
    },
    play(time: number, voice: Voice) {
      const t = time - 570
      if (t < vanCut) playLabels(search, tapeGrip, t)
      else if (t < roomCut) playAbsenceVan(van, t, voice)
      else if (t >= doorCut && t < hallCut) playAbsenceHamlet(hamlet, t, voice)
      else if (t >= hallCut && t < returnCut) {
        playHall(hall, 12 + (t - hallCut) * 0.17, voice)
        hall.image.visible = false
        hall.beam.visible = false
        hall.lens.visible = false
      } else {
        playWorkshop(backroom, group, { t: t + 33, voice, cues: backroomCues, continuation: true })
      }
    },
  }
}
