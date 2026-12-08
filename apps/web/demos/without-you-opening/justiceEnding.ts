import { floorShade } from './physicalContact'
import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { JUSTICE_HALL } from '../../src/lib/tour/justiceBureauView'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { ease, face, performer, type Performer } from './cast'
import { gettyFrame, poseGetty } from './justiceGetty'
import { fps } from './justiceEndingScore.json'
import { invitationsStage } from './justiceInvitations'
import { arc, walk, type MouthAt } from './passage'
import { reset } from './reunionActing'
import { justiceShoulders } from './room1010Set'
import { DOOR_X, DOOR_Z, magicalDoor } from './wormSet'
import { twinsRoom } from './justiceTwinsRoom'

export const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

const quiet: MouthAt = () => undefined

const handoff = 20 - 1 / fps

const protectedWing = 'tier-2-ministry-of-justice-witness-protection'

const readingChair = 'tier-1-royal-residential-sector-room-1014-living-seat-18'

export const lookingAt = (actor: Performer, drop = 0.07) =>
  actor.head.getWorldPosition(v()).add(v(0, -drop, 0))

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
        : item,
    ),
  }
  const stagedShip = { ...ship, plans: new Map(ship.plans).set(space.tierId, stagedPlan) }
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({
    ship: stagedShip,
    world: EMPTY_WORLD,
    tierId: space.tierId,
    reveal: false,
    dustScale: 0,
  })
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
  scene.add(built.root, new THREE.HemisphereLight(0xe8e0e6, 0x787588, 1.5))
  return { scene, architecture: built.root }
}

function light(
  scene: THREE.Scene,
  color: number,
  { position, power }: { position: THREE.Vector3; power: number },
) {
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
  const kacho = sister('kacho', [1.6, 0, -0.82])
  const fugetsu = sister('fugetsu', [0.42, 0, -1.76])
  const kaiser = performer({ id: 'kaiser', position: [5.48, 0, -4.24], heading: 0.29 })
  const steiner = performer({ id: 'steiner', position: [6.72, 0, -3.76], heading: -1.7 })
  const portal = magicalDoor(architecture)
  portal.door.position.x += 0.33 - DOOR_X
  portal.door.position.z += -2.59 - DOOR_Z
  const remote = new THREE.Group()
  const device = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.15, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x2e333d }),
  )
  const button = new THREE.Mesh(
    new THREE.CylinderGeometry(0.021, 0.021, 0.015, 20),
    new THREE.MeshStandardMaterial({ color: 0xa34e51 }),
  )
  button.rotation.x = Math.PI / 2
  button.position.set(0, 0.028, 0.022)
  remote.add(device, button)
  kaiser.rig.arms[1].getObjectByName('hand-right')?.add(remote)
  remote.position.set(0.03, -0.065, 0.026)
  remote.rotation.x = 0.15
  scene.add(kacho.root, fugetsu.root, kaiser.root, steiner.root, portal.door)
  light(scene, 0xc3d9ff, { position: v(-0.57, 2.8, -1.1), power: 8.4 })
  light(scene, 0xadc5ff, { position: v(1.87, 2.35, -4.4), power: 8.5 })
  light(scene, 0xc1d4fa, { position: v(6.1, 2.9, -2.3), power: 14 })
  const shadeKacho = floorShade(scene, kacho)
  return { scene, kacho, fugetsu, kaiser, steiner, portal, remote, shadeKacho }
}

export type Wing = ReturnType<typeof wingStage>

type Office = ReturnType<typeof invitationsStage>

function officeShot(
  t: number,
  camera: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: Office; mouthAt: MouthAt },
) {
  stage.kaiser.root.visible = true
  poseGetty(handoff + t, stage, quiet)
  const { kacho, kaiser, melody } = stage
  if (t > 0) {
    const resolves = ease(0.46, 3.0, t)
    const teases = arc(t, [9.47, 10.54, 12.5, 15.54])
    kacho.head.rotation.x -= 0.135 * resolves
    kacho.head.rotation.z += 0.066 * teases
    face(kacho, {
      t: t + 42,
      smile: 0.23 * teases,
      look: -0.2 + 0.42 * resolves,
      mouth: mouthAt('kacho'),
      details: { brow: 0.55 - 0.24 * teases, gazeY: -0.002, mouthPress: 0.11 + 0.11 * resolves },
    })
    const turns = ease(3.7, 5.32, t)
    kaiser.head.rotation.y += 0.43 * turns
    kaiser.head.rotation.x -= 0.043 * turns
    face(kaiser, {
      t: t + 37,
      look: 0.35 * turns,
      mouth: mouthAt('kaiser'),
      details: { brow: 0.38 + 0.13 * ease(13.5, 15.8, t) },
    })
    face(melody, {
      t: t + 43,
      look: 0.25,
      mouth: mouthAt('melody'),
      details: { brow: 0.5, frown: 0.21 },
    })
  }
  if (t < 4) {
    gettyFrame(handoff + t, camera, stage)
    return
  }
  if (t < 9.5) shot(camera, v(-0.55, 1.36, 0.99), { target: lookingAt(kaiser, 0.1), fov: 41 })
  else if (t < 14.2) shot(camera, v(0.77, 1.27, 0.7), { target: lookingAt(kacho), fov: 37 })
  else
    shot(camera, v(-1.9, 1.55, 0.43), {
      target: lookingAt(kaiser).lerp(lookingAt(kacho), 0.53),
      fov: 51,
    })
}

export function shot(
  camera: THREE.PerspectiveCamera,
  position: THREE.Vector3,
  { target, fov }: { target: THREE.Vector3; fov: number },
) {
  camera.up.set(0, 1, 0)
  camera.position.copy(position)
  camera.lookAt(target)
  camera.fov = fov
  camera.updateProjectionMatrix()
}

function briefing(
  t: number,
  camera: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: Wing; mouthAt: MouthAt },
) {
  const { kaiser, steiner, kacho, fugetsu, portal, remote } = stage
  portal.door.visible = false
  remote.visible = t >= 26.3
  kacho.root.visible = true
  fugetsu.root.visible = false
  kacho.root.position.set(3.95, 0, -3.18)
  kacho.root.rotation.y = 1.85
  reset(kacho, t)
  face(kacho, { t, look: 0.25, details: { brow: 0.46 } })
  reset(kaiser, t)
  reset(steiner, t + 1)
  const turns = ease(23.52, 25.91, t)
  const shows = arc(t, [26.1, 27.2, 31.5, 34.3])
  kaiser.root.rotation.y = -0.72 + 1.73 * turns
  kaiser.rig.arms[1].rotation.x -= 0.42 * shows
  kaiser.rig.arms[1].rotation.z -= 0.17 * shows
  kaiser.rig.arms[1].getObjectByName('elbow-right')!.rotation.x -= 1.24 * shows
  steiner.head.rotation.x += 0.215 * shows
  face(kaiser, { t, look: 0.17, mouth: mouthAt('kaiser'), details: { brow: 0.44 } })
  face(steiner, { t: t + 0.9, look: -0.14, mouth: mouthAt('steiner'), details: { brow: 0.53 } })
  if (t < 27)
    shot(camera, v(4.57, 1.64, -1.2), {
      target: lookingAt(kaiser).lerp(lookingAt(steiner), 0.35),
      fov: 51,
    })
  else if (t >= 29.5 && t < 31.35) {
    const button = remote.getWorldPosition(v())
    shot(camera, button.clone().add(v(0.46, 0.26, 0.53)), { target: button, fov: 26 })
  } else
    shot(camera, v(6.11, 1.55, -2.27), {
      target: lookingAt(kaiser).lerp(lookingAt(steiner), 0.5),
      fov: 48,
    })
}

function consultation(
  t: number,
  camera: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: Office; mouthAt: MouthAt },
) {
  poseGetty(20, stage, mouthAt)
  stage.kaiser.root.visible = false
  const { kacho, melody } = stage
  const remembers = ease(112, 119.0, t)
  kacho.head.rotation.x += 0.08 * remembers
  kacho.head.rotation.y += 0.32
  melody.head.rotation.y -= 0.16
  face(kacho, { t, look: 0.24, mouth: mouthAt('kacho'), details: { brow: 0.64, frown: 0.24 } })
  face(melody, { t, look: -0.27, mouth: mouthAt('melody'), details: { brow: 0.45, frown: 0.14 } })
  if (t < 122) shot(camera, v(1.05, 1.3, 0.52), { target: lookingAt(kacho), fov: 38 })
  else shot(camera, v(-0.76, 1.29, 0.81), { target: lookingAt(melody, 0.04), fov: 34 })
}

export function shadowSpirits() {
  const group = new THREE.Group()
  const haze = new THREE.MeshBasicMaterial({
    color: 0x1a1722,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const eyes = new THREE.MeshBasicMaterial({
    color: 0x9690ae,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const blob = new THREE.SphereGeometry(1, 12, 8)
  const shapes = Array.from({ length: 9 }, (_, i) => {
    const wisp = new THREE.Group()
    const head = new THREE.Mesh(blob, haze)
    head.scale.set(0.054 + 0.009 * (i % 3), 0.076, 0.044)
    wisp.add(head)
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(blob, eyes)
      eye.scale.set(0.008, 0.013, 0.005)
      eye.position.set(0.022 * side, 0.013, 0.044)
      wisp.add(eye)
    }
    for (let tail = 1; tail <= 3; tail++) {
      const lobe = new THREE.Mesh(blob, haze)
      lobe.position.set(-0.013 * tail ** 1.4, -0.05 * tail, -0.009 * tail)
      lobe.scale.set(0.05 - 0.01 * tail, 0.066 - 0.009 * tail, 0.037 - 0.008 * tail)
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
  for (const x of [-6.2, -2, 2, 6.8])
    light(scene, 0xcbd5ed, { position: v(x, 2.44, 0), power: 6.8 })
  return { scene, melody, fugetsu, kacho, guardA, guardB, spirits }
}

function crossing(
  t: number,
  camera: THREE.PerspectiveCamera,
  stage: ReturnType<typeof corridorStage>,
) {
  const { melody, kacho, fugetsu, guardA, guardB, spirits } = stage
  const p = (t - 140.1) * 0.47
  for (const [actor, x, lane, direction, phase] of [
    [melody, p, -0.37, 1, 0],
    [guardA, p + 1.37, -0.35, 1, 0.2],
    [fugetsu, -p, 0.34, -1, 0.25],
    [kacho, 1.03 - p, 0.39, -1, 0.48],
    [guardB, 2.27 - p, 0.4, -1, 0.62],
  ] as const) {
    reset(actor, t + phase)
    actor.root.position.set(x, 0, lane)
    actor.root.rotation.y = (direction * Math.PI) / 2
    walk(actor, Math.abs(p + 8) + phase, 0.89)
  }
  const listens = arc(t, [135.65, 139.3, 141.8, 145.0])
  const fear = ease(138.0, 147, t)
  melody.head.rotation.y -= 0.6 * listens
  melody.head.rotation.x += 0.09 * fear
  fugetsu.head.rotation.x += 0.3
  fugetsu.rig.figure.rotation.x += 0.1
  kacho.head.rotation.y -= 0.21
  face(melody, {
    t,
    look: -0.22 * listens,
    details: { brow: 0.45 + 0.24 * fear, frown: 0.1 + 0.22 * fear, gazeY: 0.002, mouthPress: 0.19 },
  })
  face(fugetsu, {
    t: t + 0.31,
    details: { brow: 0.46, eye: 0.58, gazeY: -0.002, mouthPress: 0.16 },
  })
  face(kacho, { t: t + 0.92, details: { brow: 0.57, mouthPress: 0.23 } })
  const sees = arc(t, [137.72, 140.12, 144.6, 146.13])
  spirits.group.position.copy(fugetsu.root.position)
  spirits.group.visible = sees > 0.001
  spirits.haze.opacity = 0.64 * sees
  spirits.eyes.opacity = 0.47 * sees
  spirits.shapes.forEach((wisp, i) => {
    const a = i * 2.4 + 0.42 * t
    const radius = 0.24 + 0.1 * (i % 3)
    wisp.position.set(
      radius * Math.cos(a),
      0.73 + 0.1 * i + 0.066 * Math.sin(2.4 * t + i),
      radius * Math.sin(a),
    )
    wisp.lookAt(camera.position)
  })
  if (t < 138)
    shot(camera, v(p - 2.04, 1.48, 0.65), {
      target: lookingAt(melody, 0.21).lerp(lookingAt(fugetsu, 0.16), 0.4),
      fov: 49,
    })
  else if (t < 146)
    lockedShot(camera, { from: [-1.8, 1.55, -0.58], at: [-0.65, 1.21, 0.32], fov: 61 })
  else {
    const easesAway = ease(149.12, 151.8, t)
    shot(camera, v(p + 1.13 + 0.11 * easesAway, 1.47, -0.04), {
      target: lookingAt(melody, 0.02),
      fov: 37 + 2 * easesAway,
    })
  }
}

export function justiceEnding(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const office = invitationsStage()
  const wing = wingStage()
  const hall = corridorStage()
  return (t: number, mouthAt: MouthAt) => {
    if (t < 20) {
      officeShot(t, camera, { stage: office, mouthAt })
      renderer.render(office.scene, camera)
    } else if (t < 111) {
      if (t < 38) briefing(t, camera, { stage: wing, mouthAt })
      else twinsRoom(t, camera, { stage: wing, mouthAt })
      renderer.render(wing.scene, camera)
    } else if (t < 129) {
      consultation(t, camera, { stage: office, mouthAt })
      renderer.render(office.scene, camera)
    } else {
      crossing(t, camera, hall)
      renderer.render(hall.scene, camera)
    }
  }
}
