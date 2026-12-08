import { floorShade } from './physicalContact'
import { reachHumanLimb } from '../../src/lib/tour/humanLimbReach'
import * as THREE from 'three'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
import { ease, face, performer, type Performer } from './cast'
import { earpieces } from './concertIntro'
import { arc } from './passage'
import { bedroom } from './quarters'
import { reset } from './reunionActing'
import { aimDown, touch } from './wormMotion'
import { DOOR_X, DOOR_Z, magicalDoor } from './wormSet'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Twins = { fugetsu: Performer; kacho: Performer }
const sillZ = DOOR_Z + .087

function sheet() {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.20, 1.03, 39, 32).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: 0xa29ea9, side: THREE.DoubleSide }),
  )
  mesh.position.set(-5.8, .810, 7.59)
  return mesh
}

export function sheetHeight(x: number, z: number, motion: number) {
  const ridge = Math.exp(-((x - .52) ** 2) / .102) + Math.exp(-((x + .52) ** 2) / .111)
  const supported = .18 + .064 * ease(-.41, .49, z)
  const ripples = .013 * Math.sin(9.7 * x + 8 * z) + .008 * Math.cos(16 * z - 6 * x)
  return supported * ridge + motion * Math.exp(-((x - .5) ** 2) / .27) + ripples
}

export function sheetMotion(t: number) {
  return .018 * arc(t, [11.5, 11.66, 11.93, 13.08]) + .004 * Math.sin(2.4 * t)
}

function laySheet(t: number, cover: ReturnType<typeof sheet>) {
  const points = cover.geometry.attributes.position!
  const motion = sheetMotion(t)
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i)
    const z = points.getZ(i)
    points.setY(i, sheetHeight(x, z, motion))
  }
  points.needsUpdate = true
  cover.geometry.computeVertexNormals()
}

export function epilogueRoom() {
  const furnishings = bedroom()
  const portal = magicalDoor(furnishings)
  portal.door.position.z = sillZ
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x211c25)
  const model = (id: string) => performer({ id, position: [DOOR_X, 0, sillZ], royalCostume: 'twins-banquet' })
  const twins = { kacho: model('prince-kacho'), fugetsu: model('prince-fugetsu') }
  for (const who of Object.values(twins)) {
    earpieces(who).forEach((part) => { part.visible = true })
    for (const name of ['twins-banquet-chevron-0', 'twins-banquet-chevron-1', 'twins-banquet-pin']) {
      const detail = who.rig.figure.getObjectByName(name)
      if (detail) {
        who.rig.torso.attach(detail)
        detail.position.z += .004
      }
    }
  }
  const warm = new THREE.PointLight(0xffce9d, 11.5, 9.6, 1.66)
  warm.position.set(-4.46, 2.61, 7.09)
  const cool = new THREE.PointLight(0xa9b4d4, 4.6, 8, 1.62)
  cool.position.set(-7.46, 2.13, 8.82)
  const threshold = new THREE.PointLight(0xffb06d, 0, 2.6, 1.58)
  threshold.position.set(DOOR_X + .13, .68, sillZ - .24)
  const cover = sheet()
  scene.add(furnishings, portal.door, twins.kacho.root, twins.fugetsu.root, warm, cool, threshold, cover,
    new THREE.HemisphereLight(0xd9ccd2, 0x5a5369, .86))
  const shade = Object.values(twins).map((who) => floorShade(scene, who, .30))
  return { scene, twins, portal, threshold, cover, warm, cool, shade }
}

type Room = ReturnType<typeof epilogueRoom>

function exitMotion(t: number, who: Performer, from: { delay: number; offset: number }) {
  const local = t - from.delay
  const crawl = ease(7.84, 9.24, local)
  const shiftsAside = ease(8.50, 9.53, local)
  const rises = ease(9.12, 10.02, local)
  const turns = ease(9.52, 10.15, local)
  const { root, rig, head } = who
  const x = DOOR_X + from.offset * .73 * shiftsAside
  root.position.set(x, .033, sillZ - .26 + .82 * crawl)
  root.rotation.y = (from.delay ? .43 : -1.02) * turns
  reset(who, local + 71)
  root.visible = local >= 7.80
  rig.figure.rotation.x = 1.04 - .91 * rises
  rig.figure.rotation.z = .045 * rises
  const hips = rig.legs[0].getWorldPosition(v()).lerp(rig.legs[1].getWorldPosition(v()), .5)
  const pelvis = v(x, .24 + .046 * crawl + .18 * rises, root.position.z)
  rig.figure.position.add(root.worldToLocal(pelvis).sub(root.worldToLocal(hips)))
  head.rotation.x -= .83 * (1 - rises)
  head.rotation.y += (from.delay ? -.28 : .23) * turns

  const { knees, feet } = humanJointSlots(rig)
  for (const [i, hip] of rig.legs.entries()) {
    const side = i ? 1 : -1
    const down = ease(8.06 + .15 * i, 8.53 + .15 * i, local)
    const hipAt = hip.getWorldPosition(v())
    const length = hipAt.distanceTo(knees[i].getWorldPosition(v()))
    const kneeY = .104 + .050 * (1 - down)
    const reach = Math.sqrt(Math.max(0, length ** 2 - (hipAt.y - kneeY) ** 2))
    const kneeAt = hipAt.clone().addScaledVector(v(.18 * side, 0, -.98).normalize(), reach)
    kneeAt.y = kneeY
    aimDown(hip, knees[i], { to: kneeAt, weight: 1 })
    const actual = knees[i].getWorldPosition(v())
    aimDown(knees[i], feet[i], { to: actual.clone().add(v(.012 * side, -.045, -.36)), weight: 1 })
    const loads = i === 0 ? ease(8.75, 9.12, local) : ease(9.17, 9.61, local)
    const ankle = v(DOOR_X + from.offset * .73 + .14 * side, .073, sillZ + (i ? .52 : .82))
    reachHumanLimb({ root: hip, hinge: knees[i], end: feet[i] }, ankle, {
      weight: loads, pole: ankle.clone().add(v(.10 * side, .26, .29)),
    })
    const flat = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), root.rotation.y)
    feet[i].quaternion.slerp(knees[i].getWorldQuaternion(new THREE.Quaternion()).invert().multiply(flat), loads)
    const plant = arc(local, [7.85 + .15 * i, 8.27 + .15 * i, 9.29 + .14 * i, 9.64 + .22 * i])
    touch(who, i, {
      point: v(DOOR_X + .22 * side + from.offset * .40, .053, sillZ + .89 + .09 * i),
      amount: .999 * plant,
      fingers: v(.12 * side, -.14, .99),
      palm: v(0, -.99, -.03),
      pole: v(DOOR_X + .34 * side + from.offset * .36, .26, sillZ + .73),
      pose: 'book',
    })
  }
  face(who, { t: local + 3.61, look: -.15 * turns, smile: (from.delay ? .15 : .06) * turns, details: { brow: .25 - .08 * turns, mouthPress: .10 } })
}

function claspAtSill(t: number, { fugetsu, kacho }: Twins) {
  const meets = ease(10.19, 10.92, t)
  const mark = v(DOOR_X + .19, .58, sillZ + .63)
  for (const { who, hand, side } of [
    { who: fugetsu, hand: 1, side: 1 },
    { who: kacho, hand: 1, side: -1 },
  ]) {
    touch(who, hand, {
      point: mark.clone().add(v(.033 * side, .013 * side, .018 * side)),
      amount: .99 * meets,
      fingers: v(.53 * side, -.32, -.70 * side),
      palm: v(-.22 * side, -.86 * side, -.20),
      pole: v(DOOR_X + .47 * side, .49, sillZ + .58 + .19 * side),
      pose: 'relaxed',
    })
  }
}

export function returnThroughDoor(t: number, camera: THREE.PerspectiveCamera, stage: Room) {
  const open = ease(7.28, 7.98, t)
  const drift = ease(8.55, 11.45, t)
  stage.cover.visible = false
  stage.portal.door.visible = true
  stage.portal.leaf.rotation.y = 1.76 * open
  stage.threshold.intensity = 2.30 * open
  exitMotion(t, stage.twins.fugetsu, { delay: 0, offset: -.47 })
  exitMotion(t, stage.twins.kacho, { delay: 1.30, offset: .058 })
  claspAtSill(t, stage.twins)
  stage.shade.forEach((move) => move())
  camera.up.set(0, 1, 0)
  const settle = ease(8.7, 11.1, t)
  camera.position.set(-8.38 + .07 * drift, 1.12 + .24 * drift, 7.04 + .05 * drift)
  camera.lookAt(DOOR_X - .15 * drift, .52 + .31 * settle, sillZ + .24 + .36 * drift)
  camera.fov = 65 + 4 * drift
  camera.updateProjectionMatrix()
}

function onPillow(t: number, who: Performer, other: boolean) {
  const rests = ease(11.52, 12.98, t)
  const looks = ease(12.35, 14.25, t)
  const closes = ease(16.85, 18.77, t)
  const pulse = .008 * Math.sin(t * 3.07 + (other ? .94 : .05)) * (1 - .53 * closes)
  const side = other ? -1 : 1
  reset(who, t + 26)
  who.root.visible = true
  who.root.position.set(-5.8 + .49 * side, .860 - .019 * rests, 7.895 - .026 * rests)
  who.root.rotation.y = Math.PI - .027 * side
  who.rig.figure.rotation.set(-Math.PI / 2 + .031, .044 * side, -.042 + .026 * rests)
  who.rig.torso.position.y += pulse
  who.rig.torso.position.z += pulse
  who.head.rotation.x -= .06 + .07 * looks
  who.head.rotation.y += .21 * side + .81 * side * looks
  who.head.rotation.z += .064 * side + .043 * side * looks
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    touch(who, i, {
      point: who.root.position.clone().add(v(.32 * s, .074, .56 - .27 * i)),
      amount: .91,
      fingers: v(.17 * s, -.06, -.99),
      palm: v(.06, -.96, -.19),
      pole: who.root.position.clone().add(v(.41 * s, .12, .78)),
      pose: 'relaxed',
    })
  }
  face(who, {
    t: t + (other ? 3.16 : .82),
    look: -.34 * side,
    smile: .20 + .09 * looks,
    details: { eye: other ? .86 - .13 * closes : .94 - .92 * closes, brow: .17, mouthPress: .09, gazeY: -.004 },
  })
}

export function bedsideEpilogue(t: number, camera: THREE.PerspectiveCamera, stage: Room) {
  stage.portal.door.visible = false
  stage.threshold.intensity = 0
  stage.cover.visible = true
  stage.shade.forEach((move) => move(-.15))
  onPillow(t, stage.twins.fugetsu, false)
  onPillow(t, stage.twins.kacho, true)
  laySheet(t, stage.cover)
  camera.up.set(0, 1, 0)
  if (t < 16.5) {
    const creeps = ease(11.52, 16.38, t)
    camera.position.set(-5.41 - .16 * creeps, 1.94 - .09 * creeps, 7.50 + .30 * creeps)
    camera.lookAt(-5.86, .90, 8.71 + .06 * creeps)
    camera.fov = 54
  } else {
    const holds = ease(16.52, 19.95, t)
    camera.position.set(-5.76 - .02 * holds, 1.78 - .072 * holds, 8.44 + .12 * holds)
    const fugetsu = stage.twins.fugetsu.head.getWorldPosition(v())
    const kacho = stage.twins.kacho.head.getWorldPosition(v())
    camera.lookAt(fugetsu.lerp(kacho, .43).add(v(0, -.037, -.026)))
    camera.fov = 48
  }
  camera.updateProjectionMatrix()
}
