import * as THREE from 'three'
import { ease, face } from './cast'
import { fps } from './justiceCommitmentScore.json'
import { poseJusticeResolve, resolveFrame } from './justiceResolve'
import { arc, type MouthAt } from './passage'
import { room1010Set } from './room1010Set'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const handoff = 20 - 1 / fps
type Office = ReturnType<typeof room1010Set>

function kaiserAsks(t: number, { kaiser }: Office, mouthAt: MouthAt) {
  if (t < .12) return
  const settles = ease(.19, 1.46, t)
  const explains = arc(t, [3.46, 4.21, 6.24, 7.11])
  const turns = ease(10.97, 13.38, t)
  const asks = arc(t, [12.92, 13.61, 15.38, 16.69])
  kaiser.rig.figure.rotation.x += .053 * settles - .069 * turns
  kaiser.rig.figure.rotation.y -= .23 * turns
  kaiser.head.rotation.x -= .039 * explains + .041 * asks
  kaiser.head.rotation.y += .098 * settles - 1.04 * turns
  kaiser.head.rotation.z += .037 * turns
  face(kaiser, {
    t: t + handoff + 2.186,
    look: .28 - .66 * turns,
    mouth: mouthAt('kaiser'),
    details: { brow: .30 - .05 * explains + .092 * asks, gazeY: -.006, mouthPress: .13 - .037 * asks },
  })
  touch(kaiser, 1, {
    point: v(.232 + .016 * explains, .804 + .038 * explains, -.423 + .107 * explains),
    amount: .92 * explains,
    fingers: v(-.18, -.15 + .28 * explains, .97),
    palm: v(.046, -.89, -.31 * explains),
    pole: v(.43, .91, -.63),
    pose: 'relaxed',
  })
}

function kachoRegisters(t: number, { kacho }: Office) {
  if (t < .40) return
  const takesItIn = arc(t, [5.57, 7.50, 8.43, 9.53])
  const watches = ease(12.2, 14.16, t)
  kacho.head.rotation.x += .098 * takesItIn - .047 * watches
  kacho.head.rotation.y -= .16 * takesItIn - .23 * watches
  kacho.head.rotation.z -= .028 * watches
  face(kacho, { t: t + handoff + 3.42, look: .09 + .18 * watches,
    details: { brow: .505 - .12 * takesItIn, frown: .24 - .11 * watches, mouthPress: .19, gazeY: -.006 * takesItIn } })
}

function melodyAnswers(t: number, { melody }: Office, mouthAt: MouthAt) {
  if (t < .22) return
  const studies = ease(7.44, 9.48, t)
  const hears = ease(11.35, 14.12, t)
  const takesBreath = arc(t, [16.35, 17.08, 17.36, 17.84])
  const resolves = ease(16.74, 18.83, t)
  melody.rig.figure.rotation.x += .091 * hears - .071 * resolves
  melody.rig.torso.position.y += .026 * takesBreath
  melody.head.rotation.x += .031 * studies + .094 * hears - .149 * resolves
  melody.head.rotation.y += .43 * studies + .085 * hears
  melody.head.rotation.z -= .050 * studies - .029 * resolves
  face(melody, {
    t: t + handoff + 5.02,
    look: -.51 + .67 * studies,
    mouth: mouthAt('melody'),
    details: {
      brow: .40 + .12 * hears - .135 * resolves,
      frown: .40 - .16 * studies - .12 * resolves,
      mouthPress: .33 - .15 * resolves,
      gazeY: .003 - .007 * hears + .009 * resolves,
      tears: .448 * (1 - .65 * ease(2.85, 17.65, t)),
    },
  })
  const hold = arc(t, [1.13, 2.87, 8.45, 10.51])
  touch(melody, 0, {
    point: v(-1.305, .554, 1.68 - .025 * hold),
    amount: .91 * hold,
    fingers: v(.53 + .16 * hold, -.10 - .52 * hold, -.38),
    palm: v(.33, -.94, .06),
    pole: v(-1.18, .82, 1.78),
    pose: 'book',
  })
}

export function commitmentFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  if (t < 3.5) {
    resolveFrame(t + handoff, camera, stage)
    return
  }
  const kaiser = stage.kaiser.head.getWorldPosition(v())
  const kacho = stage.kacho.head.getWorldPosition(v())
  const melody = stage.melody.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 7.19) {
    const offers = ease(3.53, 7.17, t)
    camera.position.set(.617 + .051 * offers, 1.31 - .032 * offers, .98 - .095 * offers)
    camera.lookAt(kaiser.add(v(.016, -.135 + .026 * offers, -.012)))
    camera.fov = 39 - .8 * offers
  } else if (t < 8) {
    camera.position.set(.38, 1.243, .534)
    camera.lookAt(kacho.add(v(.016, -.081, -.012)))
    camera.fov = 35.5
  } else if (t < 11.5) {
    const listens = ease(8.08, 11.47, t)
    camera.position.set(-.61 - .053 * listens, 1.242, .739 + .035 * listens)
    camera.lookAt(melody.add(v(.019, -.082 + .016 * listens, 0)))
    camera.fov = 36.5 - 2.40 * listens
  } else if (t < 16.5) {
    const waiting = ease(12.23, 16.49, t)
    camera.position.set(-2.10 + .052 * waiting, 1.454 - .067 * waiting, 2.35 + .076 * waiting)
    camera.lookAt(kaiser.lerp(kacho, .27 + .12 * waiting).add(v(-.012, -.135, .03)))
    camera.fov = 54
  } else {
    const chooses = ease(16.50, 19.86, t)
    camera.position.set(-.69 - .035 * chooses, 1.258 - .010 * chooses, .819 + .071 * chooses)
    camera.lookAt(melody.add(v(.019, -.048 + .010 * chooses, .013)))
    camera.fov = 33.7 - 1.40 * chooses
  }
  camera.updateProjectionMatrix()
}

export function poseJusticeCommitment(t: number, stage: Office, mouthAt: MouthAt) {
  poseJusticeResolve(handoff + t, stage, mouthAt)
  kaiserAsks(t, stage, mouthAt)
  kachoRegisters(t, stage)
  melodyAnswers(t, stage, mouthAt)
}

export function justiceCommitment(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = room1010Set()
  return (t: number, mouthAt: MouthAt) => {
    poseJusticeCommitment(t, stage, mouthAt)
    commitmentFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
