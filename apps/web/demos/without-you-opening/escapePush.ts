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
  const takesStep = ease(.25, 2.63, t)
  const closesIn = ease(2.48, 3.65, t)
  const pushed = ease(3.44, 5.13, t)
  const ready = ease(.57, 3.23, t)
  kacho.root.position.x += .66 * takesStep + .38 * closesIn + .21 * pushed
  kacho.root.position.z += .44 * takesStep - .03 * closesIn
  kacho.root.rotation.y += .41 * takesStep - .12 * closesIn
  walk(kacho, .87 * takesStep + .42 * closesIn, arc(t, [.24, .71, 3.8, 4.38]) * .81)
  kacho.rig.figure.rotation.x += .15 * takesStep + .26 * closesIn
  kacho.rig.figure.position.y -= .13 * closesIn
  kacho.head.rotation.x += .11 * closesIn
  fugetsu.root.position.x += .16 * ready + .94 * pushed
  fugetsu.root.position.z -= .45 * ready + .21 * pushed
  fugetsu.root.rotation.y += .28 * ready - .68 * pushed
  fugetsu.rig.figure.rotation.x += .10 * ready + .76 * pushed
  fugetsu.rig.figure.rotation.z += .19 * pushed
  fugetsu.rig.figure.position.y += .12 * pushed
  fugetsu.head.rotation.x -= .64 * pushed
  fugetsu.head.rotation.y -= .76 * arc(t, [3.32, 4.55, 5.08, 5.5])
  fugetsu.rig.legs.forEach((leg, i) => {
    leg.rotation.x += (i ? .31 : .16) * pushed
    fugetsu.rig.knees[i].rotation.x += (i ? -.31 : .16) * pushed
  })
  fugetsu.root.visible = t < 5.30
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
      point: shoulder.add(v(-.095 - .035 * moves, -.12, .015 * s)),
      amount: .98 * contact,
      fingers: v(.12, .81, .35 * s),
      palm: v(.94, -.13, .05 * s),
      pole: v(1.12 + .25 * moves, .87, -.55 + .38 * s),
      pose: 'book',
    })
  }
  touch(fugetsu, 1, {
    point: v(2.39, .125, -.49),
    amount: .99 * arc(t, [3.79, 4.39, 4.84, 5.12]),
    fingers: v(.98, -.05, .18),
    palm: v(.01, -.99, 0),
    pole: v(1.96, .43, -.40),
    pose: 'book',
  })
}

export function shotAtSill(t: number, camera: THREE.PerspectiveCamera, stage: Cabin) {
  const timeline = 20 - 1 / fps + t
  camera.up.set(.017 * Math.sin(1.94 * timeline), 1, 0)
  if (t < 2.5) {
    lateCabinFrame(timeline, camera, stage)
  } else {
    const track = ease(3.04, 5.41, t)
    camera.position.set(.64 + .31 * track, 1.18 - .20 * track, -1.10 + .07 * track)
    camera.lookAt(1.59 + .50 * track, 1.02 - .42 * track, -.60)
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
  if (t <= .20) return
  const strain = ease(1.04, 3.31, t)
  face(stage.twins.kacho, {
    t: t + .2, mouth: mouthAt('kacho'),
    details: { brow: .44 + .13 * strain, frown: .29, mouthPress: .21 },
  })
  face(stage.twins.fugetsu, {
    t: t + 1.0, look: -.31,
    details: { brow: .49, frown: .24, jaw: .15 * strain, mouthPress: .16 },
  })
}
