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
  if (t < 0.12) return
  const settles = ease(0.19, 1.46, t)
  const explains = arc(t, [3.46, 4.21, 6.24, 7.11])
  const turns = ease(10.97, 13.38, t)
  const asks = arc(t, [12.92, 13.61, 15.38, 16.69])
  kaiser.rig.figure.rotation.x += 0.053 * settles - 0.069 * turns
  kaiser.rig.figure.rotation.y -= 0.23 * turns
  kaiser.head.rotation.x -= 0.039 * explains + 0.041 * asks
  kaiser.head.rotation.y += 0.098 * settles - 1.04 * turns
  kaiser.head.rotation.z += 0.037 * turns
  face(kaiser, {
    t: t + handoff + 2.186,
    look: 0.28 - 0.66 * turns,
    mouth: mouthAt('kaiser'),
    details: {
      brow: 0.3 - 0.05 * explains + 0.092 * asks,
      gazeY: -0.006,
      mouthPress: 0.13 - 0.037 * asks,
    },
  })
  touch(kaiser, 1, {
    point: v(0.232 + 0.016 * explains, 0.804 + 0.038 * explains, -0.423 + 0.107 * explains),
    amount: 0.92 * explains,
    fingers: v(-0.18, -0.15 + 0.28 * explains, 0.97),
    palm: v(0.046, -0.89, -0.31 * explains),
    pole: v(0.43, 0.91, -0.63),
    pose: 'relaxed',
  })
}

function kachoRegisters(t: number, { kacho }: Office) {
  if (t < 0.4) return
  const takesItIn = arc(t, [5.57, 7.5, 8.43, 9.53])
  const watches = ease(12.2, 14.16, t)
  kacho.head.rotation.x += 0.098 * takesItIn - 0.047 * watches
  kacho.head.rotation.y -= 0.16 * takesItIn - 0.23 * watches
  kacho.head.rotation.z -= 0.028 * watches
  face(kacho, {
    t: t + handoff + 3.42,
    look: 0.09 + 0.18 * watches,
    details: {
      brow: 0.505 - 0.12 * takesItIn,
      frown: 0.24 - 0.11 * watches,
      mouthPress: 0.19,
      gazeY: -0.006 * takesItIn,
    },
  })
}

function melodyAnswers(t: number, { melody }: Office, mouthAt: MouthAt) {
  if (t < 0.22) return
  const studies = ease(7.44, 9.48, t)
  const hears = ease(11.35, 14.12, t)
  const takesBreath = arc(t, [16.35, 17.08, 17.36, 17.84])
  const resolves = ease(16.74, 18.83, t)
  melody.rig.figure.rotation.x += 0.091 * hears - 0.071 * resolves
  melody.rig.torso.position.y += 0.026 * takesBreath
  melody.head.rotation.x += 0.031 * studies + 0.094 * hears - 0.149 * resolves
  melody.head.rotation.y += 0.43 * studies + 0.085 * hears
  melody.head.rotation.z -= 0.05 * studies - 0.029 * resolves
  face(melody, {
    t: t + handoff + 5.02,
    look: -0.51 + 0.67 * studies,
    mouth: mouthAt('melody'),
    details: {
      brow: 0.4 + 0.12 * hears - 0.135 * resolves,
      frown: 0.4 - 0.16 * studies - 0.12 * resolves,
      mouthPress: 0.33 - 0.15 * resolves,
      gazeY: 0.003 - 0.007 * hears + 0.009 * resolves,
      tears: 0.448 * (1 - 0.65 * ease(2.85, 17.65, t)),
    },
  })
  const hold = arc(t, [1.13, 2.87, 8.45, 10.51])
  touch(melody, 0, {
    point: v(-1.305, 0.554, 1.68 - 0.025 * hold),
    amount: 0.91 * hold,
    fingers: v(0.53 + 0.16 * hold, -0.1 - 0.52 * hold, -0.38),
    palm: v(0.33, -0.94, 0.06),
    pole: v(-1.18, 0.82, 1.78),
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
    camera.position.set(0.617 + 0.051 * offers, 1.31 - 0.032 * offers, 0.98 - 0.095 * offers)
    camera.lookAt(kaiser.add(v(0.016, -0.135 + 0.026 * offers, -0.012)))
    camera.fov = 39 - 0.8 * offers
  } else if (t < 8) {
    camera.position.set(0.38, 1.243, 0.534)
    camera.lookAt(kacho.add(v(0.016, -0.081, -0.012)))
    camera.fov = 35.5
  } else if (t < 11.5) {
    const listens = ease(8.08, 11.47, t)
    camera.position.set(-0.61 - 0.053 * listens, 1.242, 0.739 + 0.035 * listens)
    camera.lookAt(melody.add(v(0.019, -0.082 + 0.016 * listens, 0)))
    camera.fov = 36.5 - 2.4 * listens
  } else if (t < 16.5) {
    const waiting = ease(12.23, 16.49, t)
    camera.position.set(-2.1 + 0.052 * waiting, 1.454 - 0.067 * waiting, 2.35 + 0.076 * waiting)
    camera.lookAt(kaiser.lerp(kacho, 0.27 + 0.12 * waiting).add(v(-0.012, -0.135, 0.03)))
    camera.fov = 54
  } else {
    const chooses = ease(16.5, 19.86, t)
    camera.position.set(-0.69 - 0.035 * chooses, 1.258 - 0.01 * chooses, 0.819 + 0.071 * chooses)
    camera.lookAt(melody.add(v(0.019, -0.048 + 0.01 * chooses, 0.013)))
    camera.fov = 33.7 - 1.4 * chooses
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
