import * as THREE from 'three'
import { ease, face } from './cast'
import { assentFrame, poseJusticeAssent } from './justiceAssent'
import { fps } from './justiceGettyScore.json'
import { invitationsStage } from './justiceInvitations'
import { arc, type MouthAt } from './passage'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const handoff = 20 - 1 / fps
const quiet: MouthAt = () => undefined
type Office = ReturnType<typeof invitationsStage>

export function poseGetty(t: number, stage: Office, mouthAt: MouthAt) {
  poseJusticeAssent(handoff + t, stage, quiet)
  if (t === 0) return
  const { kaiser, melody, kacho } = stage

  const acknowledges = arc(t, [0.29, 0.58, 0.8, 1.42])
  const checksNotes = arc(t, [2.83, 3.37, 4.22, 5.32])
  kaiser.head.rotation.x += 0.056 * acknowledges + 0.177 * checksNotes
  kaiser.head.rotation.y += 0.11 * checksNotes
  face(kaiser, {
    t: t + 3 * handoff + 2.17,
    look: -0.26 + 0.19 * checksNotes,
    mouth: mouthAt('kaiser'),
    details: {
      brow: 0.322 + 0.048 * checksNotes,
      mouthPress: 0.163,
      gazeY: 0.005 - 0.023 * checksNotes,
    },
  })

  const considers = arc(t, [7.81, 8.98, 11.18, 12.31])
  melody.head.rotation.x += 0.057 * considers
  melody.head.rotation.z -= 0.027 * considers
  face(melody, {
    t: t + 3 * handoff + 5.02,
    look: 0.56 - 0.39 * considers,
    details: {
      brow: 0.515 + 0.174 * considers,
      frown: 0.25 + 0.087 * considers,
      mouthPress: 0.145 + 0.14 * considers,
      eye: 0.98 - 0.06 * considers,
      gazeY: 0.006 - 0.015 * considers,
    },
  })

  const leans = ease(11.79, 13.52, t)
  const thought = ease(15.68, 18.2, t)
  kacho.rig.figure.rotation.x += 0.083 * leans - 0.034 * thought
  kacho.head.rotation.x += -0.068 * leans + 0.151 * thought
  kacho.head.rotation.y += 0.11 * leans - 0.16 * thought
  kacho.head.rotation.z -= 0.033 * thought
  face(kacho, {
    t: t + 3 * handoff + 3.42,
    look: -0.3 + 0.28 * leans - 0.19 * thought,
    mouth: mouthAt('kacho'),
    details: {
      brow: 0.45 - 0.059 * leans + 0.166 * thought,
      frown: 0.135 + 0.26 * thought,
      mouthPress: 0.19 - 0.059 * leans + 0.16 * thought,
      gazeY: 0.004 - 0.006 * thought,
    },
  })
}

export function gettyFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  if (t < 3) {
    assentFrame(handoff + t, camera, stage)
    return
  }
  camera.up.set(0, 1, 0)
  if (t < 8) {
    const explains = ease(3, 7.95, t)
    camera.position.set(-0.618 + 0.069 * explains, 1.37 - 0.037 * explains, 0.912)
    camera.lookAt(
      stage.kaiser.head.getWorldPosition(v()).add(v(0.012, -0.123 + 0.028 * explains, -0.009)),
    )
    camera.fov = 43.2 - 1.5 * explains
  } else if (t < 12) {
    camera.position.set(-0.788, 1.293, 0.763)
    camera.lookAt(stage.melody.head.getWorldPosition(v()).add(v(0.019, -0.022, 0.007)))
    camera.fov = 32.1
  } else {
    const push = ease(12, 19.85, t)
    camera.position.set(0.723 + 0.049 * push, 1.272 - 0.026 * push, 0.589 + 0.093 * push)
    camera.lookAt(
      stage.kacho.head.getWorldPosition(v()).add(v(0.017, -0.073 + 0.038 * push, 0.009)),
    )
    camera.fov = 40 - 3 * push
  }
  camera.updateProjectionMatrix()
}

export function justiceGetty(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = invitationsStage()
  return (t: number, mouthAt: MouthAt) => {
    poseGetty(t, stage, mouthAt)
    gettyFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
