import * as THREE from 'three'
import { ease, face } from './cast'
import { launchBayFrame, launchBayStage, podTalk, positionCast } from './launchBay'
import { arc, progress, walk, type MouthAt } from './passage'
import { boardingFrame, podBoardingStage, poseBoarding } from './podBoarding'
import { fps } from './podFarewellScore.json'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const silence: MouthAt = () => undefined
type Bay = ReturnType<typeof launchBayStage>

function farewell(t: number, { cast }: Bay, mouthAt: MouthAt) {
  const { keeney, kacho, fugetsu } = cast
  const turnsBack = arc(t, [0.35, 1.51, 3.85, 4.58])
  const warmth = arc(t, [6.2, 7.61, 8.18, 8.95])
  const goes = ease(8.35, 9.42, t)
  const goodbye = arc(t, [7.28, 7.72, 7.99, 8.19])
  const breath = arc(t, [4.35, 5.04, 5.84, 6.62])
  keeney.rig.torso.position.y += 0.014 * breath
  keeney.head.rotation.x -= 0.063 * warmth
  keeney.head.rotation.y += 0.072 * goes
  kacho.head.rotation.y += 0.285 * turnsBack - 0.38 * goes
  fugetsu.head.rotation.x += 0.071 * arc(t, [6.19, 6.51, 6.72, 7.51])
  face(keeney, {
    t: t + 74.14,
    smile: 0.32 * warmth + 0.62 * goodbye,
    mouth: mouthAt('keeney'),
    details: { brow: 0.21 + 0.1 * warmth, mouthPress: 0.1, eye: 0.92 - 0.89 * goodbye },
  })
  face(kacho, {
    t: t + 68.87,
    mouth: mouthAt('kacho'),
    details: { brow: 0.2 + 0.1 * turnsBack, mouthPress: 0.1 },
  })
  face(fugetsu, {
    t: t + 70.74,
    mouth: mouthAt('fugetsu'),
    details: { brow: 0.25, mouthPress: 0.11 },
  })
}

export function approachHatch(t: number, stage: Bay) {
  const { keeney, kacho, fugetsu } = stage.cast
  const { hero } = stage.bay
  const opens = ease(8.35, 9.69, t)
  hero.closed.visible = t < 8.25
  hero.hatch!.root.visible = t >= 8.25
  hero.hatch!.pose(0.46 + 0.54 * opens)
  const aside = progress(t, [8.22, 10.65, 0.39])
  const toward = progress(t, [9.17, 11.47, 0.34])
  const follows = progress(t, [10.59, 12.45, 0.29])
  keeney.root.position.x += 0.86 * aside
  keeney.root.position.z += 0.84 * aside
  keeney.root.rotation.y -= 0.67 * aside
  walk(keeney, 1.2 * aside, arc(t, [8.22, 8.62, 10.3, 10.68]))
  kacho.root.position.x += 0.44 * toward
  kacho.root.position.z -= 0.49 * toward
  kacho.root.position.y += 0.33 * ease(10.59, 11.49, t)
  kacho.root.rotation.y += 1.74 * ease(8.78, 10.73, t)
  walk(kacho, 0.67 * toward, arc(t, [9.17, 9.43, 11.17, 11.5]))
  kacho.head.rotation.y -= 0.65 * arc(t, [9.14, 9.68, 10.08, 10.72])
  touch(kacho, 0, {
    point: hero.hatch!.root.getWorldPosition(v()).add(v(0.49, -0.25, 0.12)),
    amount: arc(t, [10.13, 10.67, 11.42, 11.76]),
    fingers: v(-0.32, 0.41, -0.61),
    palm: v(-0.59, -0.27, -0.56),
    pole: kacho.root.localToWorld(v(-0.45, 0.85, 0)),
    pose: 'book',
  })
  fugetsu.root.position.x += 0.55 * follows
  fugetsu.root.rotation.y += 0.71 * follows
  walk(fugetsu, 0.55 * follows, ease(10.59, 11.04, t))
}

function bayFrame(t: number, camera: THREE.PerspectiveCamera, stage: Bay) {
  const { keeney } = stage.cast
  camera.up.set(0, 1, 0)
  if (t < 4.75) {
    launchBayFrame(t + 20 - 1 / fps, camera, stage)
    return
  }
  if (t < 8.25) {
    const drift = ease(4.75, 8.25, t)
    camera.position.set(-2.96 + 0.06 * drift, 1.45, 0.32 - 0.036 * drift)
    camera.lookAt(keeney.head.getWorldPosition(v()).add(v(-0.053, -0.13, 0)))
    camera.fov = 31
  } else {
    const drift = ease(8.25, 11.5, t)
    camera.position.set(-4.75 + 0.32 * drift, 1.56 - 0.18 * drift, 0.66)
    camera.lookAt(-1.84 + 0.064 * drift, 1.19, -0.71)
    camera.fov = 48 - 3 * drift
  }
  camera.updateProjectionMatrix()
}

export function podFarewell(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const bay = launchBayStage(true)
  const boarding = podBoardingStage()
  return (t: number, mouthAt: MouthAt) => {
    if (t >= 11.5) {
      poseBoarding(t, boarding)
      boardingFrame(t, camera)
      renderer.render(boarding.cabin.scene, camera)
      return
    }
    const handoff = t + 20 - 1 / fps
    bay.bay.gate.pose(handoff)
    positionCast(handoff, bay.cast)
    podTalk(handoff, bay.cast, silence)
    farewell(t, bay, mouthAt)
    approachHatch(t, bay)
    bayFrame(t, camera, bay)
    renderer.render(bay.bay.scene, camera)
  }
}
