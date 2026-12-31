import * as T from 'three'
import { filmActor } from '../fighting-tserriednich-hisoka/actors'
import {
  actor,
  box,
  cameraTrack,
  interior,
  pointLight,
  receiveLight,
  stage,
  emperorEyes,
} from './stage'
import type { Point } from '../../src/lib/scenery/princes/shots'
export const suiteId = 'tier-1-royal-residential-sector-room-1014-living'

const ease = T.MathUtils.smoothstep

export function reachingHand() {
  const root = new T.Group()
  const skin = new T.MeshStandardMaterial({ color: 0x07080d, roughness: 0.78 })
  const cuff = new T.MeshStandardMaterial({ color: 0x080a10, roughness: 0.86 })
  const oval = (radii: Point, at: Point) => {
    const mesh = new T.Mesh(new T.SphereGeometry(1, 15, 11), skin)
    mesh.scale.set(...radii)
    mesh.position.set(...at)
    return mesh
  }
  root.add(oval([0.064, 0.083, 0.035], [0, 0.07, 0]))
  const sleeve = new T.Mesh(new T.CylinderGeometry(0.053, 0.083, 0.64, 15), cuff)
  sleeve.position.y = -0.31
  root.add(sleeve)
  const fingers = [-0.047, -0.014, 0.019, 0.046, -0.06].map((x, i) => {
    const digit = new T.Group()
    digit.position.set(x, i === 4 ? 0.056 : 0.125, 0)
    const length = [0.105, 0.12, 0.106, 0.082, 0.073][i]
    digit.add(oval([0.014, length * 0.36, 0.014], [0, length * 0.32, 0]))
    const tip = new T.Group()
    tip.position.y = length * 0.59
    tip.add(oval([0.012, length * 0.29, 0.012], [0, length * 0.22, 0]))
    digit.add(tip)
    root.add(digit)
    return { digit, tip }
  })
  return {
    root,
    curl(amount: number) {
      fingers.forEach(({ digit, tip }, i) => {
        digit.rotation.z = i === 4 ? 0.92 - 0.28 * amount : (1.45 - i) * 0.14
        digit.rotation.x = -0.15 - amount * 0.95
        tip.rotation.x = -amount * 1.12
      })
    },
    reveal(amount: number) {
      skin.color.setHex(0x07080d).lerp(new T.Color(0xc69b81), amount)
      cuff.color.setHex(0x080a10).lerp(new T.Color(0x394252), amount)
    },
  }
}

export const handView = {
  camera: [0, 1.13, 1.46] as Point,
  target: [0, 1.13, 0] as Point,
  lens: 33,
}

export const handMatch = { at: [0.03, 1.06, 0.71] as Point, angle: -0.83, curl: 0.22 }

function teamRoom() {
  const scene = interior({ space: suiteId, origin: [0, 0, 3.9], color: 0xe7a673, darkness: 0.39 })
  const light = scene.children.find((part) => part instanceof T.DirectionalLight)!
  light.intensity = 0.64
  scene.add(
    box([5.9, 0.1, 5.2], [0, -0.053, -2.54], 0x453123),
    box([5.9, 2.71, 0.12], [0, 1.35, -4.26], 0x593b2b),
    box([5.8, 0.11, 0.074], [0, 0.81, -4.18], 0x8c633f),
    box([1.62, 0.084, 0.62], [0.1, 0.81, -1.96], 0x49332a),
  )
  for (const x of [-2.5, -1.63, -0.76, 0.11, 0.98, 1.85, 2.72]) {
    scene.add(box([0.038, 2.45, 0.07], [x, 1.23, -4.15], 0x795335))
  }
  const lamp = new T.Mesh(
    new T.CylinderGeometry(0.11, 0.159, 0.22, 22),
    new T.MeshBasicMaterial({ color: 0xe5b286 }),
  )
  lamp.position.set(-1.65, 1.14, -2.95)
  scene.add(lamp, box([0.58, 0.88, 0.54], [-1.65, 0.44, -2.95], 0x493127))
  pointLight(scene, { color: 0xffc48d, power: 12, at: [-1.15, 1.92, -1.82] })
  pointLight(scene, { color: 0x9ca5c3, power: 2.9, at: [1.32, 2.23, -0.91] })

  const kurapika = filmActor('kurapika', scene, { room: suiteId })
  kurapika.root.position.set(-0.2, 0, -2.52)
  kurapika.root.rotation.y = 0.27
  const bill = actor(scene, { id: 'bill', position: [1.05, 0, -2.8], heading: -0.52 })
  const shimanu = actor(scene, { id: 'shimanu', position: [-1.9, 0, -3.23], heading: 0.27 })
  const oito = actor(scene, {
    id: 'queen-oito',
    position: [-0.88, 0, -2.02],
    heading: 0.24,
    gesture: 'cradle',
  })
  const woble = actor(scene, { id: 'prince-woble', position: [0, 0, 0], pose: 'held' })
  for (const model of [kurapika, bill, shimanu, oito, woble]) receiveLight(model.root)
  return {
    scene,
    kurapika,
    play(t: number) {
      const turn = ease(t, 0.21, 0.8)
      kurapika.play(t)
      kurapika.rig.head.rotation.y -= 0.24 * turn
      kurapika.face(t, { eye: 0.84, brow: 0.18 * turn, mouthPress: 0.1 })
      for (const model of [bill, shimanu, oito, woble]) model.update(t)
      bill.head.rotation.y += 0.24 * turn
      shimanu.head.rotation.y -= 0.21 * turn
      oito.head.rotation.x += 0.1 - 0.1 * turn
      woble.root.position.copy(oito.root.localToWorld(new T.Vector3(0.1, 1.23, 0.27)))
      woble.root.rotation.y = oito.root.rotation.y
    },
  }
}

export function chamberDoor() {
  const room = teamRoom()
  const { scene } = room
  const panel = new T.Group()
  panel.position.set(-0.66, 0, 0)
  panel.add(box([1.32, 2.48, 0.115], [0.66, 1.23, 0], 0x283941))
  const lever = new T.Group()
  lever.position.set(1.09, 1.06, 0.084)
  lever.add(
    box([0.075, 0.155, 0.032], [0, 0, 0.018], 0x8d734d),
    box([0.178, 0.035, 0.038], [-0.061, 0, 0.061], 0xb59360),
  )
  panel.add(lever)
  scene.add(
    panel,
    box([1.58, 2.85, 0.2], [-1.46, 1.42, 0], 0x252c31),
    box([1.58, 2.85, 0.2], [1.46, 1.42, 0], 0x252c31),
    box([1.36, 0.38, 0.22], [0, 2.65, 0], 0x202a30),
  )
  const hand = reachingHand()
  scene.add(hand.root)
  pointLight(scene, { color: 0x94a9bb, power: 3.7, at: [0.58, 1.73, 0.9] })
  return stage(
    scene,
    {
      ...handView,
      track: cameraTrack(
        [handView.camera, [0.05, 1.28, 1.53], [0.1, 1.42, 0.71]],
        [handView.target, [0.19, 1.13, 0], [-0.16, 1.27, -2.31]],
      ),
    },
    (t) => {
      room.play(t * 0.66)
      const reach = ease(t, 0.08, 0.53)
      const release = ease(t, 0.62, 0.99)
      const open = ease(t, 0.53, 1.19)
      lever.rotation.z = 0.24 * reach * (1 - release)
      panel.rotation.y = 1.56 * open
      const contact = lever.localToWorld(new T.Vector3(-0.08, -0.06, 0.1))
      hand.root.position.fromArray(handMatch.at).lerp(contact, reach)
      hand.root.position.y -= 0.79 * release
      hand.root.rotation.set(0, -0.25 * reach, handMatch.angle + 0.61 * reach)
      hand.curl(handMatch.curl + 0.65 * reach * (1 - release))
      hand.reveal(ease(t, 0.04, 0.37))
    },
  )
}

export function chamberTeam() {
  const room = teamRoom()
  return stage(
    room.scene,
    {
      camera: [0.16, 1.51, 0.17],
      target: [-0.25, 1.3, -2.43],
      lens: 32,
      track: cameraTrack(
        [
          [0.16, 1.51, 0.17],
          [-0.02, 1.53, -0.12],
          [-0.17, 1.53, -0.35],
        ],
        [
          [-0.25, 1.3, -2.43],
          [-0.31, 1.38, -2.43],
          [-0.35, 1.44, -2.4],
        ],
      ),
    },
    (t) => room.play(t + 0.62),
  )
}

export function emperorEye() {
  const scene = interior({ color: 0xdfb393, darkness: 0.32 })
  const who = filmActor('kurapika', scene, { room: 'opening-emperor-time' })
  receiveLight(who.root)
  who.play(0)
  who.rig.head.traverse((part) => {
    if (part.name === 'clash-eyelid-contours') part.position.z -= 0.006
  })
  const eye = who.rig.head.getObjectByName('face-eye-right')!
  const pupil = eye.getObjectByName('eye-pupil')!
  const focus = pupil.getWorldPosition(new T.Vector3())
  const look = focus.toArray()
  const camera = focus
    .clone()
    .add(new T.Vector3(0.01, 0.004, 0.43))
    .toArray()
  const changeEyes = emperorEyes(who.root)
  return stage(
    scene,
    {
      camera,
      target: look,
      lens: 31,
      track: cameraTrack(
        [
          camera,
          [focus.x + 0.01, focus.y + 0.005, focus.z + 0.34],
          [focus.x, focus.y, focus.z + 0.12],
        ],
        [look, [focus.x, focus.y, focus.z - 0.01], [focus.x, focus.y, focus.z - 0.026]],
      ),
    },
    (t) => {
      who.play(0)
      who.face(t, { eye: 0.71 + 0.26 * ease(t, 0.19, 0.52), brow: 0.22, mouthPress: 0.22 })
      changeEyes(t >= 0.39)
    },
  )
}
