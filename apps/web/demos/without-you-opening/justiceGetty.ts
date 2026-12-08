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

  const acknowledges = arc(t, [.29, .58, .8, 1.42])
  const checksNotes = arc(t, [2.83, 3.37, 4.22, 5.32])
  kaiser.head.rotation.x += .056 * acknowledges + .177 * checksNotes
  kaiser.head.rotation.y += .11 * checksNotes
  face(kaiser, { t: t + 3 * handoff + 2.17, look: -.26 + .19 * checksNotes, mouth: mouthAt('kaiser'),
    details: { brow: .322 + .048 * checksNotes, mouthPress: .163, gazeY: .005 - .023 * checksNotes } })

  const considers = arc(t, [7.81, 8.98, 11.18, 12.31])
  melody.head.rotation.x += .057 * considers
  melody.head.rotation.z -= .027 * considers
  face(melody, { t: t + 3 * handoff + 5.02, look: .56 - .39 * considers,
    details: { brow: .515 + .174 * considers, frown: .25 + .087 * considers,
      mouthPress: .145 + .14 * considers, eye: .98 - .06 * considers, gazeY: .006 - .015 * considers } })

  const leans = ease(11.79, 13.52, t)
  const thought = ease(15.68, 18.20, t)
  kacho.rig.figure.rotation.x += .083 * leans - .034 * thought
  kacho.head.rotation.x += -.068 * leans + .151 * thought
  kacho.head.rotation.y += .11 * leans - .16 * thought
  kacho.head.rotation.z -= .033 * thought
  face(kacho, { t: t + 3 * handoff + 3.42, look: -.30 + .28 * leans - .19 * thought, mouth: mouthAt('kacho'),
    details: { brow: .45 - .059 * leans + .166 * thought, frown: .135 + .26 * thought,
      mouthPress: .19 - .059 * leans + .16 * thought, gazeY: .004 - .006 * thought } })
}

export function gettyFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  if (t < 3) {
    assentFrame(handoff + t, camera, stage)
    return
  }
  camera.up.set(0, 1, 0)
  if (t < 8) {
    const explains = ease(3, 7.95, t)
    camera.position.set(-.618 + .069 * explains, 1.37 - .037 * explains, .912)
    camera.lookAt(stage.kaiser.head.getWorldPosition(v()).add(v(.012, -.123 + .028 * explains, -.009)))
    camera.fov = 43.2 - 1.5 * explains
  } else if (t < 12) {
    camera.position.set(-.788, 1.293, .763)
    camera.lookAt(stage.melody.head.getWorldPosition(v()).add(v(.019, -.022, .007)))
    camera.fov = 32.1
  } else {
    const push = ease(12, 19.85, t)
    camera.position.set(.723 + .049 * push, 1.272 - .026 * push, .589 + .093 * push)
    camera.lookAt(stage.kacho.head.getWorldPosition(v()).add(v(.017, -.073 + .038 * push, .009)))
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
