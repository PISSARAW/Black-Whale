import * as THREE from 'three'
import { ease, face, type Performer } from './cast'
import { arc, progress, walk, type MouthAt } from './passage'
import {
  poseCorridor,
  rehearsalCorridorStage,
  type RehearsalCorridorStage,
} from './rehearsalCorridor'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const quiet: MouthAt = () => undefined

function kaiserActs(t: number, who: Performer, mouthAt: MouthAt) {
  const offers = arc(t, [0.35, 1.48, 3.89, 4.58])
  const softens = arc(t, [8.12, 9.14, 12.52, 13.9])
  const nod = arc(t, [12.91, 13.2, 13.36, 13.74])
  const turns = ease(13.16, 14.17, t)
  const leaving = progress(t, [13.44, 20.7, 0.69])
  const travel = 5.05 * leaving
  who.root.position.x += travel
  who.root.position.z -= 0.13 * ease(13.44, 15.24, t)
  who.root.rotation.y -= 0.71 * turns
  who.head.rotation.y -= 0.57 * ease(13.07, 14.11, t)
  who.head.rotation.x += 0.13 * nod - 0.035 * offers
  who.head.rotation.z -= 0.037 * softens
  if (t > 13.44) walk(who, travel + 0.12, ease(13.44, 14.17, t))
  face(who, {
    t: t + 41.11,
    mouth: mouthAt('kaiser'),
    smile: 0.11 * softens,
    details: { brow: 0.27 + 0.09 * offers - 0.15 * turns, mouthPress: 0.04 + 0.04 * turns },
  })
}

function melodyActs(t: number, who: Performer) {
  const considers = arc(t, [4.61, 5.42, 6.98, 8.15])
  const follows = ease(13.39, 16.26, t)
  const listens = ease(14.1, 17.25, t)
  who.head.rotation.y += 0.98 * follows - 0.16 * arc(t, [0.3, 1.0, 12.92, 13.52])
  who.head.rotation.x += 0.098 * considers + 0.087 * listens
  who.rig.torso.position.y -= 0.017 * listens
  who.head.rotation.z -= 0.066 * listens
  face(who, {
    t: t + 43.7,
    look: -0.45 + 0.69 * follows,
    details: {
      brow: 0.13 + 0.32 * listens,
      eye: 1 - 0.18 * listens,
      mouthPress: 0.16 + 0.08 * listens,
      gazeY: 0.009 - 0.005 * follows,
      frown: 0.17 * listens,
    },
  })
}

function cameraMarks(
  t: number,
  camera: THREE.PerspectiveCamera,
  cast: RehearsalCorridorStage['cast'],
) {
  const { melody, kaiser } = cast
  const m = melody.root.position
  const k = kaiser.root.position
  const kaiserHead = kaiser.head.getWorldPosition(v())
  const melodyHead = melody.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 4.75) {
    const drift = ease(0, 4.75, t)
    camera.position.set(k.x + 0.72 - 0.082 * drift, 1.47, k.z - 1.42)
    camera.lookAt(kaiserHead.add(v(0, -0.207, 0.024)))
    camera.fov = 40
  } else if (t < 8) {
    const drift = ease(4.75, 8, t)
    camera.position.set(m.x + 1.97 - 0.09 * drift, 1.48, m.z + 0.42)
    camera.lookAt(melodyHead.lerp(kaiserHead, 0.52).add(v(0, -0.16, 0)))
    camera.fov = 48
  } else if (t < 13.25) {
    const drift = ease(8, 13.25, t)
    camera.position.set(k.x + 0.42 - 0.035 * drift, 1.62, k.z - 1.18)
    camera.lookAt(kaiserHead.add(v(0.028, -0.105, 0)))
    camera.fov = 36
  } else if (t < 16.5) {
    const drift = ease(13.25, 16.5, t)
    camera.position.set(m.x - 0.97 + 0.04 * drift, 1.57, m.z - 0.27)
    camera.lookAt(kaiserHead.add(v(0, -0.22 + 0.02 * drift, -0.16)))
    camera.fov = 56
  } else {
    const drift = ease(16.5, 20, t)
    camera.position.set(m.x + 1.09 - 0.085 * drift, 1.37, m.z + 0.55)
    camera.lookAt(melodyHead.add(v(0, -0.061, -0.045)))
    camera.fov = 38
  }
  camera.updateProjectionMatrix()
}

type HeartbeatView = (
  t: number,
  camera: THREE.PerspectiveCamera,
  stage: RehearsalCorridorStage,
) => void

export function kaiserHeartbeat(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  view?: HeartbeatView,
) {
  const stage = rehearsalCorridorStage()
  const { scene, cast } = stage
  return (t: number, mouthAt: MouthAt) => {
    poseCorridor(t + 20, stage, quiet)
    kaiserActs(t, cast.kaiser, mouthAt)
    melodyActs(t, cast.melody)
    if (view) view(t, camera, stage)
    else cameraMarks(t, camera, cast)
    renderer.render(scene, camera)
  }
}
