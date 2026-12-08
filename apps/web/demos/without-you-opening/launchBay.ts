import * as THREE from 'three'
import { ease, face, performer, type Performer } from './cast'
import { earpieces } from './concertIntro'
import { concertStairFrame, concertStairStage, poseConcertStair } from './concertRun'
import { fps } from './launchBayScore.json'
import { launchBaySet } from './launchBaySet'
import { arc, progress, walk, type MouthAt } from './passage'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const blend = THREE.MathUtils.lerp
type Cast = { keeney: Performer; kacho: Performer; fugetsu: Performer }
type Bay = ReturnType<typeof launchBaySet>

const marks = [
  { from: -8.73, to: -1.67, z: -0.24, endZ: -0.32, starts: 5.27, stops: 10.84, heading: -1.27 },
  { from: -8.54, to: -2.46, z: 0.57, endZ: -0.45, starts: 5.53, stops: 11.03, heading: 0.96 },
  { from: -9.39, to: -3.12, z: -0.38, endZ: -0.4, starts: 5.69, stops: 11.11, heading: 1.09 },
]

function positionCast(t: number, cast: Cast) {
  const opening = ease(4.26, 4.75, t)
  for (const [index, who] of [cast.keeney, cast.kacho, cast.fugetsu].entries()) {
    const { from, to, z, endZ, starts, stops, heading } = marks[index]!
    const crosses = progress(t, [starts, stops, 0.6])
    const lane = ease(starts - 0.15, starts + 0.98, t)
    const arrives = ease(stops - 0.6, stops + 0.33, t)
    const pressLeans = index === 1 ? 0.109 * opening * (1 - lane) : 0
    who.root.position.set(blend(from, to, crosses) + pressLeans, 0, blend(z, endZ, lane))
    who.root.rotation.y = blend(Math.PI / 2, heading, arrives)
    who.update(t + 51.1 + index * 0.83)
    const pacing = arc(t, [starts, starts + 0.4, stops - 0.34, stops + 0.23])
    walk(who, (to - from) * crosses + (0.12 + 0.19 * index), 0.97 * pacing)
    who.rig.figure.rotation.x += 0.092 * pacing
  }
}

function doorPress(t: number, who: Performer, gate: Bay['gate']) {
  const reaching = arc(t, [4.04, 4.68, 4.87, 5.31])
  const point = gate.button.getWorldPosition(v()).add(v(-0.076, -0.019, -0.013))
  touch(who, 0, {
    point,
    amount: 0.99 * reaching,
    fingers: v(0.96, 0.21, 0.095),
    palm: v(0.27, -0.09, 0.88),
    pole: who.root.localToWorld(v(-0.44, 0.95, 0.19)),
    pose: 'point',
  })
}

function podTalk(t: number, { keeney, kacho, fugetsu }: Cast, mouthAt: MouthAt) {
  const looksAtPod = arc(t, [13.0, 13.82, 14.69, 16.04])
  const checks = arc(t, [16.87, 17.63, 18.76, 19.88])
  const nod = arc(t, [18.42, 18.72, 18.84, 19.28])
  fugetsu.head.rotation.y += 0.88 * looksAtPod + 0.28 * checks
  fugetsu.head.rotation.x += 0.095 * looksAtPod
  kacho.head.rotation.y -= 0.27 * checks
  kacho.head.rotation.x += 0.105 * nod
  keeney.head.rotation.x += 0.09 * ease(10.42, 11.38, t)
  keeney.head.rotation.y += 0.22 * arc(t, [11.86, 12.93, 15.6, 16.25])
  face(keeney, {
    t: t + 54.14,
    mouth: mouthAt('keeney'),
    details: { brow: 0.26, mouthPress: 0.11 },
  })
  face(kacho, { t: t + 48.87, look: -0.31 * checks, details: { brow: 0.2, mouthPress: 0.1 } })
  face(fugetsu, {
    t: t + 50.74,
    look: 0.44 * looksAtPod,
    details: { brow: 0.26 + 0.17 * checks, mouthPress: 0.12 },
  })
}

function bayStage(animateHatch = false, launchOpening = false) {
  const bay = launchBaySet(animateHatch, launchOpening)
  const keeney = performer({ id: 'keeney', position: [0, 0, 0] })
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
  const cast = { keeney, kacho, fugetsu }
  for (const who of Object.values(cast)) earpieces(who).forEach((piece) => (piece.visible = true))
  bay.scene.add(keeney.root, kacho.root, fugetsu.root)
  return { bay, cast }
}

export { bayStage as launchBayStage, frame as launchBayFrame, podTalk, positionCast }

function frame(
  t: number,
  camera: THREE.PerspectiveCamera,
  { bay, cast }: ReturnType<typeof bayStage>,
) {
  const { keeney, kacho, fugetsu } = cast
  camera.up.set(0, 1, 0)
  if (t < 5.34) {
    const head = bay.gate.button.getWorldPosition(v())
    camera.position.copy(head).add(v(-0.52, 0.18, 0.49))
    camera.lookAt(head.add(v(-0.028, 0.096, -0.077)))
    camera.fov = 42
  } else if (t < 7.25) {
    const drifts = ease(5.34, 7.25, t)
    camera.position.set(-10.42 + 0.27 * drifts, 1.58, 0.22 + 0.36 * drifts)
    camera.lookAt(-7.59, 1.06, 0)
    camera.fov = 55
  } else if (t < 11.25) {
    const drifts = ease(7.25, 11.25, t)
    camera.position.set(-8.05 + 0.38 * drifts, 3.86 - 0.14 * drifts, 2.5 + 0.12 * drifts)
    camera.lookAt(-2.44, 1.07, -1.05)
    camera.fov = 60
  } else if (t < 16.25) {
    const drift = ease(11.25, 16.25, t)
    camera.position.set(-2.37 + 0.06 * drift, 1.58, 0.527 + 0.011 * drift)
    const centre = keeney.head.getWorldPosition(v()).lerp(fugetsu.head.getWorldPosition(v()), 0.56)
    camera.lookAt(centre.add(v(0.133, -0.047, 0)))
    camera.fov = 71
  } else {
    const drift = ease(16.25, 20, t)
    camera.position.set(-1.68 - 0.12 * drift, 1.45, 0.49 + 0.012 * drift)
    const sisters = fugetsu.head.getWorldPosition(v()).lerp(kacho.head.getWorldPosition(v()), 0.38)
    camera.lookAt(sisters.add(v(-0.036, -0.117, 0)))
    camera.fov = 41
  }
  camera.updateProjectionMatrix()
}

export function launchBay(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stairs = concertStairStage()
  const stage = bayStage()
  const { bay, cast } = stage
  return (t: number, mouthAt: MouthAt) => {
    if (t < 4) {
      const handoff = t + 20 - 1 / fps
      poseConcertStair(handoff, stairs)
      concertStairFrame(handoff, camera, stairs.runners)
      renderer.render(stairs.route.scene, camera)
      return
    }
    bay.gate.pose(t)
    positionCast(t, cast)
    doorPress(t, cast.kacho, bay.gate)
    podTalk(t, cast, mouthAt)
    frame(t, camera, stage)
    renderer.render(bay.scene, camera)
  }
}
