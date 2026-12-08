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
  const black = new THREE.MeshBasicMaterial({
    color: 0x1a1417,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  })
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), black)
  plane.position.z = -0.45
  scene.add(plane)
  return (gain: number) => {
    if (gain <= 0.001) return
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
  const bends = ease(0.49, 4.7, t)
  const hovering = arc(t, [1.29, 2.73, 4.52, 5.46])
  phone.position.copy(kacho.root.localToWorld(v(-0.04, 1.04 + 0.057 * bends, 0.34)))
  phone.rotation.set(-0.47 + 0.14 * bends, -1.73 + 0.23 * bends, 0.14, 'YXZ')
  face(kacho, {
    t: t + 12.24,
    look: -0.27 - 0.18 * hovering,
    details: { brow: 0.28 + 0.22 * hovering, gazeY: -0.008, mouthPress: 0.145 },
  })
  kacho.head.rotation.x += 0.2 + 0.13 * hovering
  touch(kacho, 0, {
    point: phone.localToWorld(v(-0.045, -0.073, 0.008)),
    amount: 0.97,
    fingers: v(-0.28, 0.78, -0.46),
    palm: v(0.69, 0.0, -0.72),
    pole: kacho.root.localToWorld(v(-0.42, 0.79, -0.06)),
    pose: 'book',
  })
  touch(kacho, 1, {
    point: phone.localToWorld(v(0.045 - 0.02 * hovering, -0.007, 0.038 + 0.025 * (1 - hovering))),
    amount: hovering * 0.97,
    fingers: v(0.26, 0.29, -0.91),
    palm: v(-0.12, -0.94, -0.3),
    pole: kacho.root.localToWorld(v(0.45, 0.84, -0.04)),
    pose: 'point',
  })
  const close = ease(3.14, changes, t)
  const at = v(0.76, 1.32, 0.67).lerp(phone.localToWorld(v(0.035, 0.15, 0.38)), close)
  frame(camera, {
    at,
    aim: head(kacho).lerp(phone.position, 0.25 + 0.75 * close),
    fov: 38 - 6 * close,
  })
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
  for (const actor of [room.kacho, room.fugetsu, room.kaiser, room.steiner])
    actor.root.visible = false
  room.portal.door.visible = false
  room.remote.visible = false
  const front = door(v(0.34, 0.565, -2.45), 0xb6a18a)
  const back = door(v(0.34, 0.561, -3.57), 0x948d99)
  const pool = new THREE.PointLight(0x7ba6ef, 5.8, 4, 1.49)
  pool.position.set(0.28, 1.01, -3.96)
  const lamp = new THREE.PointLight(0xffe1b7, 5.3, 4, 1.49)
  lamp.position.set(0.26, 1.52, -2.11)
  room.scene.add(front.root, back.root, pool, lamp)
  return { ...room, front, back }
}

function vision(t: number, camera: THREE.PerspectiveCamera, stage: ReturnType<typeof doorsStage>) {
  const slide = ease(6.26, 10.81, t)
  const lean = ease(9.18, 11.94, t)
  // Both frames start centred on the same lens axis. The second becomes spatial on the slide.
  const opens = ease(nearClick + 0.015, nearClick + 0.85, t)
  const goes = ease(distantClick + 0.015, distantClick + 0.88, t)
  stage.front.panel.rotation.y = 0.75 + 0.96 * opens
  stage.back.panel.rotation.y = 0.08 + 1.34 * goes
  const nearTurns = arc(t, [nearClick - 0.12, nearClick, nearClick + 0.13, nearClick + 0.34])
  const farTurns = arc(t, [
    distantClick - 0.12,
    distantClick,
    distantClick + 0.13,
    distantClick + 0.34,
  ])
  stage.front.lever.position.z = stage.front.handleDepth - 0.014 * nearTurns
  stage.back.lever.position.z = stage.back.handleDepth - 0.014 * farTurns
  const latch =
    t >= 6.64 && t < 7.6 ? stage.front.lever : t >= 8.52 && t < 9.31 ? stage.back.lever : null
  if (latch) {
    const mount = latch.getWorldPosition(v())
    const angle = t < 8 ? v(0.24, 0.09, 0.33) : v(-0.19, 0.074, 0.36)
    frame(camera, { at: mount.clone().add(angle), aim: mount.add(v(0.025, 0.047, 0)), fov: 39 })
  } else {
    frame(camera, {
      at: v(0.34 - 0.51 * slide, 0.61 + 0.063 * lean, -1.51 - 0.182 * lean),
      aim: v(0.34 + 0.08 * slide, 0.57 + 0.008 * lean, -2.34 - 0.27 * slide),
      fov: 50 - 4 * lean,
    })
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
    seam(arc(t, [changes - 0.22, changes - 0.029, changes + 0.031, changes + 0.39]))
  }
}
