import * as THREE from 'three'
import { ease, face } from './cast'
import { cabinAtSea, lateCabinFrame, poseEscapeCabin } from './escapeThreat'
import { roughWaterCamera } from './escapeHorror'
import { arc, walk, type MouthAt } from './passage'
import { fps } from './escapeReunionScore.json'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const quiet: MouthAt = () => undefined
type Cabin = ReturnType<typeof cabinAtSea>

function moveToThreshold(t: number, stage: Cabin) {
  const { kacho, fugetsu } = stage.twins
  const takesStep = ease(0.25, 2.63, t)
  const closesIn = ease(2.48, 3.65, t)
  const pushed = ease(3.44, 5.13, t)
  const ready = ease(0.57, 3.23, t)
  kacho.root.position.x += 0.66 * takesStep + 0.38 * closesIn + 0.21 * pushed
  kacho.root.position.z += 0.44 * takesStep - 0.03 * closesIn
  kacho.root.rotation.y += 0.41 * takesStep - 0.12 * closesIn
  walk(kacho, 0.87 * takesStep + 0.42 * closesIn, arc(t, [0.24, 0.71, 3.8, 4.38]) * 0.81)
  kacho.rig.figure.rotation.x += 0.15 * takesStep + 0.26 * closesIn
  kacho.rig.figure.position.y -= 0.13 * closesIn
  kacho.head.rotation.x += 0.11 * closesIn
  fugetsu.root.position.x += 0.16 * ready + 0.94 * pushed
  fugetsu.root.position.z -= 0.45 * ready + 0.21 * pushed
  fugetsu.root.rotation.y += 0.28 * ready - 0.68 * pushed
  fugetsu.rig.figure.rotation.x += 0.1 * ready + 0.76 * pushed
  fugetsu.rig.figure.rotation.z += 0.19 * pushed
  fugetsu.rig.figure.position.y += 0.12 * pushed
  fugetsu.head.rotation.x -= 0.64 * pushed
  fugetsu.head.rotation.y -= 0.76 * arc(t, [3.32, 4.55, 5.08, 5.5])
  fugetsu.rig.legs.forEach((leg, i) => {
    leg.rotation.x += (i ? 0.31 : 0.16) * pushed
    fugetsu.rig.knees[i].rotation.x += (i ? -0.31 : 0.16) * pushed
  })
  fugetsu.root.visible = t < 5.3
}

function pushContacts(t: number, { twins }: Cabin) {
  const contact = arc(t, [2.49, 3.19, 4.27, 5.04])
  const moves = ease(3.48, 4.47, t)
  const kacho = twins.kacho
  const fugetsu = twins.fugetsu
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const shoulder = fugetsu.rig.arms[i]!.getWorldPosition(v())
    touch(kacho, i, {
      point: shoulder.add(v(-0.095 - 0.035 * moves, -0.12, 0.015 * s)),
      amount: 0.98 * contact,
      fingers: v(0.12, 0.81, 0.35 * s),
      palm: v(0.94, -0.13, 0.05 * s),
      pole: v(1.12 + 0.25 * moves, 0.87, -0.55 + 0.38 * s),
      pose: 'book',
    })
  }
  touch(fugetsu, 1, {
    point: v(2.39, 0.125, -0.49),
    amount: 0.99 * arc(t, [3.79, 4.39, 4.84, 5.12]),
    fingers: v(0.98, -0.05, 0.18),
    palm: v(0.01, -0.99, 0),
    pole: v(1.96, 0.43, -0.4),
    pose: 'book',
  })
}

export function shotAtSill(t: number, camera: THREE.PerspectiveCamera, stage: Cabin) {
  const timeline = 20 - 1 / fps + t
  camera.up.set(0.017 * Math.sin(1.94 * timeline), 1, 0)
  if (t < 2.5) {
    lateCabinFrame(timeline, camera, stage)
  } else {
    const track = ease(3.04, 5.41, t)
    camera.position.set(0.64 + 0.31 * track, 1.18 - 0.2 * track, -1.1 + 0.07 * track)
    camera.lookAt(1.59 + 0.5 * track, 1.02 - 0.42 * track, -0.6)
    camera.fov = 63
  }
  roughWaterCamera(camera, { time: timeline, amount: 1.25 })
  camera.updateProjectionMatrix()
}

export function poseEscapePush(t: number, stage: Cabin, mouthAt: MouthAt) {
  poseEscapeCabin(20 - 1 / fps, stage, quiet)
  stage.hands(20 - 1 / fps + t)
  moveToThreshold(t, stage)
  pushContacts(t, stage)
  if (t <= 0.2) return
  const strain = ease(1.04, 3.31, t)
  face(stage.twins.kacho, {
    t: t + 0.2,
    mouth: mouthAt('kacho'),
    details: { brow: 0.44 + 0.13 * strain, frown: 0.29, mouthPress: 0.21 },
  })
  face(stage.twins.fugetsu, {
    t: t + 1.0,
    look: -0.31,
    details: { brow: 0.49, frown: 0.24, jaw: 0.15 * strain, mouthPress: 0.16 },
  })
}
