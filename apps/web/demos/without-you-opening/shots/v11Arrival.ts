import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { ease, face, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { kachoStage, playKacho } from '../kachoArrival'
import { arc } from '../passage'
import { touch } from '../wormMotion'
import { wormEntrance, wormTunnel } from '../wormSet'
import { fugetsuNight } from './secondWaveWormSet'

export const duration = 11
const threshold = v(-7.05, 0.556, 8.62)
const turn = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), Math.PI)

function portal(scene: THREE.Scene) {
  const arch = wormEntrance(1)
  arch.rotation.y = Math.PI
  arch.position.copy(threshold)
  arch.getObjectByName('magical-worm-destination')!.visible = false
  arch.getObjectByName('magical-worm-door-leaf')!.rotation.y = 1.58
  const passage = wormTunnel(false, false)
  passage.rotation.y = Math.PI
  passage.scale.set(0.99, 0.99, 0.36)
  passage.position.copy(threshold).z += 0.018
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.042, 0.28),
    new THREE.MeshLambertMaterial({ color: 0x685437 }),
  )
  floor.position.set(threshold.x, 0.019, threshold.z)
  const violet = new THREE.PointLight(0xcbbbe7, 3.4, 4.7, 1.8)
  violet.position.copy(threshold).add(v(0.1, 0.08, 0.67))
  const landing = new THREE.PointLight(0xffd3a6, 3.8, 3.8, 1.54)
  landing.position.copy(threshold).add(v(0.16, 0.65, -0.54))
  scene.add(arch, passage, floor, violet, landing)
  return landing
}

function placeFoot(who: Performer, side: number, point: THREE.Vector3) {
  const { feet, knees } = humanJointSlots(who.rig)
  const foot = feet[side]!
  const knee = knees[side]!
  const sign = side ? -1 : 1
  reachHumanLimb({ root: who.rig.legs[side]!, hinge: knee, end: foot }, point, {
    pole: v(threshold.x + sign * 0.3, 0.38, point.z - 0.16),
  })
  foot.quaternion.copy(knee.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(turn))
}

function feetMarks(t: number) {
  const tries = ease(1.18, 3.99, t)
  const lifts = arc(t, [1.18, 2.7, 3.57, 4.1])
  const follows = ease(4.52, 7.23, t)
  const rearLift = arc(t, [4.52, 5.3, 6.1, 7.23])
  const front = v(threshold.x + 0.128, 0.043 + 0.081 * lifts, threshold.z + 0.17 - 0.49 * tries)
  const back = v(threshold.x - 0.13, 0.044 + 0.082 * rearLift, threshold.z + 0.61 - 0.78 * follows)
  return { front, back, tries, follows }
}

function steps(t: number, who: Performer) {
  const { front, back, tries, follows } = feetMarks(t)
  const up = ease(5.69, 8.36, t)
  const forward = ease(2.73, 7.22, t)
  who.update(t + 10.78)
  who.root.position.set(threshold.x - 0.018, 0.02 + 0.025 * up, threshold.z + 0.53 - 0.85 * forward)
  who.root.rotation.y = Math.PI + 0.35 * up
  who.rig.figure.position.y = -0.17 + 0.09 * up
  who.rig.figure.rotation.x += 0.72 - 0.58 * up
  who.head.rotation.x -= 0.41 * (1 - up)
  who.head.rotation.y += 0.58 * up
  const brace = 1 - ease(3.74, 6.24, t)
  touch(who, 1, {
    point: v(threshold.x - 0.21, 0.064, threshold.z - 0.27 - 0.1 * tries),
    amount: 0.93 * brace,
    fingers: v(0.06, -0.06, -0.98),
    palm: v(0, -1, 0),
    pole: v(threshold.x - 0.31, 0.37, threshold.z - 0.15),
    pose: 'book',
  })
  touch(who, 0, {
    point: v(threshold.x + 0.2, 0.061, threshold.z - 0.48 - 0.11 * tries),
    amount: 0.97 * (1 - ease(4.22, 6.62, t)),
    fingers: v(-0.05, -0.06, -0.98),
    palm: v(0, -1, 0),
    pole: v(threshold.x + 0.32, 0.35, threshold.z - 0.19),
    pose: 'book',
  })
  placeFoot(who, 0, front)
  placeFoot(who, 1, back)
  face(who, {
    t: t + 7.2,
    look: -0.2 - 0.63 * follows,
    details: { brow: 0.34 - 0.16 * up, mouthPress: 0.29 - 0.16 * up },
  })
  return front
}

function readsFace(t: number, kacho: Performer, book: THREE.Group) {
  const begins = ease(5.12, 8.34, t)
  const believes = ease(8.38, 10.86, t)
  playKacho(13.2 + 2.19 * begins + 0.21 * believes, kacho, book)
  kacho.head.rotation.y += 0.24 * begins - 0.15 * believes
  kacho.head.rotation.x -= 0.21 * begins
  face(kacho, {
    t: t + 0.49,
    look: 0.73 * begins,
    smile: 0.17 * believes,
    details: {
      eye: 0.9 + 0.17 * begins - 0.1 * believes,
      brow: 0.26 - 0.32 * begins + 0.18 * believes,
      jaw: 0.2 * begins - 0.14 * believes,
      mouthPress: 0.16 * believes,
      tears: 0.4,
    },
  })
}

function follows(
  t: number,
  camera: THREE.PerspectiveCamera,
  target: { foot: THREE.Vector3; kacho: Performer },
) {
  const steps = ease(2.24, 5.81, t)
  const rises = ease(4.76, 8.07, t)
  const at = v(threshold.x + 0.71, 0.22, threshold.z - 0.8)
    .lerp(v(threshold.x + 0.67, 0.44, threshold.z - 1.24), steps)
    .lerp(v(-7.49, 1.36, 7.29), rises)
  const eyes = target.kacho.head.getWorldPosition(v()).add(v(0, -0.077, 0))
  const foot = target.foot.clone().add(v(0.024, 0.09, -0.055))
  const look = foot
    .lerp(v(threshold.x - 0.04, 0.54, threshold.z - 0.61), steps * 0.48)
    .lerp(eyes, rises)
  frame(camera, { at, look, fov: 44 + 12 * steps - 16 * rises })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, fugetsu, kacho, book, cover } = kachoStage(renderer)
  fugetsu.root.visible = false
  const step = fugetsuNight('kneeling')
  scene.add(step.root)
  const warm = portal(scene)
  return (t: number) => {
    const foot = steps(t, step)
    readsFace(t, kacho, book)
    cover.smooth(11.4 + 0.54 * t)
    warm.intensity = 3.0 + 2.6 * ease(3.6, 5.6, t)
    follows(t, camera, { foot, kacho })
    renderer.render(scene, camera)
  }
}
