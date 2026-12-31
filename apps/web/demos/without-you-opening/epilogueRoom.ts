import { floorShade } from './physicalContact'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face, performer, type Performer } from './cast'
import { earpieces } from './concertIntro'
import { arc } from './passage'
import { bedroom } from './quarters'
import { reset } from './reunionActing'
import { aimDown, touch } from './wormMotion'
import { DOOR_X, DOOR_Z, magicalDoor } from './wormSet'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Twins = { fugetsu: Performer; kacho: Performer }
const sillZ = DOOR_Z + 0.087

function sheet() {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.03, 39, 32).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: 0xa29ea9, side: THREE.DoubleSide }),
  )
  mesh.position.set(-5.8, 0.81, 7.59)
  return mesh
}

export function sheetHeight(x: number, z: number, motion: number) {
  const ridge = Math.exp(-((x - 0.52) ** 2) / 0.102) + Math.exp(-((x + 0.52) ** 2) / 0.111)
  const supported = 0.18 + 0.064 * ease(-0.41, 0.49, z)
  const ripples = 0.013 * Math.sin(9.7 * x + 8 * z) + 0.008 * Math.cos(16 * z - 6 * x)
  return supported * ridge + motion * Math.exp(-((x - 0.5) ** 2) / 0.27) + ripples
}

export function sheetMotion(t: number) {
  return 0.018 * arc(t, [11.5, 11.66, 11.93, 13.08]) + 0.004 * Math.sin(2.4 * t)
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
  const model = (id: string) =>
    performer({ id, position: [DOOR_X, 0, sillZ], royalCostume: 'twins-banquet' })
  const twins = { kacho: model('prince-kacho'), fugetsu: model('prince-fugetsu') }
  for (const who of Object.values(twins)) {
    earpieces(who).forEach((part) => {
      part.visible = true
    })
    for (const name of [
      'twins-banquet-chevron-0',
      'twins-banquet-chevron-1',
      'twins-banquet-pin',
    ]) {
      const detail = who.rig.figure.getObjectByName(name)
      if (detail) {
        who.rig.torso.attach(detail)
        detail.position.z += 0.004
      }
    }
  }
  const warm = new THREE.PointLight(0xffce9d, 11.5, 9.6, 1.66)
  warm.position.set(-4.46, 2.61, 7.09)
  const cool = new THREE.PointLight(0xa9b4d4, 4.6, 8, 1.62)
  cool.position.set(-7.46, 2.13, 8.82)
  const threshold = new THREE.PointLight(0xffb06d, 0, 2.6, 1.58)
  threshold.position.set(DOOR_X + 0.13, 0.68, sillZ - 0.24)
  const cover = sheet()
  scene.add(
    furnishings,
    portal.door,
    twins.kacho.root,
    twins.fugetsu.root,
    warm,
    cool,
    threshold,
    cover,
    new THREE.HemisphereLight(0xd9ccd2, 0x5a5369, 0.86),
  )
  const shade = Object.values(twins).map((who) => floorShade(scene, who, 0.3))
  return { scene, twins, portal, threshold, cover, warm, cool, shade }
}

type Room = ReturnType<typeof epilogueRoom>

function exitMotion(t: number, who: Performer, from: { delay: number; offset: number }) {
  const local = t - from.delay
  const crawl = ease(7.84, 9.24, local)
  const shiftsAside = ease(8.5, 9.53, local)
  const rises = ease(9.12, 10.02, local)
  const turns = ease(9.52, 10.15, local)
  const { root, rig, head } = who
  const x = DOOR_X + from.offset * 0.73 * shiftsAside
  root.position.set(x, 0.033, sillZ - 0.26 + 0.82 * crawl)
  root.rotation.y = (from.delay ? 0.43 : -1.02) * turns
  reset(who, local + 71)
  root.visible = local >= 7.8
  rig.figure.rotation.x = 1.04 - 0.91 * rises
  rig.figure.rotation.z = 0.045 * rises
  const hips = rig.legs[0].getWorldPosition(v()).lerp(rig.legs[1].getWorldPosition(v()), 0.5)
  const pelvis = v(x, 0.24 + 0.046 * crawl + 0.18 * rises, root.position.z)
  rig.figure.position.add(root.worldToLocal(pelvis).sub(root.worldToLocal(hips)))
  head.rotation.x -= 0.83 * (1 - rises)
  head.rotation.y += (from.delay ? -0.28 : 0.23) * turns

  const { knees, feet } = humanJointSlots(rig)
  for (const [i, hip] of rig.legs.entries()) {
    const side = i ? 1 : -1
    const down = ease(8.06 + 0.15 * i, 8.53 + 0.15 * i, local)
    const hipAt = hip.getWorldPosition(v())
    const length = hipAt.distanceTo(knees[i].getWorldPosition(v()))
    const kneeY = 0.104 + 0.05 * (1 - down)
    const reach = Math.sqrt(Math.max(0, length ** 2 - (hipAt.y - kneeY) ** 2))
    const kneeAt = hipAt.clone().addScaledVector(v(0.18 * side, 0, -0.98).normalize(), reach)
    kneeAt.y = kneeY
    aimDown(hip, knees[i], { to: kneeAt, weight: 1 })
    const actual = knees[i].getWorldPosition(v())
    aimDown(knees[i], feet[i], {
      to: actual.clone().add(v(0.012 * side, -0.045, -0.36)),
      weight: 1,
    })
    const loads = i === 0 ? ease(8.75, 9.12, local) : ease(9.17, 9.61, local)
    const ankle = v(DOOR_X + from.offset * 0.73 + 0.14 * side, 0.073, sillZ + (i ? 0.52 : 0.82))
    reachHumanLimb({ root: hip, hinge: knees[i], end: feet[i] }, ankle, {
      weight: loads,
      pole: ankle.clone().add(v(0.1 * side, 0.26, 0.29)),
    })
    const flat = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), root.rotation.y)
    feet[i].quaternion.slerp(
      knees[i].getWorldQuaternion(new THREE.Quaternion()).invert().multiply(flat),
      loads,
    )
    const plant = arc(local, [7.85 + 0.15 * i, 8.27 + 0.15 * i, 9.29 + 0.14 * i, 9.64 + 0.22 * i])
    touch(who, i, {
      point: v(DOOR_X + 0.22 * side + from.offset * 0.4, 0.053, sillZ + 0.89 + 0.09 * i),
      amount: 0.999 * plant,
      fingers: v(0.12 * side, -0.14, 0.99),
      palm: v(0, -0.99, -0.03),
      pole: v(DOOR_X + 0.34 * side + from.offset * 0.36, 0.26, sillZ + 0.73),
      pose: 'book',
    })
  }
  face(who, {
    t: local + 3.61,
    look: -0.15 * turns,
    smile: (from.delay ? 0.15 : 0.06) * turns,
    details: { brow: 0.25 - 0.08 * turns, mouthPress: 0.1 },
  })
}

function claspAtSill(t: number, { fugetsu, kacho }: Twins) {
  const meets = ease(10.19, 10.92, t)
  const mark = v(DOOR_X + 0.19, 0.58, sillZ + 0.63)
  for (const { who, hand, side } of [
    { who: fugetsu, hand: 1, side: 1 },
    { who: kacho, hand: 1, side: -1 },
  ]) {
    touch(who, hand, {
      point: mark.clone().add(v(0.033 * side, 0.013 * side, 0.018 * side)),
      amount: 0.99 * meets,
      fingers: v(0.53 * side, -0.32, -0.7 * side),
      palm: v(-0.22 * side, -0.86 * side, -0.2),
      pole: v(DOOR_X + 0.47 * side, 0.49, sillZ + 0.58 + 0.19 * side),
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
  stage.threshold.intensity = 2.3 * open
  exitMotion(t, stage.twins.fugetsu, { delay: 0, offset: -0.47 })
  exitMotion(t, stage.twins.kacho, { delay: 1.3, offset: 0.058 })
  claspAtSill(t, stage.twins)
  stage.shade.forEach((move) => move())
  camera.up.set(0, 1, 0)
  const settle = ease(8.7, 11.1, t)
  camera.position.set(-8.38 + 0.07 * drift, 1.12 + 0.24 * drift, 7.04 + 0.05 * drift)
  camera.lookAt(DOOR_X - 0.15 * drift, 0.52 + 0.31 * settle, sillZ + 0.24 + 0.36 * drift)
  camera.fov = 65 + 4 * drift
  camera.updateProjectionMatrix()
}

function onPillow(t: number, who: Performer, other: boolean) {
  const rests = ease(11.52, 12.98, t)
  const looks = ease(12.35, 14.25, t)
  const closes = ease(16.85, 18.77, t)
  const pulse = 0.008 * Math.sin(t * 3.07 + (other ? 0.94 : 0.05)) * (1 - 0.53 * closes)
  const side = other ? -1 : 1
  reset(who, t + 26)
  who.root.visible = true
  who.root.position.set(-5.8 + 0.49 * side, 0.86 - 0.019 * rests, 7.895 - 0.026 * rests)
  who.root.rotation.y = Math.PI - 0.027 * side
  who.rig.figure.rotation.set(-Math.PI / 2 + 0.031, 0.044 * side, -0.042 + 0.026 * rests)
  who.rig.torso.position.y += pulse
  who.rig.torso.position.z += pulse
  who.head.rotation.x -= 0.06 + 0.07 * looks
  who.head.rotation.y += 0.21 * side + 0.81 * side * looks
  who.head.rotation.z += 0.064 * side + 0.043 * side * looks
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    touch(who, i, {
      point: who.root.position.clone().add(v(0.32 * s, 0.074, 0.56 - 0.27 * i)),
      amount: 0.91,
      fingers: v(0.17 * s, -0.06, -0.99),
      palm: v(0.06, -0.96, -0.19),
      pole: who.root.position.clone().add(v(0.41 * s, 0.12, 0.78)),
      pose: 'relaxed',
    })
  }
  face(who, {
    t: t + (other ? 3.16 : 0.82),
    look: -0.34 * side,
    smile: 0.2 + 0.09 * looks,
    details: {
      eye: other ? 0.86 - 0.13 * closes : 0.94 - 0.92 * closes,
      brow: 0.17,
      mouthPress: 0.09,
      gazeY: -0.004,
    },
  })
}

export function bedsideEpilogue(t: number, camera: THREE.PerspectiveCamera, stage: Room) {
  stage.portal.door.visible = false
  stage.threshold.intensity = 0
  stage.cover.visible = true
  stage.shade.forEach((move) => move(-0.15))
  onPillow(t, stage.twins.fugetsu, false)
  onPillow(t, stage.twins.kacho, true)
  laySheet(t, stage.cover)
  camera.up.set(0, 1, 0)
  if (t < 16.5) {
    const creeps = ease(11.52, 16.38, t)
    camera.position.set(-5.41 - 0.16 * creeps, 1.94 - 0.09 * creeps, 7.5 + 0.3 * creeps)
    camera.lookAt(-5.86, 0.9, 8.71 + 0.06 * creeps)
    camera.fov = 54
  } else {
    const holds = ease(16.52, 19.95, t)
    camera.position.set(-5.76 - 0.02 * holds, 1.78 - 0.072 * holds, 8.44 + 0.12 * holds)
    const fugetsu = stage.twins.fugetsu.head.getWorldPosition(v())
    const kacho = stage.twins.kacho.head.getWorldPosition(v())
    camera.lookAt(fugetsu.lerp(kacho, 0.43).add(v(0, -0.037, -0.026)))
    camera.fov = 48
  }
  camera.updateProjectionMatrix()
}
