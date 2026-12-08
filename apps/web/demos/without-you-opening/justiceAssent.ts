import * as THREE from 'three'
import { ease, face } from './cast'
import { fps } from './justiceAssentScore.json'
import { confessionFrame, poseJusticeConfession } from './justiceConfession'
import { invitationsStage } from './justiceInvitations'
import { arc, type MouthAt } from './passage'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const handoff = 20 - 1 / fps
const quiet: MouthAt = () => undefined
type Office = ReturnType<typeof invitationsStage>

export function poseJusticeAssent(t: number, stage: Office, mouthAt: MouthAt) {
  poseJusticeConfession(handoff + t, stage, quiet)
  if (t === 0) return
  const { kaiser, kacho, melody } = stage
  const listens = ease(0.52, 2.23, t)
  const doubt = arc(t, [11.64, 13.22, 15.18, 17.07])
  const nod = arc(t, [16.65, 17.01, 17.21, 17.92])
  const settles = ease(17.07, 18.42, t)
  melody.head.rotation.x += -0.078 * listens + 0.091 * doubt + 0.07 * nod - 0.023 * settles
  melody.head.rotation.z += 0.025 * doubt
  melody.rig.figure.rotation.x += 0.036 * settles
  face(melody, {
    t: t + 2 * handoff + 5.02,
    look: 0.26 + 0.3 * listens - 0.55 * doubt,
    mouth: mouthAt('melody'),
    details: {
      brow: 0.615 + 0.15 * doubt - 0.1 * settles,
      frown: 0.39 - 0.14 * settles,
      mouthPress: 0.285 - 0.14 * settles,
      eye: 0.98 - 0.06 * doubt,
      gazeY: -0.016 + 0.022 * listens - 0.024 * doubt,
      ...(t < 16.5 ? { jaw: 0.02 * (1 - listens) } : {}),
    },
  })

  const straightens = ease(2.61, 3.82, t)
  const meetsHerEyes = ease(6.86, 8.42, t)
  const finishes = ease(9.32, 10.65, t)
  kaiser.rig.figure.rotation.x -= 0.045 * straightens - 0.052 * meetsHerEyes
  kaiser.head.rotation.x -= 0.046 * straightens + 0.037 * meetsHerEyes - 0.034 * finishes
  kaiser.head.rotation.y += 0.09 * meetsHerEyes
  face(kaiser, {
    t: t + 2 * handoff + 2.17,
    look: -0.21 - 0.05 * meetsHerEyes,
    mouth: mouthAt('kaiser'),
    details: {
      brow: 0.29 + 0.073 * straightens - 0.041 * finishes,
      mouthPress: 0.126 + 0.037 * finishes,
      gazeY: -0.004 + 0.009 * meetsHerEyes,
    },
  })

  const checks = arc(t, [7.15, 8.38, 9.46, 10.83])
  kacho.head.rotation.y += 0.15 * checks
  kacho.head.rotation.x -= 0.037 * checks
}

export function assentFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  if (t < 2.5) {
    confessionFrame(handoff + t, camera, stage)
    return
  }
  if (t < 7) {
    const straightens = ease(2.5, 6.97, t)
    camera.position.set(
      -0.554 - 0.045 * straightens,
      1.335 + 0.043 * straightens,
      0.822 + 0.052 * straightens,
    )
    camera.lookAt(stage.kaiser.head.getWorldPosition(v()).add(v(0.012, -0.062, -0.009)))
    camera.fov = 37.7 + 1.2 * straightens
  } else if (t < 11.5) {
    const watches = ease(7, 11.47, t)
    camera.position.set(-2.31 + 0.06 * watches, 1.23 - 0.024 * watches, 2.08 + 0.03 * watches)
    camera.lookAt(0.58 + 0.06 * watches, 1.08, 0.22)
    camera.fov = 47
  } else {
    const weighs = ease(11.5, 16.42, t)
    camera.position.set(-0.746 - 0.054 * weighs, 1.285 + 0.008 * weighs, 0.805 - 0.042 * weighs)
    camera.lookAt(stage.melody.head.getWorldPosition(v()).add(v(0.019, -0.02, 0.007)))
    camera.fov = 32.5 - 0.6 * weighs
  }
  camera.up.set(0, 1, 0)
  camera.updateProjectionMatrix()
}

export function justiceAssent(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = invitationsStage()
  return (t: number, mouthAt: MouthAt) => {
    poseJusticeAssent(t, stage, mouthAt)
    assentFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
