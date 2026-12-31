import { floorShade, groundStride } from './physicalContact'
import * as THREE from 'three'
import { contactShadow } from '@black-whale/scene-kit/tour/contactShadow'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { ease, face, performer, type Performer } from './cast'
import { concertIntroFrame, earpieces, poseIntro } from './concertIntro'
import {
  concertOpeningFrame,
  concertOpeningStage,
  playFlute,
  poseConcertOpening,
} from './concertOpening'
import { fps, phrase } from './concertRunScore.json'
import { concertRunSet, stairMotion, stairRail, stairSurface } from './concertRunSet'
import { arc, walk, type MouthAt } from './passage'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mute: MouthAt = () => undefined
type Runners = { keeney: Performer; kacho: Performer; fugetsu: Performer }
const path = new THREE.CatmullRomCurve3([
  v(-3.88, 0, 10.15),
  v(-3.27, 0, 8.86),
  v(-3.14, 0, 5.36),
  v(-3.18, 0, 1.49),
  v(-2.45, 0, 0.26),
  v(-0.06, 0, 0.01),
  v(2.45, 0, -0.19),
  v(3.52, 0, -2.39),
  v(3.58, 0, -5.32),
  v(3.54, 0, -8.05),
  v(3.54, 0, -11.44),
])
const length = path.getLength()

function raisedFeet(who: Performer) {
  const { feet, knees } = humanJointSlots(who.rig)
  const weight = ease(8.2, 9.03, -who.root.position.z)
  if (weight <= 0) return
  for (const [index, foot] of feet.entries()) {
    if (!foot) continue
    const at = foot.getWorldPosition(v())
    const floor = stairSurface(at.z - 0.043)
    at.y += floor - who.root.position.y
    const knee = knees[index]!
    const pole = knee.getWorldPosition(v()).add(v(0, 0.05, -0.29))
    reachHumanLimb({ root: who.rig.legs[index]!, hinge: knee, end: foot }, at, { weight, pole })
    foot.rotation.x = -(who.rig.legs[index]!.rotation.x + knee.rotation.x)
  }
}

function travel(t: number, who: Performer, index: number) {
  const catches = index === 2 ? 0.37 * ease(12.2, 15.72, t) : 0
  const stagger = [0.3, -0.11, -0.58][index]!
  const flinch = index === 2 ? 0.26 * arc(t, [4.6, 5.45, 6.02, 7.3]) : 0
  const clock = t + stagger + catches - flinch
  const fraction = THREE.MathUtils.clamp(clock / 20.48, 0.001, 0.999)
  const landingStep = 0.17 * ease(20.45, 22.55, clock)
  const at = path.getPointAt(fraction)
  const forward = path.getTangentAt(fraction)
  const side = [0.59, 0.12, -0.45][index]!
  at.addScaledVector(v(forward.z, 0, -forward.x), side)
  at.addScaledVector(forward, landingStep)
  at.y = stairMotion(at.z)
  const hurries = ease(0.28, 1.05, t)
  who.update(t + 27.25 + index * 0.44)
  who.root.position.copy(at)
  who.root.rotation.y = Math.atan2(forward.x, forward.z)
  const rhythm =
    fraction * length * [1.01, 1.08, 1.15][index]! + landingStep + [0.34, 0.62, 0.78][index]!
  walk(who, rhythm, [1, 0.95, 0.88][index]! * (1 - ease(21.9, 22.74, clock)))
  who.rig.figure.rotation.x +=
    (0.071 + 0.045 * hurries + 0.04 * (at.y > 0 ? 1 : 0)) * (1 - 0.67 * ease(20.47, 22.15, clock))
  const climbs = ease(8.35, 9.24, -at.z)
  const followsStep = Math.sin(fraction * length * 12.06 + index * 1.77)
  who.rig.figure.rotation.x += (0.048 + [0.051, 0.022, 0.017][index]!) * climbs
  who.rig.figure.rotation.z += 0.021 * followsStep
  who.head.rotation.x += 0.071 * climbs
  who.head.rotation.z -= 0.016 * followsStep
  raisedFeet(who)
}

function sisters(t: number, { kacho, fugetsu }: Runners) {
  const sees = arc(t, [4.91, 5.23, 6.14, 6.88])
  const checks = arc(t, [5.42, 5.96, 6.55, 7.15])
  const grips = ease(18.8, 19.76, t) * (1 - ease(20.2, 21.37, t))
  kacho.head.rotation.y -= 1.16 * checks
  kacho.rig.figure.rotation.y -= 0.13 * checks
  fugetsu.head.rotation.x += 0.35 * sees
  fugetsu.head.rotation.y += 0.68 * sees
  face(kacho, { t: t + 50.2, look: -0.54 * checks, details: { brow: 0.26, mouthPress: 0.11 } })
  face(fugetsu, {
    t: t + 48.2,
    look: 0.28 * sees,
    details: { brow: 0.31 + 0.18 * sees, mouthPress: 0.14 },
  })
  const rail = stairRail(fugetsu.root.position.z - 0.29)
  touch(fugetsu, 0, {
    point: rail.add(v(-0.041, 0.031, 0.046)),
    amount: grips * 0.96,
    fingers: v(0.38, -0.2, -0.82),
    palm: v(0.38, -0.83, -0.24),
    pole: fugetsu.root.localToWorld(v(-0.52, 0.89, -0.1)),
    pose: 'book',
  })
}

function putGuard(placement: { x: number; z: number; heading: number; down?: boolean }) {
  const { x, z, heading, down = false } = placement
  const guard = performer({
    id: 'royal-army-guard',
    position: [x, down ? 0.027 : 0, z],
    heading,
    pose: down ? 'fallen' : 'idle',
  })
  guard.update(3.2)
  if (down) {
    guard.rig.figure.rotation.set(0.02, 0.1, 1.51)
    guard.rig.arms[0].rotation.set(-0.32, 0.08, 0.11)
    guard.rig.arms[1].rotation.set(-0.53, -0.13, -0.15)
    const bounds = new THREE.Box3().setFromObject(guard.rig.figure, true)
    guard.root.position.y += 0.001 - bounds.min.y
  } else {
    guard.head.rotation.x += 0.35
    guard.rig.figure.rotation.z -= 0.1
    groundStride(guard)
  }
  face(guard, { t: 3.4, details: { eye: 0.32, brow: 0.11, mouthPress: 0.06 } })
  return guard
}

export function concertStairStage() {
  const route = concertRunSet()
  const { scene } = route
  const kacho = performer({
    id: 'prince-kacho',
    position: [0, 0, 0],
    royalCostume: 'twins-banquet',
  })
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: [0, 0, 0],
    royalCostume: 'twins-banquet',
  })
  const keeney = performer({ id: 'keeney', position: [0, 0, 0] })
  const fallen = putGuard({ x: -4.25, z: 3.73, heading: 1.38, down: true })
  const contact = new THREE.Box3().setFromObject(fallen.rig.figure, true).getCenter(v())
  for (const [scale, x, z] of [
    [0.31, 0.12, -0.37],
    [0.29, -0.03, 0.04],
    [0.24, -0.09, 0.43],
  ]) {
    const shadow = contactShadow(THREE, { radius: scale!, squash: 0.78, strength: 0.47 })
    shadow.position.x = contact.x + x!
    shadow.position.z = contact.z + z!
    scene.add(shadow)
  }
  const guards = [
    fallen,
    putGuard({ x: 0.62, z: -3.66, heading: 1.62 }),
    putGuard({ x: 6.69, z: -5.27, heading: -0.96 }),
  ]
  for (const who of [keeney, kacho, fugetsu])
    earpieces(who).forEach((piece) => (piece.visible = true))
  scene.add(kacho.root, fugetsu.root, keeney.root, ...guards.map(({ root }) => root))
  guards.slice(1).forEach((who) => floorShade(scene, who)())
  return { route, runners: { keeney, kacho, fugetsu } }
}

export function poseConcertStair(
  t: number,
  { route, runners }: ReturnType<typeof concertStairStage>,
) {
  route.openPassage(t)
  const { keeney, kacho, fugetsu } = runners
  travel(t, keeney, 0)
  travel(t, kacho, 1)
  travel(t, fugetsu, 2)
  sisters(t, runners)
}

export function concertStairFrame(
  t: number,
  camera: THREE.PerspectiveCamera,
  { keeney, kacho, fugetsu }: Runners,
) {
  const front = keeney.root.position
  const centre = kacho.root.position.clone().lerp(fugetsu.root.position, 0.55)
  camera.up.set(0, 1, 0)
  if (t < 4) {
    const drift = ease(0.25, 4, t)
    camera.position.set(centre.x - 0.93 + 0.12 * drift, 0.96 + 0.21 * drift, centre.z + 2.54)
    camera.lookAt(front.clone().add(v(0.02, 1.0, -0.67)))
    camera.fov = 54
  } else if (t < 8) {
    camera.position.set(-0.62, 0.79 + 0.103 * ease(4, 8, t), centre.z + 0.49)
    const glimpse = arc(t, [4.26, 5.21, 6.31, 7.32])
    camera.lookAt(centre.clone().add(v(-0.38 * glimpse, 0.94 - 0.09 * glimpse, -0.38)))
    camera.fov = 62
  } else if (t < 16.25) {
    const drift = ease(11.25, 16.25, t)
    camera.position.set(5.48 - 0.22 * drift, 3.83 - 0.17 * drift, 2.82 - 1.38 * drift)
    camera.lookAt(centre.clone().add(v(-0.15, 0.41, -1.89)))
    camera.fov = 61
  } else {
    const move = ease(16.25, 20, t)
    camera.position.set(5.44 - 0.31 * move, 1.01 + 0.71 * move, -8.16 - 0.91 * move)
    camera.lookAt(
      centre
        .clone()
        .lerp(front, 0.31)
        .add(v(-0.16, 0.74, -0.34)),
    )
    camera.fov = 61 + 3 * move
  }
  camera.updateProjectionMatrix()
}

function stageMelody(
  t: number,
  camera: THREE.PerspectiveCamera,
  hall: ReturnType<typeof concertOpeningStage>,
) {
  const { intro } = hall
  poseIntro(t + 40, intro, mute)
  playFlute(t, intro, phrase)
  concertIntroFrame(20, camera, intro)
  const head = intro.melody.head.getWorldPosition(v())
  const concern = ease(8, 11.25, t)
  camera.position.copy(head).add(v(-0.67 + 0.037 * concern, -0.018, -0.77 + 0.056 * concern))
  camera.lookAt(head.add(v(0.085, -0.036, -0.038)))
  camera.fov = 39
  camera.updateProjectionMatrix()
}

export function concertRun(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = concertStairStage()
  const hall = concertOpeningStage()
  return (t: number) => {
    if (t < 0.26) {
      const handoff = t + 20 - 1 / fps
      poseConcertOpening(handoff, hall, mute)
      concertOpeningFrame(handoff, camera, hall)
      renderer.render(hall.intro.banquet.scene, camera)
    } else if (t >= 8 && t < 11.25) {
      stageMelody(t, camera, hall)
      renderer.render(hall.intro.banquet.scene, camera)
    } else {
      poseConcertStair(t, stage)
      concertStairFrame(t, camera, stage.runners)
      renderer.render(stage.route.scene, camera)
    }
  }
}
