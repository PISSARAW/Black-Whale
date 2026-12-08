import * as THREE from 'three'
import { ease } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { routeMusicHall } from './routeMusicHall'
import score from './routeMusicScore.json'

const cue = score['le-monde-derriere-les-bouchons']
export const duration = cue.duration
const timing = { start: 4.14, stop: 12.9, hearing: { seal: cue.seal, contact: cue.touch } }

function earTrack(
  t: number,
  camera: THREE.PerspectiveCamera,
  hall: ReturnType<typeof routeMusicHall>,
) {
  const who = hall.stage.banquet.twins.fugetsu
  const head = who.head.getWorldPosition(v())
  const paths = ease(4.43, 7.55, t)
  const feels = arc(t, [cue.touch - 0.9, cue.touch, cue.touch + 0.45, cue.touch + 1.2])
  const seal = arc(t, [cue.seal - 0.88, cue.seal, cue.seal + 0.22, cue.seal + 1.11])
  const leave = ease(10.6, duration, t)
  const at = head
    .clone()
    .add(
      v(
        0.37 + 0.48 * paths + 0.24 * feels + 0.28 * leave,
        -0.01 - 0.055 * paths - 0.07 * feels - 0.06 * leave,
        0.92 - 1.55 * paths - 0.19 * seal - 0.14 * leave,
      ),
    )
  at.x = Math.min(at.x, 12.79)
  const look = head
    .clone()
    .add(v(0.019 + 0.25 * feels, -0.067 - 0.176 * feels - 0.08 * leave, 0.061 * feels))
  frame(camera, { at, look, fov: 39 + 15 * feels + 5 * leave })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const hall = routeMusicHall()
  for (const plug of [...hall.stage.plugs.fugetsu, ...hall.stage.plugs.kacho]) {
    plug.position.x = Math.sign(plug.position.x) * 0.177
    plug.position.y -= 0.008
    plug.scale.multiplyScalar(0.87)
  }
  const threshold = new THREE.PointLight(0xf8bf90, 0, 2.8, 1.83)
  threshold.position.set(9.15, 1.92, -15.06)
  hall.scene.add(threshold)
  return (t: number) => {
    hall.pose(t, t + cue.offset, timing)
    threshold.intensity =
      1.8 + 5.1 * arc(t, [cue.crossing - 0.9, cue.crossing + 0.25, cue.touch, cue.touch + 1.47])
    earTrack(t, camera, hall)
    renderer.render(hall.scene, camera)
  }
}
