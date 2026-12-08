import * as THREE from 'three'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
import { reachHumanLimb } from '../../../src/lib/tour/humanLimbReach'
import { ease, face, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { kachoStage, playKacho } from '../kachoArrival'
import { arc } from '../passage'
import { touch } from '../wormMotion'
import { wormEntrance, wormTunnel } from '../wormSet'
import { fugetsuNight } from './secondWaveWormSet'

export const duration = 11
const threshold = v(-7.05, .556, 8.62)
const turn = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), Math.PI)

function portal(scene: THREE.Scene) {
  const arch = wormEntrance(1)
  arch.rotation.y = Math.PI
  arch.position.copy(threshold)
  arch.getObjectByName('magical-worm-destination')!.visible = false
  arch.getObjectByName('magical-worm-door-leaf')!.rotation.y = 1.58
  const passage = wormTunnel(false, false)
  passage.rotation.y = Math.PI
  passage.scale.set(.99, .99, .36)
  passage.position.copy(threshold).z += .018
  const floor = new THREE.Mesh(new THREE.BoxGeometry(.70, .042, .28), new THREE.MeshLambertMaterial({ color: 0x685437 }))
  floor.position.set(threshold.x, .019, threshold.z)
  const violet = new THREE.PointLight(0xcbbbe7, 3.4, 4.7, 1.8)
  violet.position.copy(threshold).add(v(.1, .08, .67))
  const landing = new THREE.PointLight(0xffd3a6, 3.8, 3.8, 1.54)
  landing.position.copy(threshold).add(v(.16, .65, -.54))
  scene.add(arch, passage, floor, violet, landing)
  return landing
}

function placeFoot(who: Performer, side: number, point: THREE.Vector3) {
  const { feet, knees } = humanJointSlots(who.rig)
  const foot = feet[side]!
  const knee = knees[side]!
  const sign = side ? -1 : 1
  reachHumanLimb({ root: who.rig.legs[side]!, hinge: knee, end: foot }, point, {
    pole: v(threshold.x + sign * .30, .38, point.z - .16),
  })
  foot.quaternion.copy(knee.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(turn))
}

function feetMarks(t: number) {
  const tries = ease(1.18, 3.99, t)
  const lifts = arc(t, [1.18, 2.7, 3.57, 4.1])
  const follows = ease(4.52, 7.23, t)
  const rearLift = arc(t, [4.52, 5.3, 6.1, 7.23])
  const front = v(threshold.x + .128, .043 + .081 * lifts, threshold.z + .17 - .49 * tries)
  const back = v(threshold.x - .13, .044 + .082 * rearLift, threshold.z + .61 - .78 * follows)
  return { front, back, tries, follows }
}

function steps(t: number, who: Performer) {
  const { front, back, tries, follows } = feetMarks(t)
  const up = ease(5.69, 8.36, t)
  const forward = ease(2.73, 7.22, t)
  who.update(t + 10.78)
  who.root.position.set(threshold.x - .018, .02 + .025 * up, threshold.z + .53 - .85 * forward)
  who.root.rotation.y = Math.PI + .35 * up
  who.rig.figure.position.y = -.17 + .09 * up
  who.rig.figure.rotation.x += .72 - .58 * up
  who.head.rotation.x -= .41 * (1 - up)
  who.head.rotation.y += .58 * up
  const brace = 1 - ease(3.74, 6.24, t)
  touch(who, 1, { point: v(threshold.x - .21, .064, threshold.z - .27 - .10 * tries),
    amount: .93 * brace, fingers: v(.06, -.06, -.98), palm: v(0, -1, 0),
    pole: v(threshold.x - .31, .37, threshold.z - .15), pose: 'book' })
  touch(who, 0, { point: v(threshold.x + .20, .061, threshold.z - .48 - .11 * tries),
    amount: .97 * (1 - ease(4.22, 6.62, t)), fingers: v(-.05, -.06, -.98), palm: v(0, -1, 0),
    pole: v(threshold.x + .32, .35, threshold.z - .19), pose: 'book' })
  placeFoot(who, 0, front)
  placeFoot(who, 1, back)
  face(who, { t: t + 7.2, look: -.20 - .63 * follows, details: { brow: .34 - .16 * up, mouthPress: .29 - .16 * up } })
  return front
}

function readsFace(t: number, kacho: Performer, book: THREE.Group) {
  const begins = ease(5.12, 8.34, t)
  const believes = ease(8.38, 10.86, t)
  playKacho(13.20 + 2.19 * begins + .21 * believes, kacho, book)
  kacho.head.rotation.y += .24 * begins - .15 * believes
  kacho.head.rotation.x -= .21 * begins
  face(kacho, { t: t + .49, look: .73 * begins, smile: .17 * believes,
    details: { eye: .90 + .17 * begins - .10 * believes, brow: .26 - .32 * begins + .18 * believes,
      jaw: .20 * begins - .14 * believes, mouthPress: .16 * believes, tears: .4 } })
}

function follows(t: number, camera: THREE.PerspectiveCamera, target: { foot: THREE.Vector3; kacho: Performer }) {
  const steps = ease(2.24, 5.81, t)
  const rises = ease(4.76, 8.07, t)
  const at = v(threshold.x + .71, .22, threshold.z - .80)
    .lerp(v(threshold.x + .67, .44, threshold.z - 1.24), steps)
    .lerp(v(-7.49, 1.36, 7.29), rises)
  const eyes = target.kacho.head.getWorldPosition(v()).add(v(0, -.077, 0))
  const foot = target.foot.clone().add(v(.024, .09, -.055))
  const look = foot.lerp(v(threshold.x - .04, .54, threshold.z - .61), steps * .48).lerp(eyes, rises)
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
    cover.smooth(11.4 + .54 * t)
    warm.intensity = 3.0 + 2.6 * ease(3.6, 5.6, t)
    follows(t, camera, { foot, kacho })
    renderer.render(scene, camera)
  }
}
