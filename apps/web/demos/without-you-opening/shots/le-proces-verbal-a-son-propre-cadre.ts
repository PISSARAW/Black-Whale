import * as THREE from 'three'
import { ease } from '../cast'
import { frame, v } from '../escapeCamera'
import { poseJusticeHearing } from '../justiceHearing'
import { justiceInterviewSet } from '../justiceInterviewSet'
import { arc } from '../passage'
import { touch } from '../wormMotion'
import { cube, practical, spoken, type Speech, type SpeechAt } from './secondWaveJustice'

export const duration = 17
const lines: Speech[] = [
  ['melody', 0.535, 2.619],
  ['kaiser', 4.245, 6.542],
  ['kaiser', 8.505, 11.442],
  ['melody', 12.955, 15.167],
  ['kaiser', 15.255, 16.87],
]

function proceedingsCamera(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const picture = new THREE.WebGLRenderTarget(355, 222, { type: THREE.HalfFloatType })
  const view = new THREE.PerspectiveCamera(31, 355 / 222, 0.023, 20)
  frame(view, { at: v(-0.57, 1.35, -1.44), look: v(0.02, 1.055, 0.86), fov: 30 })
  const housing = cube([0.24, 0.14, 0.15], 0x222832, v(-0.69, 1.7, -1.54))
  housing.lookAt(0.02, 1.055, 0.86)
  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(0.035, 20),
    new THREE.MeshBasicMaterial({ color: 0x172034 }),
  )
  glass.position.z = 0.078
  housing.add(glass)
  const monitor = new THREE.Group()
  monitor.position.set(-0.7, 1.041, -0.43)
  monitor.rotation.set(-0.14, -2.67, 0.02)
  const border = cube([0.354, 0.238, 0.05], 0x33363e)
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.324, 0.202),
    new THREE.MeshBasicMaterial({ map: picture.texture }),
  )
  screen.position.z = 0.026
  monitor.add(border, screen, cube([0.084, 0.13, 0.065], 0x282e38, v(0, -0.167, 0.002)))
  scene.add(housing, monitor)
  return () => {
    const saved = renderer.getRenderTarget()
    monitor.visible = false
    renderer.setRenderTarget(picture)
    renderer.render(scene, view)
    renderer.setRenderTarget(saved)
    monitor.visible = true
  }
}

function below(t: number, stage: ReturnType<typeof justiceInterviewSet>) {
  const follows = ease(6.42, 12.955, t)
  const tight = arc(t, [12.91, 13.15, 15.1, 16.88])
  const point = v(-0.41 + 0.19 * follows, 0.726 - 0.006 * tight, 0.509)
  touch(stage.melody, 1, {
    point,
    amount: 0.97,
    fingers: v(0.64, -0.1 - 0.13 * tight, -0.3),
    palm: v(0.1, -0.68, 0.71),
    pole: v(-0.4, 0.83, 0.65),
    pose: 'point',
  })
  const pin = arc(t, [12.3, 12.95, 15.17, 16.51])
  stage.melody.rig.torso.position.y -= 0.005 * pin
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = justiceInterviewSet()
  const { scene } = stage
  const record = proceedingsCamera(scene, renderer)
  practical(scene, { at: v(-1.88, 1.18, 0.64), color: 0xd3b78a, intensity: 2.9, distance: 3.2 })
  const groove = cube([0.53, 0.006, 0.013], 0x372827, v(-0.265, 0.727, 0.512))
  scene.add(groove)
  return (t: number, speechAt?: SpeechAt) => {
    poseJusticeHearing(t + 2.375, stage, speechAt?.(t) ?? spoken(t, lines))
    below(t, stage)
    record()
    const depart = ease(1.98, 12.92, t)
    const settle = ease(10.5, 13.21, t)
    frame(camera, {
      at: v(
        -0.56 - 0.93 * depart + 0.47 * settle,
        1.35 - 0.33 * depart,
        -1.42 + 1.48 * depart + 0.5 * settle,
      ),
      look: v(0.018 - 0.1 * settle, 1.061 - 0.117 * depart, 0.8 - 0.14 * depart),
      fov: 30 + 13 * depart,
    })
    renderer.render(scene, camera)
  }
}
