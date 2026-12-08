import * as THREE from 'three'
import { ease, face } from '../cast'
import { arc } from '../passage'
import { bookHand, frame, hallStage, playHall, v, wineGlass, type Hall } from './banquetActingStage'

export const duration = 10.5
type Glass = ReturnType<typeof wineGlass>
const table = v(-2.345, 2.078, -22.65)
const chair = 2.71
const latch = 5.38

function listen(t: number, { nasubi }: Hall) {
  const chairNoise = arc(t, [chair, chair + 0.23, chair + 0.39, chair + 0.84])
  const follows = arc(t, [3.3, 3.95, 5.22, 5.76])
  const looksDown = arc(t, [latch + 0.19, latch + 0.78, 7.89, 8.65])
  const chooses = ease(8.12, 9.48, t)
  nasubi.rig.figure.rotation.x += 0.055 * looksDown - 0.036 * chooses
  nasubi.head.rotation.y += 0.244 * follows - 0.452 * looksDown
  nasubi.head.rotation.x += -0.042 + 0.112 * looksDown - 0.061 * chooses
  nasubi.head.rotation.z -= 0.031 * chairNoise + 0.037 * looksDown
  face(nasubi, {
    t: 26.38 + t,
    look: 0.12 + 0.7 * follows - 0.83 * looksDown,
    details: {
      eye: 0.76 + 0.19 * chairNoise - 0.19 * looksDown + 0.16 * chooses,
      gazeY: 0.005 - 0.014 * looksDown,
      brow: 0.14 + 0.23 * chairNoise + 0.23 * follows + 0.11 * looksDown,
      mouthPress: 0.12 + 0.19 * follows + 0.11 * looksDown,
    },
  })
}

function glassAct(t: number, glass: Glass, { nasubi }: Hall) {
  const ring = Math.max(0, t - latch)
  const tremor = Math.sin(ring * 67) * Math.exp(-7.2 * ring)
  const lift = arc(t, [6.02, 6.88, 7.38, 8.39])
  const grip = arc(t, [5.88, 6.63, 8.39, 8.94])
  glass.root.position.copy(table).add(v(0.33 * lift + 0.0024 * tremor, 0.25 * lift, -0.18 * lift))
  glass.root.rotation.set(0.023 * tremor + 0.115 * lift, 0.16 * lift, -0.08 * lift + 0.016 * tremor)
  glass.fill.rotation.set(0.025 * lift, 0, -0.033 * lift + 0.06 * tremor)
  const rim = glass.rim.material as THREE.MeshStandardMaterial
  rim.emissive.setHex(0xffc480)
  rim.emissiveIntensity = 0.11 + 0.12 * lift + 0.045 * Math.abs(tremor)
  bookHand(nasubi, 0, {
    at: glass.root.localToWorld(v(0.045, 0.069, 0.028)),
    amount: grip * 0.97,
    yaw: -0.97,
  })
}

export function build(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const stage = hallStage()
  const camera = source.clone()
  const glass = wineGlass()
  stage.twins.kacho.root.visible = false
  stage.twins.fugetsu.root.visible = false
  stage.keeney.root.visible = false
  const glow = new THREE.PointLight(0xffbc83, 8.0, 4.2, 1.55)
  glow.position.set(-2.9, 2.95, -21.87)
  stage.scene.add(glass.root, glow)
  frame(camera, { at: v(-3.99, 3.12, -20.45), aim: v(-1.19, 2.41, -22.73), fov: 37 })
  return (t: number) => {
    playHall(t, stage)
    listen(t, stage)
    glassAct(t, glass, stage)
    renderer.render(stage.scene, camera)
  }
}
