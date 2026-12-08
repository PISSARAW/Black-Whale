import * as THREE from 'three'
import { ease, face } from '../cast'
import { wingStage } from '../justiceEnding'
import { strategy } from '../justiceFinaleSets'
import { arc } from '../passage'
import { reset } from '../reunionActing'
import { wormEntrance } from '../wormSet'
import { touch } from '../wormMotion'
import { frame, head, v } from './secondWaveFinaleShared'

export const duration = 12
const changes = 5.26
const nearClick = 7.15
const distantClick = 8.84

function shade(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  const camera = new THREE.Camera()
  const black = new THREE.MeshBasicMaterial({ color: 0x1a1417, transparent: true, depthWrite: false, depthTest: false })
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), black)
  plane.position.z = -.45
  scene.add(plane)
  return (gain: number) => {
    if (gain <= .001) return
    black.opacity = gain
    const previous = renderer.autoClear
    renderer.autoClear = false
    renderer.render(scene, camera)
    renderer.autoClear = previous
  }
}

function phoneShot(t: number, camera: THREE.PerspectiveCamera, room: ReturnType<typeof strategy>) {
  const { kacho, kaiser, melody, phone } = room
  kaiser.root.visible = false
  reset(melody, t + 17.58)
  reset(kacho, t + 29.52)
  const bends = ease(.49, 4.70, t)
  const hovering = arc(t, [1.29, 2.73, 4.52, 5.46])
  phone.position.copy(kacho.root.localToWorld(v(-.04, 1.04 + .057 * bends, .34)))
  phone.rotation.set(-.47 + .14 * bends, -1.73 + .23 * bends, .14, 'YXZ')
  face(kacho, { t: t + 12.24, look: -.27 - .18 * hovering,
    details: { brow: .28 + .22 * hovering, gazeY: -.008, mouthPress: .145 } })
  kacho.head.rotation.x += .20 + .13 * hovering
  touch(kacho, 0, { point: phone.localToWorld(v(-.045, -.073, .008)), amount: .97,
    fingers: v(-.28, .78, -.46), palm: v(.69, .0, -.72),
    pole: kacho.root.localToWorld(v(-.42, .79, -.06)), pose: 'book' })
  touch(kacho, 1, { point: phone.localToWorld(v(.045 - .020 * hovering, -.007, .038 + .025 * (1 - hovering))),
    amount: hovering * .97, fingers: v(.26, .29, -.91), palm: v(-.12, -.94, -.30),
    pole: kacho.root.localToWorld(v(.45, .84, -.04)), pose: 'point' })
  const close = ease(3.14, changes, t)
  const at = v(.76, 1.32, .67).lerp(phone.localToWorld(v(.035, .15, .38)), close)
  frame(camera, { at, aim: head(kacho).lerp(phone.position, .25 + .75 * close), fov: 38 - 6 * close })
}

function door(at: THREE.Vector3, colour: number) {
  const root = wormEntrance(0)
  root.position.copy(at)
  const panel = root.getObjectByName('magical-worm-door-leaf')!
  const frame = root.getObjectByName('magical-worm-doorframe') as THREE.Mesh
  frame.material = new THREE.MeshBasicMaterial({ color: colour })
  const destination = root.getObjectByName('magical-worm-destination')!
  destination.visible = false
  const lever = root.getObjectByName('magical-worm-handle')!
  root.children.forEach((part) => {
    if (part !== panel && part !== frame && part !== destination) part.visible = false
  })
  return { root, panel, lever, handleDepth: lever.position.z }
}

function doorsStage() {
  const room = wingStage()
  for (const actor of [room.kacho, room.fugetsu, room.kaiser, room.steiner]) actor.root.visible = false
  room.portal.door.visible = false
  room.remote.visible = false
  const front = door(v(.34, .565, -2.45), 0xb6a18a)
  const back = door(v(.34, .561, -3.57), 0x948d99)
  const pool = new THREE.PointLight(0x7ba6ef, 5.8, 4, 1.49)
  pool.position.set(.28, 1.01, -3.96)
  const lamp = new THREE.PointLight(0xffe1b7, 5.3, 4, 1.49)
  lamp.position.set(.26, 1.52, -2.11)
  room.scene.add(front.root, back.root, pool, lamp)
  return { ...room, front, back }
}

function vision(t: number, camera: THREE.PerspectiveCamera, stage: ReturnType<typeof doorsStage>) {
  const slide = ease(6.26, 10.81, t)
  const lean = ease(9.18, 11.94, t)
  // Both frames start centred on the same lens axis. The second becomes spatial on the slide.
  const opens = ease(nearClick + .015, nearClick + .85, t)
  const goes = ease(distantClick + .015, distantClick + .88, t)
  stage.front.panel.rotation.y = .75 + .96 * opens
  stage.back.panel.rotation.y = .08 + 1.34 * goes
  const nearTurns = arc(t, [nearClick - .12, nearClick, nearClick + .13, nearClick + .34])
  const farTurns = arc(t, [distantClick - .12, distantClick, distantClick + .13, distantClick + .34])
  stage.front.lever.position.z = stage.front.handleDepth - .014 * nearTurns
  stage.back.lever.position.z = stage.back.handleDepth - .014 * farTurns
  const latch = t >= 6.64 && t < 7.60 ? stage.front.lever : t >= 8.52 && t < 9.31 ? stage.back.lever : null
  if (latch) {
    const mount = latch.getWorldPosition(v())
    const angle = t < 8 ? v(.24, .09, .33) : v(-.19, .074, .36)
    frame(camera, { at: mount.clone().add(angle), aim: mount.add(v(.025, .047, 0)), fov: 39 })
  } else {
    frame(camera, { at: v(.34 - .51 * slide, .61 + .063 * lean, -1.51 - .182 * lean),
      aim: v(.34 + .08 * slide, .57 + .008 * lean, -2.34 - .27 * slide), fov: 50 - 4 * lean })
  }
}

export function build(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const office = strategy()
  const stage = doorsStage()
  const camera = source.clone()
  const seam = shade(renderer)
  return (t: number) => {
    if (t < changes) {
      phoneShot(t, camera, office)
      renderer.render(office.scene, camera)
    } else {
      vision(t, camera, stage)
      renderer.render(stage.scene, camera)
    }
    seam(arc(t, [changes - .22, changes - .029, changes + .031, changes + .39]))
  }
}
