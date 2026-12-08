import * as THREE from 'three'
import { ease, face } from './cast'
import { invitationFrame, invitationsStage, poseJusticeInvitations } from './justiceInvitations'
import { fps } from './justiceLeverageScore.json'
import { arc, type MouthAt } from './passage'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const handoff = 20 - 1 / fps
type Office = ReturnType<typeof invitationsStage>

function kaiserExplains(t: number, { kaiser }: Office, mouthAt: MouthAt) {
  if (t < .16) return
  const looksAcross = ease(.28, 1.88, t)
  const looksBack = ease(3.22, 4.59, t)
  const listens = ease(8.92, 12.17, t)
  const counters = arc(t, [11.80, 12.54, 14.87, 16.56])
  const waits = ease(17.84, 19.91, t)
  kaiser.head.rotation.x += -.066 * looksAcross + .033 * looksBack + .051 * counters - .028 * waits
  kaiser.head.rotation.y += .78 * looksAcross - .80 * looksBack + .83 * listens - .71 * waits
  kaiser.head.rotation.z += .038 * looksBack - .032 * counters
  kaiser.rig.figure.rotation.x += .059 * counters - .042 * waits
  face(kaiser, { t: t + handoff + 2.17, look: -.19 + .35 * listens, mouth: mouthAt('kaiser'),
    details: { brow: .29 + .11 * counters, mouthPress: .13, gazeY: -.004 } })
  const brushes = arc(t, [12.12, 12.75, 13.18, 14.02])
  touch(kaiser, 0, {
    point: v(-.251 - .068 * brushes, .811 + .014 * brushes, -.321 + .051 * brushes),
    amount: .96 * brushes,
    fingers: v(.16, -.12 + .08 * brushes, .99),
    palm: v(.06, -.98, -.12),
    pole: v(-.44, .92, -.58),
    pose: 'relaxed',
  })
}

function kachoCalculates(t: number, { kacho }: Office, mouthAt: MouthAt) {
  if (t < 1) return
  const restsOnMelody = arc(t, [7.65, 8.43, 9.44, 10.54])
  const plain = ease(8.52, 10.81, t)
  const follows = arc(t, [11.54, 12.58, 15.49, 17.34])
  kacho.head.rotation.y += .29 * restsOnMelody - .29 * plain - .10 * follows
  kacho.head.rotation.x -= .051 * plain
  kacho.head.rotation.z += .065 * restsOnMelody - .038 * follows
  kacho.rig.figure.rotation.x += .075 * plain
  face(kacho, { t: t + handoff + 3.42, mouth: mouthAt('kacho'), look: .25 * restsOnMelody - .30 * follows,
    details: { brow: .48 - .105 * plain + .075 * follows, frown: .13 + .05 * follows, mouthPress: .18 + .041 * plain } })
}

function melodyObjects(t: number, { melody }: Office, mouthAt: MouthAt) {
  if (t < 1.5) return
  const hears = ease(3.64, 6.24, t)
  const glancesDown = ease(6.14, 8.20, t)
  const takesBreath = arc(t, [16.13, 16.66, 16.98, 17.39])
  const looksUp = ease(16.20, 17.23, t)
  const resolves = ease(18.06, 19.46, t)
  melody.rig.figure.rotation.x += .059 * hears - .067 * looksUp
  melody.rig.torso.position.y += .020 * takesBreath
  melody.head.rotation.x += .205 * glancesDown - .245 * looksUp + .021 * resolves
  melody.head.rotation.y += .096 * glancesDown - .105 * looksUp
  melody.head.rotation.z -= .043 * hears
  face(melody, {
    t: t + handoff + 5.02, look: .42 - .32 * glancesDown + .28 * looksUp, mouth: mouthAt('melody'),
    details: { brow: .57 + .105 * hears - .24 * looksUp, frown: .25 + .13 * hears - .16 * resolves,
      mouthPress: .17 + .17 * hears - .20 * looksUp, gazeY: .006 - .012 * glancesDown + .009 * looksUp,
      tears: .069 * (1 - .62 * hears) },
  })
}

export function leverageFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  if (t < 3.5) {
    invitationFrame(handoff + t, camera, stage)
    return
  }
  const kaiser = stage.kaiser.head.getWorldPosition(v())
  const kacho = stage.kacho.head.getWorldPosition(v())
  const melody = stage.melody.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 8.5) {
    const listens = ease(3.53, 8.43, t)
    camera.position.set(-.578 - .078 * listens, 1.263 - .043 * listens, .754 + .044 * listens)
    camera.lookAt(melody.add(v(.019, -.087 + .029 * listens, .009)))
    camera.fov = 37 - 1.7 * listens
  } else if (t < 12) {
    const waits = ease(8.53, 11.89, t)
    camera.position.set(.681 + .035 * waits, 1.302 - .073 * waits, .567 + .054 * waits)
    camera.lookAt(kacho.add(v(.017, -.121 + .032 * waits, .009)))
    camera.fov = 37
  } else if (t < 16.5) {
    const counters = ease(12.03, 16.46, t)
    camera.position.set(-2.02 + .064 * counters, 1.515 - .042 * counters, .29 + .16 * counters)
    camera.lookAt(kaiser.lerp(kacho, .50 + .02 * counters).add(v(.009, -.135, .025)))
    camera.fov = 54
  } else {
    const settles = ease(16.56, 19.92, t)
    camera.position.set(-.733 - .049 * settles, 1.249 + .025 * settles, .812 + .069 * settles)
    camera.lookAt(melody.add(v(.008, -.045 + .010 * settles, .010)))
    camera.fov = 36.2 - .9 * settles
  }
  camera.updateProjectionMatrix()
}

export function poseJusticeLeverage(t: number, stage: Office, mouthAt: MouthAt) {
  poseJusticeInvitations(handoff + t, stage, mouthAt)
  kaiserExplains(t, stage, mouthAt)
  kachoCalculates(t, stage, mouthAt)
  melodyObjects(t, stage, mouthAt)
}

export function justiceLeverage(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = invitationsStage()
  return (t: number, mouthAt: MouthAt) => {
    poseJusticeLeverage(t, stage, mouthAt)
    leverageFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
