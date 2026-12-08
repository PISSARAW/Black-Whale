import * as THREE from 'three'
import { ease, face, performer, type Performer } from './cast'
import { arc, walk, type MouthAt } from './passage'
import { livingRoom } from './study'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const kachoMark: [number, number, number] = [-0.55, 0, -0.06]
const seikoMark: [number, number, number] = [-1.8, 0, -0.55]
const towardSeiko = -1.94
const towardKacho = towardSeiko + Math.PI
type Cast = { kacho: Performer; seiko: Performer }

function kachoHands(t: number, who: Performer) {
  const opens = arc(t, [4.34, 5.56, 6.6, 7.87])
  const attaches = arc(t, [3.98, 4.58, 7.48, 8.11])
  const hand = who.root.localToWorld(
    v(-0.25 - 0.115 * opens, 0.83 + 0.47 * opens, 0.15 + 0.21 * opens),
  )
  touch(who, 0, {
    point: hand,
    amount: attaches,
    fingers: v(-0.3, -0.74 + 0.68 * opens, -0.39 - 0.37 * opens),
    palm: v(0.31, 0.2 + 0.69 * opens, -0.19 + 0.14 * opens),
    pole: who.root.localToWorld(v(-0.34, 0.67, 0.065)),
    pose: 'relaxed',
  })
}

export function kachoActs(t: number, who: Performer, mouthAt: MouthAt) {
  const request = arc(t, [0.32, 0.94, 2.82, 3.8])
  const explains = arc(t, [3.87, 5.46, 7.37, 8.2])
  const resolve = ease(12.5, 15.46, t)
  const breath = arc(t, [12.1, 12.49, 12.64, 12.91])
  who.update(t + 1.62)
  who.root.rotation.y = towardSeiko + 0.07 * explains - 0.026 * resolve
  who.rig.figure.rotation.z += 0.022 * explains - 0.013 * resolve
  who.rig.figure.rotation.x += 0.046 * request + 0.026 * explains - 0.075 * resolve
  who.rig.torso.position.y += 0.01 * breath
  who.head.rotation.x += -0.097 - 0.044 * request + 0.066 * explains - 0.027 * resolve
  who.head.rotation.y += 0.043 * breath - 0.063 * explains
  face(who, {
    t: t + 0.42,
    smile: 0.1 * request + 0.115 * explains,
    look: 0.12 * explains,
    mouth: mouthAt('kacho'),
    details: {
      brow: 0.12 + 0.064 * request + 0.18 * resolve,
      gazeY: 0.009 + 0.005 * resolve,
      mouthPress: 0.075 + 0.12 * ease(16.28, 16.9, t),
    },
  })
  kachoHands(t, who)
}

function holdTears(who: Performer) {
  for (const side of [-1, 1]) {
    const drop = who.head.getObjectByName(`expression-tear-${side}`)
    if (!drop) continue
    drop.userData.anchorDepth ??= drop.position.z
    drop.position.z = drop.userData.anchorDepth - 0.006
    drop.position.y = drop.userData.restY + 0.003
    drop.scale.set(0.93, 0.78, 0.40)
  }
}

export function seikoActs(t: number, who: Performer, mouthAt: MouthAt) {
  const warms = arc(t, [7.72, 9.48, 11.26, 12.78])
  const turn = ease(11.16, 13.27, t)
  const stops = ease(12.57, 14.12, t)
  const holds = ease(15.38, 18.86, t)
  const breath = arc(t, [17.08, 17.66, 18.02, 18.72])
  who.update(t + 3.0)
  who.root.position.set(seikoMark[0] + 0.09 * turn, 0, seikoMark[2] - 0.19 * turn)
  who.root.rotation.y = towardKacho + 0.72 * turn - 0.12 * stops
  walk(who, 0.19 * turn, arc(t, [11.53, 12.06, 12.75, 13.41]) * 0.45)
  who.rig.torso.rotation.y -= 0.12 * stops
  who.rig.torso.position.y += 0.015 * breath
  who.head.rotation.y -= 0.29 * turn + 0.19 * stops
  who.head.rotation.x += 0.105 + 0.115 * warms - 0.09 * holds
  who.head.rotation.z -= 0.04 * warms + 0.066 * holds
  face(who, {
    t: t + 1.76,
    mouth: mouthAt('seiko'),
    smile: 0.24 * warms + 0.095 * holds,
    look: -0.14 * stops - 0.17 * holds,
    details: {
      brow: -0.055 + 0.12 * holds,
      lift: 0.012 * holds,
      gazeY: -0.009 + 0.009 * holds,
      mouthPress: 0.05 + 0.19 * holds,
      tears: 0.85 * holds,
      eyeAsymmetry: 0.06 * breath,
    },
  })
  holdTears(who)
}

export function proposalFrame(t: number, camera: THREE.PerspectiveCamera, { kacho, seiko }: Cast) {
  const girl = kacho.head.getWorldPosition(v())
  const mother = seiko.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 4) {
    camera.position.set(-1.65, 1.4, 2.1)
    camera.lookAt(v(-1.18, 1.28, -0.31))
    camera.fov = 44
  } else if (t < 8.75) {
    const drift = ease(4, 8.75, t)
    camera.position.set(-1.91 + 0.14 * drift, 1.53, -1.28 + 0.09 * drift)
    camera.lookAt(girl.add(v(-0.036, -0.34, 0.002)))
    camera.fov = 47
  } else if (t < 12.5) {
    camera.position.set(-0.7, 1.56, 0.43)
    camera.lookAt(mother.add(v(-0.026, -0.13, 0.012)))
    camera.fov = 39
  } else if (t < 17.25) {
    const creep = ease(12.5, 17.25, t)
    camera.position.set(-2.04 + 0.16 * creep, 1.65, -1.23 + 0.015 * creep)
    camera.lookAt(girl.add(v(0, -0.092, 0.027)))
    camera.fov = 31
  } else {
    const creep = ease(17.25, 20, t)
    camera.position.set(-0.74 - 0.14 * creep, 1.58, -0.1 - 0.03 * creep)
    camera.lookAt(mother.add(v(-0.003, -0.047 - 0.016 * creep, 0.009)))
    camera.fov = 29
  }
  camera.updateProjectionMatrix()
}

export function proposalStage() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x211c20)
  const kacho = performer({ id: 'prince-kacho', position: kachoMark, heading: towardSeiko })
  const seiko = performer({ id: 'seiko-hui-guo-rou', position: seikoMark, heading: towardKacho })
  const fill = new THREE.HemisphereLight(0xefdfd2, 0x615c79, 1.29)
  const warmth = new THREE.PointLight(0xffdfb7, 12.8, 9, 1.7)
  warmth.position.set(-1.76, 2.45, 1.35)
  const doorLight = new THREE.PointLight(0xc2d6f5, 8.5, 8, 1.85)
  doorLight.position.set(0.45, 2.37, -1.93)
  const room = livingRoom(true)
  scene.add(room, kacho.root, seiko.root, fill, warmth, doorLight)
  return { room, scene, kacho, seiko }
}

export function proposal(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const cast = proposalStage()
  const { scene, kacho, seiko } = cast
  return (t: number, mouthAt: MouthAt) => {
    kachoActs(t, kacho, mouthAt)
    seikoActs(t, seiko, mouthAt)
    proposalFrame(t, camera, cast)
    renderer.render(scene, camera)
  }
}
