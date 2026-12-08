import * as THREE from 'three'
import { ease } from './cast'
import { adrift, cabinAdrift, cabinAfterEscape, driftFrame } from './driftingPod'
import { bedsideEpilogue, epilogueRoom } from './epilogueRoom'
import { frame, v } from './escapeCamera'
import { overcastNight } from './adriftSky'
import { cutToSea, revealKacho } from './withoutYouScore.json'

export function finalKacho(
  camera: THREE.PerspectiveCamera,
  stage: ReturnType<typeof cabinAdrift>,
  t: number,
) {
  const light = ease(0, 1.3, t)
  cabinAfterEscape(0.5 + 1.65 * light, camera, stage)
  const head = stage.kacho.head.getWorldPosition(v())
  const wide = ease(0.4, 4.1, t)
  frame(camera, {
    at: [0.83 - 0.24 * wide, 1.08 - 0.03 * wide, -0.86 + 0.16 * wide],
    look: head.lerp(stage.kacho.root.position, 0.33 + 0.07 * wide).add(v(-0.17, 0, -0.04)),
    fov: 48 + 4 * wide,
  })
  const hush = 1 - 0.81 * ease(6.84, 8.61, t)
  stage.reflected.intensity *= hush
  for (const { material } of stage.colours) {
    material.color.multiply(new THREE.Color(0xb0cee8)).multiplyScalar(0.55 + 0.45 * hush)
  }
}

export function withoutYou(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const sea = adrift()
  const sky = overcastNight()
  sea.skyDome.material = sky
  const boat = cabinAdrift()
  const room = epilogueRoom()
  return (t: number) => {
    if (t < cutToSea) {
      bedsideEpilogue(15 + t * 0.495, camera, room)
      renderer.render(room.scene, camera)
    } else if (t < revealKacho) {
      const time = t - cutToSea
      driftFrame(time, camera, sea)
      sky.uniforms.uTime!.value = time
      camera.position.set(-7.6 + 0.42 * time, 3.9 + 0.07 * time, 24.6)
      camera.lookAt(-0.23, 1.71, -0.49)
      camera.fov = 49
      camera.updateProjectionMatrix()
      sea.skyDome.position.copy(camera.position)
      renderer.render(sea.scene, camera)
    } else {
      finalKacho(camera, boat, t - revealKacho)
      renderer.render(boat.cabin.scene, camera)
    }
  }
}
