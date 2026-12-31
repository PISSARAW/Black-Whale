import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { buildConcertLandscape } from '../../src/lib/tour/concertLandscape'
import { ease, face, performer, type Performer } from './cast'
import { frame, v, type Coverage } from './escapeCamera'
import { royalRoom } from './escapeListenerCoverage'
import { arc, walk } from './passage'
import { touch } from './wormMotion'

const room = 'tier-1-royal-residential-sector-room-1004-living'
const original = { princeX: 1.02, thetaX: 2.45, line: 3.75 }

function stage() {
  const salon = royalRoom(room)
  const vision = new THREE.Scene()
  vision.background = new THREE.Color(0xe5eadb)
  vision.fog = new THREE.FogExp2(0xdde6d9, 0.004)
  const landscape = buildConcertLandscape(THREE, { origin: [1.75, 11.8], floor: 0, stageRise: 1.1 })
  const key = new THREE.PointLight(0xffe5c5, 22, 9, 1.65)
  key.position.set(2.13, 3.2, 1.43)
  salon.add(key)
  vision.add(landscape, new THREE.HemisphereLight(0xfff8df, 0x819281, 1.24))
  return { salon, vision }
}

function sidearm() {
  const model = new THREE.Group()
  const ink = new THREE.MeshStandardMaterial({ color: 0x292a32, roughness: 0.66 })
  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.156, 0.04, 0.046), ink)
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.039, 0.087, 0.037), ink)
  upper.position.set(-0.047, 0.025, 0)
  grip.position.set(0.003, -0.017, 0)
  grip.rotation.z = -0.28
  model.add(upper, grip)
  return model
}

function thetaAction(theta: Performer, prop: THREE.Group, t: number) {
  theta.update(7.2 + 0.41 * t)
  const aim = ease(0.0, 0.3, t)
  const recoil = arc(t, [0.53, 0.62, 0.66, 0.85])
  const drops = ease(1.13, 2.68, t)
  const shrinks = ease(0.72, 1.55, t)
  const hand = v(
    2.19 - 0.43 * aim + 0.33 * drops + 0.06 * recoil,
    1.06 + 0.35 * aim - 0.34 * drops + 0.09 * recoil,
    3.77,
  )
  prop.rotation.z = -0.23 * recoil + 0.76 * drops
  prop.visible = true
  touch(theta, 0, {
    point: hand,
    amount: 0.99,
    fingers: v(-0.45, 0.81, -0.15),
    palm: v(0.29, 0.03, 0.94),
    pole: v(2.52, 1.08, 4.07),
    pose: 'pistol',
  })
  theta.rig.figure.rotation.x -= 0.06 * recoil
  const palm = humanJointSlots(theta.rig).hands[0]!
  prop.position.copy(palm.getWorldPosition(v())).add(v(-0.043, 0.028, -0.008))
  touch(theta, 1, {
    point: prop.position.clone().add(v(0.061, -0.047, -0.025)),
    amount: 0.98,
    fingers: v(-0.58, 0.78, 0.06),
    palm: v(0.17, 0.23, -0.95),
    pole: v(2.31, 1.04, 3.46),
    pose: 'book',
  })
  theta.head.rotation.x += 0.23 * shrinks
  face(theta, {
    t,
    details: {
      eye: 0.89 + 0.17 * shrinks,
      brow: 0.53 + 0.19 * shrinks,
      mouthPress: 0.27 - 0.22 * shrinks,
    },
  })
}

function apparent(prince: Performer, t: number) {
  prince.update(8.1)
  const falls = ease(0.58, 1.28, t)
  prince.root.position.set(
    original.princeX - 0.23 * falls,
    0.13 * falls,
    original.line - 0.48 * falls,
  )
  prince.root.rotation.set(0, Math.PI / 2, (Math.PI / 2) * falls, 'ZYX')
  const release = arc(t, [0.56, 0.68, 1.08, 1.58])
  prince.rig.arms[0]!.rotation.x -= 0.62 * release
  prince.rig.arms[1]!.rotation.x -= 0.51 * release
  prince.rig.arms[0]!.rotation.z -= 0.97 * falls
  prince.rig.arms[1]!.rotation.z += 1.06 * falls
  prince.rig.knees[0]!.rotation.x += 0.37 * falls
  prince.rig.knees[1]!.rotation.x += 0.13 * falls
  face(prince, { t, details: { eye: 0.06, brow: 0.14 } })
}

function actual(prince: Performer, t: number) {
  prince.update(8.1 + 0.55 * t)
  const aside = ease(0.21, 0.65, t)
  const returns = ease(1.58, 2.92, t)
  prince.root.position.set(
    original.princeX + 1.94 * returns,
    0,
    original.line + 0.99 * aside - 0.27 * returns,
  )
  prince.root.rotation.set(0, Math.PI / 2 - 0.36 * aside + 2.64 * returns, 0)
  const weight = arc(t, [0.21, 0.28, 0.61, 0.73]) + arc(t, [1.58, 1.72, 2.83, 2.95])
  walk(prince, 0.99 * aside + 1.94 * returns, weight)
  prince.rig.figure.rotation.z -= 0.16 * arc(t, [0.21, 0.36, 0.57, 0.77])
  face(prince, {
    t,
    details: { eye: 0.07 + 0.69 * ease(0.15, 0.36, t), brow: 0.2, mouthPress: 0.17 },
  })
}

function trainingPrince() {
  const prince = performer({
    id: 'prince-tserriednich',
    position: [original.princeX, 0, original.line],
    heading: Math.PI / 2,
    outfit: 'training',
  })
  const skin = new THREE.MeshStandardMaterial({ color: 0xdcc1a8, roughness: 0.94 })
  prince.rig.arms.forEach((arm) => {
    arm.traverse((node) => {
      if (node instanceof THREE.Mesh && node.material.side === THREE.FrontSide) node.material = skin
    })
  })
  const leather = new THREE.MeshStandardMaterial({ color: 0xe1dac6, roughness: 0.86 })
  humanJointSlots(prince.rig).feet.forEach((foot) => {
    foot.traverse((node) => {
      if (node instanceof THREE.Mesh && node.material.side === THREE.FrontSide)
        node.material = leather
    })
  })
  return prince
}

function cheekDressing(theta: Performer) {
  const name = 'theta-left-cheek-dressing'
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(0.071, 0.043),
    new THREE.MeshStandardMaterial({ color: 0xe2cda8, roughness: 0.96, side: THREE.DoubleSide }),
  )
  pad.name = name
  pad.position.set(0.127, -0.067, 0.176)
  pad.rotation.set(0.15, 0.54, -0.2)
  theta.head.add(pad)
}

function hairForTheta(theta: Performer) {
  const hair = theta.head.getObjectByName('manga-layered-hair')
  if (hair) hair.visible = false
  const amber = new THREE.MeshStandardMaterial({ color: 0xa88a55, roughness: 0.87 })
  const ink = new THREE.MeshStandardMaterial({ color: 0x25202a, roughness: 0.9 })
  const roll = new THREE.SphereGeometry(1, 28, 20)
  const cap = new THREE.Mesh(roll, amber)
  cap.scale.set(0.176, 0.188, 0.167)
  cap.position.set(0, 0.035, -0.075)
  const quiff = new THREE.Mesh(roll, amber)
  quiff.scale.set(0.157, 0.074, 0.148)
  quiff.position.set(-0.018, 0.165, 0.061)
  quiff.rotation.z = -0.12
  const band = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        v(-0.165, 0.049, 0.058),
        v(-0.153, 0.133, 0.02),
        v(-0.09, 0.197, -0.006),
        v(0, 0.216, -0.021),
        v(0.087, 0.202, -0.008),
        v(0.15, 0.127, 0.018),
        v(0.172, 0.044, 0.054),
      ]),
      22,
      0.008,
      8,
    ),
    ink,
  )
  const ends = [-1, 1].map((side) => {
    const fall = new THREE.Mesh(roll, amber)
    fall.position.set(side * 0.139, -0.052, -0.023)
    fall.scale.set(0.041, 0.156, 0.103)
    fall.rotation.z = side * 0.16
    return fall
  })
  theta.head.add(cap, quiff, band, ...ends)
}

function thetaPerformer() {
  const theta = performer({
    id: 'theta',
    position: [original.thetaX, 0, original.line],
    heading: -Math.PI / 2,
  })
  cheekDressing(theta)
  hairForTheta(theta)
  return theta
}

export function thetaPortrait(): Coverage {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x00ff00)
  const theta = thetaPerformer()
  const side = new THREE.DirectionalLight(0xffe6ce, 1.35)
  side.position.set(-2.3, 2.35, 1.85)
  scene.add(theta.root, new THREE.HemisphereLight(0xe0e7ec, 0x8c7d82, 1.35), side)
  return (time, camera) => {
    const t = time - 36.5
    const shock = ease(0.02, 0.22, t)
    theta.update(7.9 + 0.31 * t)
    theta.head.rotation.x -= 0.07
    theta.head.rotation.z += 0.022 * shock
    const from = theta.head.getWorldPosition(v())
    theta.head.rotation.y += 0.046 * Math.sin(t * 1.23)
    face(theta, {
      t,
      mouth: [0.49 + 0.17 * shock, 1.16],
      details: {
        eye: 1.17 + 0.12 * shock,
        jaw: 0.55 + 0.17 * shock,
        brow: 0.65 + 0.23 * shock,
        frown: 0.35,
      },
    })
    frame(camera, {
      at: from.clone().add(v(-0.85, 0.039, 0.005)),
      look: from.clone().add(v(0, -0.04, 0)),
      fov: 40,
    })
    return scene
  }
}

export function thetaConcert(perspective: 'theta' | 'laplace' | 'tableau'): Coverage {
  const { salon, vision } = stage()
  const theta = thetaPerformer()
  const prince = trainingPrince()
  const prop = sidearm()
  const motion = perspective === 'laplace' ? actual : apparent
  return (time, camera) => {
    const t = time - (time > 50 ? 71.5 : 35.25)
    const scene = t < 0.55 ? salon : vision
    if (theta.root.parent !== scene) scene.add(theta.root, prince.root, prop)
    thetaAction(theta, prop, t)
    motion(prince, t)
    const drift = 0.19 * ease(0.61, 3.2, t)
    if (perspective === 'tableau') {
      frame(camera, { at: [3.41 - drift, 1.79, 1.5], look: [1.19 + drift, 0.7, 3.82], fov: 56 })
    } else {
      frame(camera, { at: [3.46 - drift, 2.39, 0.56], look: [1.44 + drift, 0.91, 3.86], fov: 53 })
    }
    return scene
  }
}
