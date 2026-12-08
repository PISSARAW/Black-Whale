import * as THREE from 'three'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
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
  vision.fog = new THREE.FogExp2(0xdde6d9, .004)
  const landscape = buildConcertLandscape(THREE, { origin: [1.75, 11.8], floor: 0, stageRise: 1.1 })
  const key = new THREE.PointLight(0xffe5c5, 22, 9, 1.65)
  key.position.set(2.13, 3.2, 1.43)
  salon.add(key)
  vision.add(landscape, new THREE.HemisphereLight(0xfff8df, 0x819281, 1.24))
  return { salon, vision }
}

function sidearm() {
  const model = new THREE.Group()
  const ink = new THREE.MeshStandardMaterial({ color: 0x292a32, roughness: .66 })
  const upper = new THREE.Mesh(new THREE.BoxGeometry(.156, .04, .046), ink)
  const grip = new THREE.Mesh(new THREE.BoxGeometry(.039, .087, .037), ink)
  upper.position.set(-.047, .025, 0)
  grip.position.set(.003, -.017, 0)
  grip.rotation.z = -.28
  model.add(upper, grip)
  return model
}

function thetaAction(theta: Performer, prop: THREE.Group, t: number) {
  theta.update(7.2 + .41 * t)
  const aim = ease(.00, .30, t)
  const recoil = arc(t, [.53, .62, .66, .85])
  const drops = ease(1.13, 2.68, t)
  const shrinks = ease(.72, 1.55, t)
  const hand = v(2.19 - .43 * aim + .33 * drops + .06 * recoil, 1.06 + .35 * aim - .34 * drops + .09 * recoil, 3.77)
  prop.rotation.z = -.23 * recoil + .76 * drops
  prop.visible = true
  touch(theta, 0, {
    point: hand,
    amount: .99,
    fingers: v(-.45, .81, -.15),
    palm: v(.29, .03, .94),
    pole: v(2.52, 1.08, 4.07),
    pose: 'pistol',
  })
  theta.rig.figure.rotation.x -= .06 * recoil
  const palm = humanJointSlots(theta.rig).hands[0]!
  prop.position.copy(palm.getWorldPosition(v())).add(v(-.043, .028, -.008))
  touch(theta, 1, {
    point: prop.position.clone().add(v(.061,-.047,-.025)),
    amount: .98,
    fingers: v(-.58,.78,.06),
    palm: v(.17,.23,-.95),
    pole: v(2.31,1.04,3.46),
    pose: 'book',
  })
  theta.head.rotation.x += .23 * shrinks
  face(theta, { t, details: { eye: .89 + .17 * shrinks, brow: .53 + .19 * shrinks, mouthPress: .27 - .22 * shrinks } })
}

function apparent(prince: Performer, t: number) {
  prince.update(8.1)
  const falls = ease(.58, 1.28, t)
  prince.root.position.set(original.princeX - .23 * falls, .13 * falls, original.line - .48 * falls)
  prince.root.rotation.set(0, Math.PI / 2, Math.PI / 2 * falls, 'ZYX')
  const release = arc(t,[.56,.68,1.08,1.58])
  prince.rig.arms[0]!.rotation.x -= 0.62 * release
  prince.rig.arms[1]!.rotation.x -= 0.51 * release
  prince.rig.arms[0]!.rotation.z -= .97 * falls
  prince.rig.arms[1]!.rotation.z += 1.06 * falls
  prince.rig.knees[0]!.rotation.x += .37 * falls
  prince.rig.knees[1]!.rotation.x += .13 * falls
  face(prince, { t, details: { eye: .06, brow: .14 } })
}

function actual(prince: Performer, t: number) {
  prince.update(8.1 + .55 * t)
  const aside = ease(.21, .65, t)
  const returns = ease(1.58, 2.92, t)
  prince.root.position.set(original.princeX + 1.94 * returns, 0, original.line + .99 * aside - .27 * returns)
  prince.root.rotation.set(0, Math.PI / 2 - .36 * aside + 2.64 * returns, 0)
  const weight = arc(t, [.21, .28, .61, .73]) + arc(t, [1.58, 1.72, 2.83, 2.95])
  walk(prince, .99 * aside + 1.94 * returns, weight)
  prince.rig.figure.rotation.z -= .16 * arc(t, [.21, .36, .57, .77])
  face(prince, { t, details: { eye: .07 + .69 * ease(.15, .36, t), brow: .20, mouthPress: .17 } })
}

function trainingPrince() {
  const prince = performer({
    id: 'prince-tserriednich', position: [original.princeX, 0, original.line],
    heading: Math.PI / 2, outfit: 'training',
  })
  const skin = new THREE.MeshStandardMaterial({ color: 0xdcc1a8, roughness: .94 })
  prince.rig.arms.forEach(arm => {
    arm.traverse(node => {
      if (node instanceof THREE.Mesh && node.material.side === THREE.FrontSide) node.material = skin
    })
  })
  const leather = new THREE.MeshStandardMaterial({ color: 0xe1dac6, roughness: .86 })
  humanJointSlots(prince.rig).feet.forEach(foot => {
    foot.traverse(node => {
      if (node instanceof THREE.Mesh && node.material.side === THREE.FrontSide) node.material = leather
    })
  })
  return prince
}

function cheekDressing(theta: Performer) {
  const name = 'theta-left-cheek-dressing'
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(.071,.043),
    new THREE.MeshStandardMaterial({ color: 0xe2cda8, roughness: .96, side: THREE.DoubleSide }),
  )
  pad.name = name
  pad.position.set(.127,-.067,.176)
  pad.rotation.set(.15,.54,-.20)
  theta.head.add(pad)
}

function hairForTheta(theta: Performer) {
  const hair = theta.head.getObjectByName('manga-layered-hair')
  if (hair) hair.visible = false
  const amber = new THREE.MeshStandardMaterial({ color: 0xa88a55, roughness: .87 })
  const ink = new THREE.MeshStandardMaterial({ color: 0x25202a, roughness: .9 })
  const roll = new THREE.SphereGeometry(1,28,20)
  const cap = new THREE.Mesh(roll,amber)
  cap.scale.set(.176,.188,.167)
  cap.position.set(0,.035,-.075)
  const quiff = new THREE.Mesh(roll,amber)
  quiff.scale.set(.157,.074,.148)
  quiff.position.set(-.018,.165,.061)
  quiff.rotation.z = -.12
  const band = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    v(-.165,.049,.058),v(-.153,.133,.02),v(-.09,.197,-.006),v(0,.216,-.021),
    v(.087,.202,-.008),v(.150,.127,.018),v(.172,.044,.054),
  ]),22,.008,8),ink)
  const ends = [-1,1].map(side => {
    const fall = new THREE.Mesh(roll,amber)
    fall.position.set(side*.139,-.052,-.023)
    fall.scale.set(.041,.156,.103)
    fall.rotation.z = side*.16
    return fall
  })
  theta.head.add(cap,quiff,band,...ends)
}

function thetaPerformer() {
  const theta = performer({ id: 'theta', position: [original.thetaX, 0, original.line], heading: -Math.PI / 2 })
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
  scene.add(theta.root, new THREE.HemisphereLight(0xe0e7ec,0x8c7d82,1.35), side)
  return (time,camera) => {
    const t = time - 36.5
    const shock = ease(.02,.22,t)
    theta.update(7.9 + .31*t)
    theta.head.rotation.x -= .07
    theta.head.rotation.z += .022 * shock
    const from = theta.head.getWorldPosition(v())
    theta.head.rotation.y += .046 * Math.sin(t * 1.23)
    face(theta, {
      t, mouth: [.49 + .17 * shock,1.16],
      details: { eye: 1.17 + .12 * shock, jaw: .55 + .17 * shock, brow: .65 + .23 * shock, frown: .35 },
    })
    frame(camera, {
      at: from.clone().add(v(-.85,.039,.005)),
      look: from.clone().add(v(0,-.04,0)),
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
    const scene = t < .55 ? salon : vision
    if (theta.root.parent !== scene) scene.add(theta.root, prince.root, prop)
    thetaAction(theta, prop, t)
    motion(prince, t)
    const drift = .19 * ease(.61, 3.20, t)
    if (perspective === 'tableau') {
      frame(camera, { at: [3.41 - drift, 1.79, 1.50], look: [1.19 + drift, .70, 3.82], fov: 56 })
    } else {
      frame(camera, { at: [3.46 - drift, 2.39, .56], look: [1.44 + drift, .91, 3.86], fov: 53 })
    }
    return scene
  }
}
