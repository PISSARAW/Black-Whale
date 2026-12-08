import * as THREE from 'three'
import { ease, face, performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc, progress, walk, type MouthAt } from '../passage'
import {
  hearingRoom,
  justiceDeck,
  justiceHall,
  officeRoom,
  practical,
  sister,
  spoken,
  type Speech,
  type SpeechAt,
} from './secondWaveJustice'

export const duration = 15
const lines: Speech[] = [
  ['kaiser', 4.25, 9.683],
  ['kacho', 10.28, 12.428],
  ['kaiser', 14.28, 15],
]
const doorway = v(14, 1.16, -3)
const path = new THREE.CurvePath<THREE.Vector3>()
const doorPath = [v(-0.54, 0, -3.85), v(-0.51, 0, -2.17), v(13.94, 0, -2.14), v(14.05, 0, -3.55)]
doorPath.slice(1).forEach((point, i) => path.add(new THREE.LineCurve3(doorPath[i]!, point)))
const lensTrack = new THREE.CatmullRomCurve3([
  v(1.08, 1.56, -5.41),
  v(2.4, 1.49, -4.69),
  v(5.38, 1.43, -4.42),
  v(8.44, 1.42, -4.39),
  v(12.65, 1.39, -5.02),
])

function onFoot(t: number, kacho: ReturnType<typeof sister>, mouth: MouthAt) {
  kacho.update(t + 5.23)
  const travel = progress(t, [2.1, 14.28, 0.33])
  const target = path.getPoint(Math.min(1, travel + 0.01))
  kacho.root.position.copy(path.getPoint(travel))
  const toward = target.sub(kacho.root.position)
  const turn = ease(1.67, 2.61, t)
  kacho.root.rotation.y = THREE.MathUtils.lerp(
    -0.68,
    Math.atan2(toward.x, toward.z || -0.00001),
    turn,
  )
  walk(kacho, path.getLength() * travel, arc(t, [2.09, 2.41, 13.93, 14.29]))
  kacho.head.rotation.y += 0.27 * arc(t, [13, 13.75, 14.12, 14.88])
  face(kacho, { t, mouth: mouth('kacho'), details: { brow: 0.62, mouthPress: 0.21 } })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, clear } = justiceDeck([officeRoom, justiceHall, hearingRoom], v())
  clear(officeRoom)
  clear(hearingRoom)
  const kacho = sister('kacho', [-0.54, 0, -3.85])
  const kaiser = performer({ id: 'kaiser', position: [-1.49, 0, -4.83], heading: 0.67 })
  const melody = performer({ id: 'melody', position: [12.77, 0, -3.92], heading: -1.09 })
  scene.add(kacho.root, kaiser.root, melody.root)
  practical(scene, { at: v(-0.96, 2.46, -4.76), color: 0xffdab0, intensity: 12 })
  practical(scene, { at: v(5.07, 2.87, -2.19), color: 0xa8b6db, intensity: 6.5 })
  practical(scene, { at: v(14.7, 2.46, -2.19), color: 0xc5d7ef, intensity: 10 })
  practical(scene, { at: v(12.13, 2.2, -4.37), color: 0xf8d7a9, intensity: 10.4 })
  return (t: number, speechAt?: SpeechAt) => {
    const mouth = speechAt?.(t) ?? spoken(t, lines)
    onFoot(t, kacho, mouth)
    kaiser.update(t + 32.26)
    face(kaiser, { t: t + 0.25, mouth: mouth('kaiser'), details: { brow: 0.47, mouthPress: 0.14 } })
    melody.update(t + 8.41)
    const listens = armLook(t, melody)
    const seeks = ease(11.38, 13.48, t)
    camera.near = 0.024
    if (t < 2.74) {
      const at = lensTrack.getPoint(t / duration)
      const reach = ease(1.21, 4.05, t)
      const aim = v(-0.91, 1.35, -3.98).lerp(at.clone().add(v(2.2, 0.02, 0.07)), reach)
      frame(camera, { at, look: aim, fov: 43 })
    } else if (t < 4.05) {
      const mark = kacho.head.getWorldPosition(v())
      frame(camera, { at: v(mark.x + 1.44, 1.58, -2.68), look: mark.add(v(0, -0.19, 0)), fov: 55 })
    } else if (t < 9.75) {
      const eyes = kaiser.head.getWorldPosition(v())
      const drift = ease(4.05, 9.75, t)
      frame(camera, {
        at: eyes.clone().add(v(1.37 - 0.17 * drift, 0.04, 1.05)),
        look: eyes.clone().add(v(0.01, -0.15, 0)),
        fov: 38,
      })
    } else {
      const at = v(11.4, 1.46, -4.98).lerp(v(12.65, 1.39, -5.02), ease(9.75, 14.35, t))
      frame(camera, { at, look: doorway.clone().lerp(listens, 0.19 * seeks), fov: 49 })
    }
    renderer.render(scene, camera)
  }
}

function armLook(t: number, melody: ReturnType<typeof performer>) {
  const search = ease(11.42, 13.23, t)
  const notices = ease(13.07, 14.25, t)
  melody.root.rotation.y = -1.06 + 1.49 * notices
  melody.head.rotation.y += 0.68 * search * (1 - 0.47 * notices)
  melody.head.rotation.x -= 0.11 * search
  face(melody, {
    t,
    look: 0.36 * search,
    details: { brow: 0.58 - 0.17 * notices, mouthPress: 0.21 },
  })
  return melody.head.getWorldPosition(v())
}
