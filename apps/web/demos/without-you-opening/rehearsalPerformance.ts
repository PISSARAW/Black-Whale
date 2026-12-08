import * as THREE from 'three'
import { ease, face } from './cast'
import { arc, type MouthAt } from './passage'
import { poseRehearsal, rehearsalFrame, rehearsalStage, type RehearsalStage } from './rehearsal'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function dialogue(t: number, { melody, seiko, kaiser }: RehearsalStage, mouthAt: MouthAt) {
  const kaiserLift = arc(t, [6.32, 6.85, 8.07, 9.42])
  const kaiserListens = arc(t, [8.64, 9.63, 11.1, 12.78])
  kaiser.head.rotation.x -= 0.087 * kaiserLift
  kaiser.head.rotation.y -= 0.126 * kaiserListens
  kaiser.head.rotation.z -= 0.046 * kaiserLift - 0.039 * kaiserListens
  kaiser.rig.figure.rotation.z += 0.038 * kaiserLift - 0.025 * kaiserListens
  face(kaiser, {
    t: t + 21.02,
    mouth: mouthAt('kaiser'),
    look: -0.36 * kaiserListens,
    smile: 0.15 * kaiserLift,
    details: { brow: 0.12 + 0.21 * kaiserLift, mouthPress: 0.08 },
  })
  const seikoNod = arc(t, [9.74, 10.19, 10.34, 10.72])
  const seikoSmile = arc(t, [8.35, 9.85, 11.88, 13.48])
  const seikoAsks = arc(t, [11.03, 11.65, 12.3, 12.87])
  seiko.head.rotation.x += 0.105 * seikoNod
  seiko.head.rotation.y -= 0.083 * seikoSmile - 0.066 * seikoAsks
  seiko.rig.figure.rotation.x += 0.072 * seikoAsks
  face(seiko, {
    t: t + 21.44,
    mouth: mouthAt('seiko'),
    look: 0.25 * seikoAsks,
    smile: 0.26 * seikoSmile,
    details: { brow: 0.14 + 0.14 * seikoSmile, mouthPress: 0.07 },
  })
  if (t < 7.42) return
  const replies = arc(t, [13.27, 13.78, 15.19, 15.89])
  const exchanges = arc(t, [16.4, 17.48, 18.45, 19.83])
  melody.head.rotation.x -= 0.04 * replies
  face(melody, {
    t: t + 20.6,
    mouth: mouthAt('melody'),
    look: -0.16 - 0.41 * exchanges,
    smile: 0.08 * replies + 0.1 * exchanges,
    details: { brow: 0.05 + 0.12 * replies, mouthPress: 0.16 - 0.05 * replies },
  })
}

function performanceFrame(t: number, camera: THREE.PerspectiveCamera, stage: RehearsalStage) {
  if (t < 3.75) {
    rehearsalFrame(20 + t, camera)
    return
  }
  const { kaiser, seiko, melody, kacho } = stage
  camera.up.set(0, 1, 0)
  if (t < 9.75) {
    const drift = ease(3.75, 9.75, t)
    camera.position.set(-7.91 + 0.06 * drift, 1.48, 7.98 + 0.07 * drift)
    camera.lookAt(kaiser.head.getWorldPosition(v()).add(v(0.07, -0.14, 0)))
    camera.fov = 36
  } else if (t < 13.25) {
    const drift = ease(9.75, 13.25, t)
    camera.position.set(-6.62 + 0.065 * drift, 1.49, 7.59)
    camera.lookAt(seiko.head.getWorldPosition(v()).add(v(0.03, -0.085, 0)))
    camera.fov = 34
  } else if (t < 16.75) {
    const drift = ease(13.25, 16.75, t)
    camera.position.set(-7.31 + 0.07 * drift, 1.42, 9.26 - 0.06 * drift)
    const centre = melody.head.getWorldPosition(v()).lerp(kacho.head.getWorldPosition(v()), 0.38)
    camera.lookAt(centre.add(v(0, -0.16, 0)))
    camera.fov = 55
  } else {
    const drift = ease(16.75, 20, t)
    camera.position.set(-7.62 + 0.06 * drift, 1.4, 9.26 - 0.02 * drift)
    camera.lookAt(v(-7.98, 1.23, 7.45))
    camera.fov = 55
  }
  camera.updateProjectionMatrix()
}

export function rehearsalPerformance(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
) {
  const stage = rehearsalStage()
  return (t: number, mouthAt: MouthAt) => {
    poseRehearsal(t + 20, stage)
    if (t >= 3.75) dialogue(t, stage, mouthAt)
    performanceFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
