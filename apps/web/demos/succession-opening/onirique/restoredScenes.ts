import * as T from 'three'
import { escapeAtSeaStage } from '../../without-you-opening/escapeAtSea'
import { ease, framed } from './sets'

export function capsuleAtSea() {
  const { scene, boat, water } = escapeAtSeaStage(false)
  boat.rotation.y = -0.24
  const glimmer = new T.Mesh(
    new T.SphereGeometry(0.31, 16, 12),
    new T.MeshBasicMaterial({ color: 0xbacbe4, toneMapped: false }),
  )
  glimmer.position.set(6, 4.35, -25)
  scene.add(glimmer)
  return framed(
    scene,
    {
      marks: [
        [-3.4, 1.51, 8.7],
        [-2.65, 1.25, 7.27],
        [-1.78, 1.32, 6.12],
      ],
      aims: [
        [0.41, 0.03, 0],
        [0.22, 0.31, -0.02],
        [0.64, 0.52, -0.04],
      ],
      lens: 34,
    },
    (t) => {
      const forward = ease(t, 0, 0.92)
      water.clock.value = 0.37 + 0.83 * t
      boat.position.set(
        -0.37 + 0.93 * forward,
        -0.57 + 0.2 * Math.sin(t * 4.3),
        -0.1 + 0.23 * forward,
      )
      boat.rotation.z = 0.044 * Math.sin(t * 3.4)
      water.wake.value.set(boat.position.x, boat.position.z)
    },
  )
}
