import { floorShade, groundStride } from './physicalContact'
import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
import { reachHumanLimb } from '../../src/lib/tour/humanLimbReach'
import { JUSTICE_HALL } from '../../src/lib/tour/justiceBureauView'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { ease, face, performer, rising, type Performer } from './cast'
import { gettyFrame, poseGetty } from './justiceGetty'
import { fps } from './justiceEndingScore.json'
import { invitationsStage } from './justiceInvitations'
import { arc, progress, walk, type MouthAt } from './passage'
import { reset } from './reunionActing'
import { justiceShoulders } from './room1010Set'
import { touch } from './wormMotion'
import { DOOR_X, DOOR_Z, magicalDoor } from './wormSet'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const quiet: MouthAt = () => undefined
const handoff = 20 - 1 / fps
const protectedWing = 'tier-2-ministry-of-justice-witness-protection'
const readingChair = 'tier-1-royal-residential-sector-room-1014-living-seat-18'
const lookingAt = (actor: Performer, drop = .07) => actor.head.getWorldPosition(v()).add(v(0, -drop, 0))

export function justiceStage(spaceId: string, x: number, z: number) {
  const ship = theShip()
  const space = ship.spaces.get(spaceId)!
  const plan = ship.plans.get(space.tierId)!
  const floor = floorOf(space, plan.tier)
  const stagedPlan = {
    ...plan,
    structures: plan.structures.map((item) =>
      (item.spaceId === protectedWing && item.kind === 'bed') || item.id === readingChair
        ? { ...item, rotation: 180 }
        : item
    ),
  }
  const stagedShip = { ...ship, plans: new Map(ship.plans).set(space.tierId, stagedPlan) }
  const view = new TierView(THREE, createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })))
  const built = view.build({ ship: stagedShip, world: EMPTY_WORLD, tierId: space.tierId, reveal: false, dustScale: 0 })
  for (const room of built.rooms) {
    const active = room.spaceId === spaceId
    room.mesh.visible = active
    room.edges.visible = false
    room.fittings.visible = active
    room.patterns.visible = active
    room.seams.visible = false
    if (room.panes) room.panes.visible = active
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
  }
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.set(-x, -floor, -z)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x252630)
  scene.add(built.root, new THREE.HemisphereLight(0xe8e0e6, 0x787588, 1.50))
  return { scene, architecture: built.root }
}

function light(scene: THREE.Scene, color: number, position: THREE.Vector3, power: number) {
  const source = new THREE.PointLight(color, power, 15, 1.65)
  source.position.copy(position)
  scene.add(source)
}

function sister(id: 'kacho' | 'fugetsu', position: [number, number, number]) {
  const actor = performer({ id: 'prince-' + id, position, royalCostume: 'twins-banquet' })
  justiceShoulders(actor)
  return actor
}

export function wingStage() {
  const { scene, architecture } = justiceStage(protectedWing, -17.5, 8.9)
  const kacho = sister('kacho', [1.6, 0, -.82])
  const fugetsu = sister('fugetsu', [.42, 0, -1.76])
  const kaiser = performer({ id: 'kaiser', position: [5.48, 0, -4.24], heading: .29 })
  const steiner = performer({ id: 'steiner', position: [6.72, 0, -3.76], heading: -1.7 })
  const portal = magicalDoor(architecture)
  portal.door.position.x += .33 - DOOR_X
  portal.door.position.z += -2.59 - DOOR_Z
  const remote = new THREE.Group()
  const device = new THREE.Mesh(new THREE.BoxGeometry(.075, .15, .03), new THREE.MeshStandardMaterial({ color: 0x2e333d }))
  const button = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .015, 20), new THREE.MeshStandardMaterial({ color: 0xa34e51 }))
  button.rotation.x = Math.PI / 2
  button.position.set(0, .028, .022)
  remote.add(device, button)
  kaiser.rig.arms[1].getObjectByName('hand-right')?.add(remote)
  remote.position.set(.03, -.065, .026)
  remote.rotation.x = .15
  scene.add(kacho.root, fugetsu.root, kaiser.root, steiner.root, portal.door)
  light(scene, 0xc3d9ff, v(-.57, 2.8, -1.1), 8.4)
  light(scene, 0xadc5ff, v(1.87, 2.35, -4.4), 8.5)
  light(scene, 0xc1d4fa, v(6.1, 2.9, -2.3), 14)
  const shadeKacho = floorShade(scene, kacho)
  return { scene, kacho, fugetsu, kaiser, steiner, portal, remote, shadeKacho }
}

type Wing = ReturnType<typeof wingStage>
type Office = ReturnType<typeof invitationsStage>

function officeShot(t: number, camera: THREE.PerspectiveCamera, stage: Office, mouthAt: MouthAt) {
  stage.kaiser.root.visible = true
  poseGetty(handoff + t, stage, quiet)
  const { kacho, kaiser, melody } = stage
  if (t > 0) {
    const resolves = ease(.46, 3.0, t)
    const teases = arc(t, [9.47, 10.54, 12.5, 15.54])
    kacho.head.rotation.x -= .135 * resolves
    kacho.head.rotation.z += .066 * teases
    face(kacho, { t: t + 42, smile: .23 * teases, look: -.2 + .42 * resolves,
      mouth: mouthAt('kacho'), details: { brow: .55 - .24 * teases, gazeY: -.002, mouthPress: .11 + .11 * resolves } })
    const turns = ease(3.70, 5.32, t)
    kaiser.head.rotation.y += .43 * turns
    kaiser.head.rotation.x -= .043 * turns
    face(kaiser, { t: t + 37, look: .35 * turns, mouth: mouthAt('kaiser'), details: { brow: .38 + .13 * ease(13.5, 15.8, t) } })
    face(melody, { t: t + 43, look: .25, mouth: mouthAt('melody'), details: { brow: .50, frown: .21 } })
  }
  if (t < 4) {
    gettyFrame(handoff + t, camera, stage)
    return
  }
  if (t < 9.5) shot(camera, v(-.55, 1.36, .99), lookingAt(kaiser, .10), 41)
  else if (t < 14.2) shot(camera, v(.77, 1.27, .70), lookingAt(kacho), 37)
  else shot(camera, v(-1.9, 1.55, .43), lookingAt(kaiser).lerp(lookingAt(kacho), .53), 51)
}

function shot(camera: THREE.PerspectiveCamera, position: THREE.Vector3, target: THREE.Vector3, fov: number) {
  camera.up.set(0, 1, 0)
  camera.position.copy(position)
  camera.lookAt(target)
  camera.fov = fov
  camera.updateProjectionMatrix()
}

function briefing(t: number, camera: THREE.PerspectiveCamera, stage: Wing, mouthAt: MouthAt) {
  const { kaiser, steiner, kacho, fugetsu, portal, remote } = stage
  portal.door.visible = false
  remote.visible = t >= 26.3
  kacho.root.visible = true
  fugetsu.root.visible = false
  kacho.root.position.set(3.95, 0, -3.18)
  kacho.root.rotation.y = 1.85
  reset(kacho, t)
  face(kacho, { t, look: .25, details: { brow: .46 } })
  reset(kaiser, t)
  reset(steiner, t + 1)
  const turns = ease(23.52, 25.91, t)
  const shows = arc(t, [26.1, 27.2, 31.5, 34.3])
  kaiser.root.rotation.y = -.72 + 1.73 * turns
  kaiser.rig.arms[1].rotation.x -= .42 * shows
  kaiser.rig.arms[1].rotation.z -= .17 * shows
  kaiser.rig.arms[1].getObjectByName('elbow-right')!.rotation.x -= 1.24 * shows
  steiner.head.rotation.x += .215 * shows
  face(kaiser, { t, look: .17, mouth: mouthAt('kaiser'), details: { brow: .44 } })
  face(steiner, { t: t + .9, look: -.14, mouth: mouthAt('steiner'), details: { brow: .53 } })
  if (t < 27) shot(camera, v(4.57, 1.64, -1.20), lookingAt(kaiser).lerp(lookingAt(steiner), .35), 51)
  else if (t >= 29.5 && t < 31.35) {
    const button = remote.getWorldPosition(v())
    shot(camera, button.clone().add(v(.46, .26, .53)), button, 26)
  } else shot(camera, v(6.11, 1.55, -2.27), lookingAt(kaiser).lerp(lookingAt(steiner), .5), 48)
}

function twinsRoom(t: number, camera: THREE.PerspectiveCamera, stage: Wing, mouthAt: MouthAt) {
  const { kacho, fugetsu, kaiser, steiner, portal } = stage
  kaiser.root.visible = false
  steiner.root.visible = false
  reset(kacho, t)
  reset(fugetsu, t + 1.41)
  kacho.root.visible = true
  fugetsu.root.visible = t >= 54.25
  portal.door.visible = t >= 45 && t < 72
  portal.leaf.rotation.y = 1.72

  const enters = progress(t, [38.32, 43.62, 1.14])
  const checks = ease(44.01, 49.12, t)
  const listensAtDoor = arc(t, [48.54, 49.94, 51.21, 53.71])
  const sees = ease(54.24, 56.42, t)
  const goesToBed = progress(t, [97.0, 102.8, 1.28])
  const sits = ease(102.68, 104.12, t)
  const turnsOnBed = ease(104.60, 105.85, t)
  const collapse = ease(105.02, 105.64, t)
  const guides = arc(t, [102.36, 103.18, 105.58, 106.90])
  const excited = arc(t, [60.1, 62.2, 93, 97.9])
  const promise = arc(t, [84.6, 86.1, 89.82, 93.9])
  const trusts = arc(t, [87.45, 88.52, 91.35, 93.10])
  const grasps = arc(t, [85.2, 86.31, 91.55, 93.66])
  const startle = arc(t, [85.68, 86.51, 87.62, 89.22])
  const fears = ease(89.1, 94.45, t)
  const catches = arc(t, [100.70, 102.08, 105.62, 107.21])
  const checksBreath = ease(106.4, 108.19, t)
  const emerges = ease(54.25, 57.14, t)

  kacho.root.position.set(2.89 - 1.60 * enters - .05 * checks + .24 * goesToBed, 0,
    -3.62 + 1.67 * enters - .16 * checks + 2.30 * goesToBed)
  kacho.root.rotation.y = -.79 - 1.36 * checks + .89 * sees - .21 * goesToBed + .15 * catches
  walk(kacho, enters * 2.31 + goesToBed * 2.05,
    arc(t, [38.32, 39.1, 42.8, 43.65]) + arc(t, [97.0, 98.1, 102.5, 103.4]))
  const approaching = arc(t, [38.32, 39.05, 42.64, 43.66])
  const checkingFloor = arc(t, [38.58, 39.22, 39.51, 40.41])
  kacho.rig.figure.rotation.x += .065 * approaching
  kacho.rig.torso.rotation.y -= .047 * checkingFloor
  kacho.head.rotation.x += .11 * checkingFloor
  groundStride(kacho)
  stage.shadeKacho()
  kacho.rig.figure.rotation.x += .23 * checks * (1 - sees) + .13 * guides + .12 * catches + .20 * collapse - .13 * startle
  kacho.head.rotation.x += .26 * checks - .19 * sees + .31 * collapse + .074 * trusts + .07 * checksBreath
  kacho.head.rotation.y += .29 * collapse - .13 * trusts + .07 * fears
  kacho.head.rotation.z += .05 * trusts - .065 * checksBreath
  kacho.head.rotation.x += .068 * listensAtDoor
  kacho.head.rotation.z -= .086 * listensAtDoor
  kacho.rig.figure.rotation.x += .032 * listensAtDoor
  kacho.rig.torso.position.y += .01 * arc(t, [88.0, 88.45, 88.77, 89.68])
  face(kacho, { t: t + .46, smile: .10 * sees * (1 - excited) * (1 - collapse) + .13 * trusts * (1 - fears),
    look: -.07 + .27 * trusts - .31 * catches, mouth: mouthAt('kacho'),
    details: { brow: .48 + .19 * checks - .12 * sees + .22 * fears + .17 * collapse, eye: .99 + .21 * startle,
      lift: .007 * startle, sweat: .45 * fears,
      mouthPress: .13 + .20 * fears, frown: .04 + .28 * checksBreath, gazeY: -.011 * catches } })

  fugetsu.root.position.set(.33 + .22 * emerges + .53 * goesToBed + .22 * grasps, 0,
    -2.52 + .89 * emerges + 1.07 * goesToBed - .11 * grasps)
  fugetsu.root.rotation.y = 1.33 * emerges - .78 * goesToBed + 1.02 * sits + Math.PI / 2 * turnsOnBed
  walk(fugetsu, 1.1 * emerges + .75 * goesToBed, .82 * arc(t, [54.44, 55.5, 56.8, 57.14]) + arc(t, [97.1, 97.9, 102.4, 103.3]))
  fugetsu.rig.figure.rotation.x += .52 * (1 - emerges) + .10 * excited
  fugetsu.rig.figure.position.y -= .25 * (1 - emerges)
  fugetsu.rig.figure.rotation.z += .10 * (1 - emerges)
  fugetsu.head.rotation.x -= .38 * (1 - emerges) + .13 * excited
  fugetsu.head.rotation.y += .50 * ease(55.78, 57.85, t) * (1 - sits)
  fugetsu.head.rotation.y += .26 * promise + .16 * trusts
  fugetsu.head.rotation.x -= .055 * promise + .04 * trusts
  fugetsu.head.rotation.z += .035 * promise
  const weakens = ease(91.8, 105.1, t)
  fugetsu.head.rotation.z += .077 * Math.sin((t - 60) * 1.45) * excited + .10 * collapse
  fugetsu.head.rotation.x += .17 * weakens
  fugetsu.rig.torso.position.y -= .023 * weakens
  fugetsu.rig.arms[0].rotation.x -= (.47 + .09 * Math.sin(t * 3.2)) * excited
  fugetsu.rig.arms[1].rotation.x -= (.32 + .1 * Math.cos(t * 2.6)) * excited
  fugetsu.rig.arms[0].getObjectByName('elbow-left')!.rotation.x -= .54 * excited
  fugetsu.rig.arms[1].getObjectByName('elbow-right')!.rotation.x -= .53 * excited
  if (sits > 0) {
    rising(fugetsu, 1 - sits, [0, 1])
    const seatedPelvis = v(1.045, .56, -.52)
    const lyingPelvis = v(.42, .57, .115)
    const hips = fugetsu.rig.pelvis.getWorldPosition(v())
    seatedPelvis.lerp(lyingPelvis, turnsOnBed)
    const target = hips.clone().lerp(seatedPelvis, sits)
    fugetsu.rig.figure.rotation.x -= 1.545 * collapse
    fugetsu.rig.figure.rotation.z += .11 * collapse * (1 - collapse)
    fugetsu.head.rotation.x += .19 * collapse
    fugetsu.rig.legs.forEach((leg, i) => {
      const lifts = ease(104.05 + .22 * i, 105.72 + .18 * i, t)
      leg.rotation.x += (1.32 * lifts - .05 * collapse) * sits
      fugetsu.rig.knees[i].rotation.x -= 1.47 * lifts * sits
    })
    fugetsu.root.position.add(target.sub(fugetsu.rig.pelvis.getWorldPosition(v())))
    const { feet, knees } = humanJointSlots(fugetsu.rig)
    fugetsu.rig.legs.forEach((leg, i) => {
      const lift = ease(104.13 + .12 * i, 104.78 + .10 * i, t)
      const sweep = ease(104.72 + .10 * i, 106.18 + .10 * i, t)
      const foot = v(1.41, .062 + .48 * lift, -.52 + (i ? .107 : -.107))
      foot.lerp(v(.42 + (i ? -.10 : .10), .55, -.63), sweep)
      reachHumanLimb({ root: leg, hinge: knees[i], end: feet[i] }, foot, {
        weight: .94 * ease(103.43, 104.06, t) * (1 - ease(106.1, 106.7, t)),
        pole: v(1.52 - .91 * sweep, .47 + .27 * lift, -.50 - .14 * sweep + (i ? .10 : -.10)),
      })
    })
    const brace = arc(t, [102.70, 103.58, 105.28, 105.82])
    touch(fugetsu, 0, { point: v(.84, .535, -.24), amount: .98 * brace,
      fingers: v(-.55, -.09, .83), palm: v(0, -.99, 0), pole: v(.90, .76, -.30), pose: 'guard' })
  }
  const upperArm = fugetsu.rig.arms[1].localToWorld(v(.044, -.062, .033))
  touch(kacho, 0, { point: upperArm, amount: .985 * Math.max(guides, catches),
    fingers: v(-.28, -.56, -.78), palm: v(-.81, -.10, .44), pole: v(1.43, .95, .41), pose: 'guard' })
  const nearKacho = kacho.rig.arms[1]!.getWorldPosition(v())
  const nearFugetsu = fugetsu.rig.arms[0]!.getWorldPosition(v())
  const reachAxis = nearKacho.clone().sub(nearFugetsu).setY(0).normalize()
  const gripPoint = nearKacho.clone().lerp(nearFugetsu, .47).add(v(0, -.27, .14))
  touch(kacho, 1, {
    point: gripPoint, amount: .98 * grasps,
    fingers: reachAxis.clone().negate().add(v(0, -.64, 0)), palm: v(.12, -.30, .95),
    pole: nearKacho.clone().add(v(.11,-.29,-.06)), pose: 'relaxed',
  })
  const heldWrist = humanJointSlots(kacho.rig).hands[1]!.getWorldPosition(v())
  touch(fugetsu, 0, {
    point: heldWrist.clone().addScaledVector(reachAxis,-.050).add(v(0,.018,.024)), amount: .99 * grasps,
    fingers: reachAxis.clone().add(v(0,-.23,-.27)), palm: v(-.08,-.28,-.94),
    pole: nearFugetsu.clone().add(v(-.15,-.29,.061)), pose: 'book',
  })
  face(fugetsu, { t, smile: (.64 * excited + .27 * promise + .13 * trusts) * (1 - .97 * collapse),
    look: .39 + .24 * promise + .20 * trusts - .39 * weakens, mouth: mouthAt('fugetsu'),
    details: { brow: .14 + .085 * excited - .24 * promise,
      eye: Math.max(.03, .93 + .25 * promise - .15 * weakens - 1.06 * collapse),
      lift: .007 * promise, mouthPress: .03, mouthWidth: .42 * promise, teeth: .43 * promise, tears: .98 * promise, pallor: .31 * promise } })
  for (const side of [-1, 1]) {
    const tear = fugetsu.head.getObjectByName(`expression-tear-${side}`) as THREE.Mesh | undefined
    if (!tear) continue
    const depth = Number(tear.userData.promiseDepth ?? tear.position.z)
    tear.userData.promiseDepth = depth
    tear.position.z = depth + .011
    tear.scale.set(1.38, 2.70 + .34 * promise, .65)
    ;(tear.material as THREE.MeshBasicMaterial).color.setHex(0x87b6da)
  }

  if (t < 45) shot(camera, v(3.27, 1.75, -.63), v(1.40, 1.04, -2.30), 55)
  else if (t < 54) {
    const investigates = ease(45.15, 53.47, t)
    const opening = portal.door.getWorldPosition(v()).add(v(.18, .38, -.025))
    const faceAndDoor = lookingAt(kacho, .25).lerp(opening, .43)
    shot(camera, v(-1.17 - .18 * investigates, 1.50 - .098 * investigates, -1.09 + .048 * investigates),
      faceAndDoor, 51.5 - 2.0 * investigates)
  }
  else if (t < 61) shot(camera, v(2.08, 1.01, -.78), lookingAt(fugetsu, .12).lerp(lookingAt(kacho), .25), 51)
  else if (t < 72) {
    const p = ease(61, 71.9, t)
    const head = fugetsu.head.getWorldPosition(v())
    shot(camera, head.clone().add(v(1.11 - .14 * p, .025, .49 + .11 * p)),
      head.add(v(0, -.089, 0)), 40)
  }
  else if (t < 83) shot(camera, v(2.62, 1.54, -.53), lookingAt(fugetsu).lerp(lookingAt(kacho), .46), 46)
  else if (t >= 85.75 && t < 86.55) {
    const front = heldWrist.clone().lerp(fugetsu.head.getWorldPosition(v()), .065)
    shot(camera, front.clone().add(v(.21, .22, .62)), front, 37)
  }
  else if (t < 89.6) shot(camera, v(1.93 - .13 * ease(83, 89.6, t), 1.48, -1.82),
    lookingAt(fugetsu, .045).lerp(lookingAt(kacho, .07), .12 * trusts), 39)
  else if (t < 94.15) shot(camera, v(.52, 1.49, -.74), lookingAt(kacho, .055), 37)
  else if (t < 97) shot(camera, v(2.04, 1.55, -.79), lookingAt(kacho, .12).lerp(lookingAt(fugetsu, .14), .46), 43)
  else if (t < 102.6) lockedShot(camera, { from: [2.83, 1.61, .69], at: [.64, 1.04, -.74], fov: 48 })
  else if (t < 107.25) shot(camera, v(2.34 - .17 * checksBreath, 1.68, -1.52), v(.82, 1.02 - .19 * collapse, -.18), 51)
  else {
    const quietens = ease(107.25, 110.8, t)
    shot(camera, v(1.07 - .10 * quietens, 1.39, 1.55),
      lookingAt(kacho, .095), 42 - 2 * quietens)
  }
}

function consultation(t: number, camera: THREE.PerspectiveCamera, stage: Office, mouthAt: MouthAt) {
  poseGetty(20, stage, mouthAt)
  stage.kaiser.root.visible = false
  const { kacho, melody } = stage
  const remembers = ease(112, 119.0, t)
  kacho.head.rotation.x += .08 * remembers
  kacho.head.rotation.y += .32
  melody.head.rotation.y -= .16
  face(kacho, { t, look: .24, mouth: mouthAt('kacho'), details: { brow: .64, frown: .24 } })
  face(melody, { t, look: -.27, mouth: mouthAt('melody'), details: { brow: .45, frown: .14 } })
  if (t < 122) shot(camera, v(1.05, 1.30, .52), lookingAt(kacho), 38)
  else shot(camera, v(-.76, 1.29, .81), lookingAt(melody, .04), 34)
}

export function shadowSpirits() {
  const group = new THREE.Group()
  const haze = new THREE.MeshBasicMaterial({ color: 0x1a1722, transparent: true, opacity: 0, depthWrite: false })
  const eyes = new THREE.MeshBasicMaterial({ color: 0x9690ae, transparent: true, opacity: 0, depthWrite: false })
  const blob = new THREE.SphereGeometry(1, 12, 8)
  const shapes = Array.from({ length: 9 }, (_, i) => {
    const wisp = new THREE.Group()
    const head = new THREE.Mesh(blob, haze)
    head.scale.set(.054 + .009 * (i % 3), .076, .044)
    wisp.add(head)
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(blob, eyes)
      eye.scale.set(.008, .013, .005)
      eye.position.set(.022 * side, .013, .044)
      wisp.add(eye)
    }
    for (let tail = 1; tail <= 3; tail++) {
      const lobe = new THREE.Mesh(blob, haze)
      lobe.position.set(-.013 * tail ** 1.4, -.050 * tail, -.009 * tail)
      lobe.scale.set(.05 - .01 * tail, .066 - .009 * tail, .037 - .008 * tail)
      wisp.add(lobe)
    }
    group.add(wisp)
    return wisp
  })
  return { group, shapes, haze, eyes }
}

function corridorStage() {
  const { scene } = justiceStage(JUSTICE_HALL, 0, -2.125)
  const melody = performer({ id: 'melody', position: [0, 0, 0] })
  const fugetsu = sister('fugetsu', [0, 0, 0])
  const kacho = sister('kacho', [0, 0, 0])
  const guardA = performer({ id: 'justice-clerk-escort', position: [0, 0, 0] })
  const guardB = performer({ id: 'hunter-association-security', position: [0, 0, 0] })
  const spirits = shadowSpirits()
  scene.add(melody.root, fugetsu.root, kacho.root, guardA.root, guardB.root, spirits.group)
  for (const x of [-6.2, -2, 2, 6.8]) light(scene, 0xcbd5ed, v(x, 2.44, 0), 6.8)
  return { scene, melody, fugetsu, kacho, guardA, guardB, spirits }
}

function crossing(t: number, camera: THREE.PerspectiveCamera, stage: ReturnType<typeof corridorStage>) {
  const { melody, kacho, fugetsu, guardA, guardB, spirits } = stage
  const p = (t - 140.1) * .47
  for (const [actor, x, lane, direction, phase] of [
    [melody, p, -.37, 1, 0], [guardA, p + 1.37, -.35, 1, .2],
    [fugetsu, -p, .34, -1, .25], [kacho, 1.03 - p, .39, -1, .48], [guardB, 2.27 - p, .40, -1, .62],
  ] as const) {
    reset(actor, t + phase)
    actor.root.position.set(x, 0, lane)
    actor.root.rotation.y = direction * Math.PI / 2
    walk(actor, Math.abs(p + 8) + phase, .89)
  }
  const listens = arc(t, [135.65, 139.3, 141.8, 145.0])
  const fear = ease(138.0, 147, t)
  melody.head.rotation.y -= .60 * listens
  melody.head.rotation.x += .09 * fear
  fugetsu.head.rotation.x += .30
  fugetsu.rig.figure.rotation.x += .10
  kacho.head.rotation.y -= .21
  face(melody, { t, look: -.22 * listens, details: { brow: .45 + .24 * fear, frown: .10 + .22 * fear, gazeY: .002, mouthPress: .19 } })
  face(fugetsu, { t: t + .31, details: { brow: .46, eye: .58, gazeY: -.002, mouthPress: .16 } })
  face(kacho, { t: t + .92, details: { brow: .57, mouthPress: .23 } })
  const sees = arc(t, [137.72, 140.12, 144.6, 146.13])
  spirits.group.position.copy(fugetsu.root.position)
  spirits.group.visible = sees > .001
  spirits.haze.opacity = .64 * sees
  spirits.eyes.opacity = .47 * sees
  spirits.shapes.forEach((wisp, i) => {
    const a = i * 2.4 + .42 * t
    const radius = .24 + .10 * (i % 3)
    wisp.position.set(radius * Math.cos(a), .73 + .1 * i + .066 * Math.sin(2.4 * t + i), radius * Math.sin(a))
    wisp.lookAt(camera.position)
  })
  if (t < 138) shot(camera, v(p - 2.04, 1.48, .65), lookingAt(melody, .21).lerp(lookingAt(fugetsu, .16), .40), 49)
  else if (t < 146) lockedShot(camera, { from: [-1.8, 1.55, -.58], at: [-.65, 1.21, .32], fov: 61 })
  else {
    const easesAway = ease(149.12, 151.8, t)
    shot(camera, v(p + 1.13 + .11 * easesAway, 1.47, -.04), lookingAt(melody, .02), 37 + 2 * easesAway)
  }
}

export function justiceEnding(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const office = invitationsStage()
  const wing = wingStage()
  const hall = corridorStage()
  return (t: number, mouthAt: MouthAt) => {
    if (t < 20) {
      officeShot(t, camera, office, mouthAt)
      renderer.render(office.scene, camera)
    } else if (t < 111) {
      if (t < 38) briefing(t, camera, wing, mouthAt)
      else twinsRoom(t, camera, wing, mouthAt)
      renderer.render(wing.scene, camera)
    } else if (t < 129) {
      consultation(t, camera, office, mouthAt)
      renderer.render(office.scene, camera)
    } else {
      crossing(t, camera, hall)
      renderer.render(hall.scene, camera)
    }
  }
}
