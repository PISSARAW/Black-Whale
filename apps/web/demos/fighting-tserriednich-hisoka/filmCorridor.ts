import * as THREE from 'three'
import { ease, filmActor, pistolInHand } from './actors'
import { mouthAt } from './dialogue'
import { shoulderBag } from './props'
import { point } from './stage'
import { contactShadow, lockStride } from './cinemaContact'

const plaster = new THREE.MeshLambertMaterial({ color: 0x7c7370 })
const wood = new THREE.MeshLambertMaterial({ color: 0x32292c })
const trim = new THREE.MeshLambertMaterial({ color: 0xa28c75 })
const door = new THREE.MeshLambertMaterial({ color: 0x59474b })
const paving = new THREE.MeshLambertMaterial({ color: 0x665f61 })
const sconce = new THREE.MeshBasicMaterial({ color: 0xffd9b1 })
const corridorTrack = { sample: (distance: number) => point(0.05, 0, -0.38 + distance) }

function panel(
  size: [number, number, number],
  at: [number, number, number],
  material: THREE.Material,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
  mesh.position.set(...at)
  return mesh
}

function dressing(scene: THREE.Scene) {
  scene.add(panel([3.24, 0.1, 30], [0, -0.054, 8], paving))
  scene.add(panel([3.24, 0.1, 30], [0, 3.15, 8], plaster))
  scene.add(panel([3.2, 3.15, 0.1], [0, 1.55, -5], wood))
  for (const side of [-1, 1]) {
    scene.add(
      panel([0.12, 3.1, 30], [1.62 * side, 1.55, 8], plaster),
      panel([0.05, 0.11, 30], [1.53 * side, 0.96, 8], trim),
      panel([0.06, 0.42, 30], [1.53 * side, 0.31, 8], wood),
    )
    for (const z of [-3.4, -0.45, 2.5, 5.45, 8.4, 11.35, 14.3]) {
      scene.add(
        panel([0.071, 2.3, 1.25], [1.51 * side, 1.16, z], trim),
        panel([0.078, 2.17, 1.1], [1.49 * side, 1.08, z], door),
        panel([0.18, 0.14, 0.24], [1.45 * side, 1.92, z - 0.93], sconce),
      )
    }
  }
  for (const z of [-2.7, 2.1, 6.9, 11.7]) {
    const light = new THREE.PointLight(0xffdfbb, 7.3, 6.1, 1.64)
    light.position.set(0, 2.89, z)
    scene.add(light, panel([0.66, 0.041, 0.48], [0, 3.06, z], sconce))
  }
}

export function filmCorridor() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x25212a)
  scene.fog = new THREE.FogExp2(0x292126, 0.078)
  scene.add(new THREE.HemisphereLight(0xe6dcdd, 0x4a3c56, 0.83))
  dressing(scene)
  const prince = filmActor('prince-tserriednich', scene, { room: 'emergency-corridor' })
  shoulderBag(prince)
  pistolInHand(prince)
  const shadow = contactShadow(scene, 0.81)
  return (t: number) => {
    const distance = 2.82 * t + 0.31 * t * t
    const z = -0.38 + distance
    prince.root.position.copy(corridorTrack.sample(distance))
    shadow.position.set(0.05, 0.012, z)
    prince.play(t, 'idle', (rig) => {
      const drive = Math.sin((distance * Math.PI) / 0.85)
      rig.figure.rotation.x += 0.22
      rig.figure.rotation.z += 0.039 * drive
      rig.figure.position.y += -0.037 + 0.041 * drive * drive
      rig.head.rotation.x -= 0.18 + 0.042 * drive
      rig.arms[1].rotation.x = -0.32 + 0.17 * drive
      rig.arms[0].rotation.x = -0.44 - 0.43 * drive
      prince.joints.elbows[1].rotation.x = -0.78
      prince.joints.elbows[0].rotation.x = -1.0
    })
    lockStride(prince, distance, { track: corridorTrack, step: 0.85, running: true })
    prince.face(t, { eye: 0.9, smile: 0.79, jaw: mouthAt('escape', t + 8.88, 'laugh') })
    return {
      scene,
      lens:
        t < 0.54
          ? { at: point(1.19, 0.68, 3.2), to: point(-0.16, 0.97, z + 0.3), fov: 53 }
          : {
              at: point(-0.43 + 0.11 * ease(t, 0.53, 1.6), 0.73 + 0.18 * t, z + 4.0),
              to: point(0.05, 1.07, z),
              fov: 47,
            },
      foreseen: false,
      flash: 0,
    }
  }
}
