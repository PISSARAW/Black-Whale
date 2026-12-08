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
  if (t < 0.16) return
  const looksAcross = ease(0.28, 1.88, t)
  const looksBack = ease(3.22, 4.59, t)
  const listens = ease(8.92, 12.17, t)
  const counters = arc(t, [11.8, 12.54, 14.87, 16.56])
  const waits = ease(17.84, 19.91, t)
  kaiser.head.rotation.x +=
    -0.066 * looksAcross + 0.033 * looksBack + 0.051 * counters - 0.028 * waits
  kaiser.head.rotation.y += 0.78 * looksAcross - 0.8 * looksBack + 0.83 * listens - 0.71 * waits
  kaiser.head.rotation.z += 0.038 * looksBack - 0.032 * counters
  kaiser.rig.figure.rotation.x += 0.059 * counters - 0.042 * waits
  face(kaiser, {
    t: t + handoff + 2.17,
    look: -0.19 + 0.35 * listens,
    mouth: mouthAt('kaiser'),
    details: { brow: 0.29 + 0.11 * counters, mouthPress: 0.13, gazeY: -0.004 },
  })
  const brushes = arc(t, [12.12, 12.75, 13.18, 14.02])
  touch(kaiser, 0, {
    point: v(-0.251 - 0.068 * brushes, 0.811 + 0.014 * brushes, -0.321 + 0.051 * brushes),
    amount: 0.96 * brushes,
    fingers: v(0.16, -0.12 + 0.08 * brushes, 0.99),
    palm: v(0.06, -0.98, -0.12),
    pole: v(-0.44, 0.92, -0.58),
    pose: 'relaxed',
  })
}

function kachoCalculates(t: number, { kacho }: Office, mouthAt: MouthAt) {
  if (t < 1) return
  const restsOnMelody = arc(t, [7.65, 8.43, 9.44, 10.54])
  const plain = ease(8.52, 10.81, t)
  const follows = arc(t, [11.54, 12.58, 15.49, 17.34])
  kacho.head.rotation.y += 0.29 * restsOnMelody - 0.29 * plain - 0.1 * follows
  kacho.head.rotation.x -= 0.051 * plain
  kacho.head.rotation.z += 0.065 * restsOnMelody - 0.038 * follows
  kacho.rig.figure.rotation.x += 0.075 * plain
  face(kacho, {
    t: t + handoff + 3.42,
    mouth: mouthAt('kacho'),
    look: 0.25 * restsOnMelody - 0.3 * follows,
    details: {
      brow: 0.48 - 0.105 * plain + 0.075 * follows,
      frown: 0.13 + 0.05 * follows,
      mouthPress: 0.18 + 0.041 * plain,
    },
  })
}

function melodyObjects(t: number, { melody }: Office, mouthAt: MouthAt) {
  if (t < 1.5) return
  const hears = ease(3.64, 6.24, t)
  const glancesDown = ease(6.14, 8.2, t)
  const takesBreath = arc(t, [16.13, 16.66, 16.98, 17.39])
  const looksUp = ease(16.2, 17.23, t)
  const resolves = ease(18.06, 19.46, t)
  melody.rig.figure.rotation.x += 0.059 * hears - 0.067 * looksUp
  melody.rig.torso.position.y += 0.02 * takesBreath
  melody.head.rotation.x += 0.205 * glancesDown - 0.245 * looksUp + 0.021 * resolves
  melody.head.rotation.y += 0.096 * glancesDown - 0.105 * looksUp
  melody.head.rotation.z -= 0.043 * hears
  face(melody, {
    t: t + handoff + 5.02,
    look: 0.42 - 0.32 * glancesDown + 0.28 * looksUp,
    mouth: mouthAt('melody'),
    details: {
      brow: 0.57 + 0.105 * hears - 0.24 * looksUp,
      frown: 0.25 + 0.13 * hears - 0.16 * resolves,
      mouthPress: 0.17 + 0.17 * hears - 0.2 * looksUp,
      gazeY: 0.006 - 0.012 * glancesDown + 0.009 * looksUp,
      tears: 0.069 * (1 - 0.62 * hears),
    },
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
    camera.position.set(-0.578 - 0.078 * listens, 1.263 - 0.043 * listens, 0.754 + 0.044 * listens)
    camera.lookAt(melody.add(v(0.019, -0.087 + 0.029 * listens, 0.009)))
    camera.fov = 37 - 1.7 * listens
  } else if (t < 12) {
    const waits = ease(8.53, 11.89, t)
    camera.position.set(0.681 + 0.035 * waits, 1.302 - 0.073 * waits, 0.567 + 0.054 * waits)
    camera.lookAt(kacho.add(v(0.017, -0.121 + 0.032 * waits, 0.009)))
    camera.fov = 37
  } else if (t < 16.5) {
    const counters = ease(12.03, 16.46, t)
    camera.position.set(-2.02 + 0.064 * counters, 1.515 - 0.042 * counters, 0.29 + 0.16 * counters)
    camera.lookAt(kaiser.lerp(kacho, 0.5 + 0.02 * counters).add(v(0.009, -0.135, 0.025)))
    camera.fov = 54
  } else {
    const settles = ease(16.56, 19.92, t)
    camera.position.set(-0.733 - 0.049 * settles, 1.249 + 0.025 * settles, 0.812 + 0.069 * settles)
    camera.lookAt(melody.add(v(0.008, -0.045 + 0.01 * settles, 0.01)))
    camera.fov = 36.2 - 0.9 * settles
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
