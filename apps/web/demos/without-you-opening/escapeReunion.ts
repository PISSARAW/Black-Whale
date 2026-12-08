import * as THREE from 'three'
import { ease } from './cast'
import { passageColours, quietThreshold } from './escapeReturnStaging'
import { poseEscapePush, shotAtSill } from './escapePush'
import { cabinAtSea } from './escapeThreat'
import type { MouthAt } from './passage'
import { poseReunion } from './reunionActing'
import { poseTunnelDoor, reunionTunnel, type ReunionTunnel } from './reunionTunnel'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

export function tunnelFrame(t: number, camera: THREE.PerspectiveCamera, stage: ReunionTunnel) {
  const fugetsu = stage.twins.fugetsu.head.getWorldPosition(v())
  const kacho = stage.twins.kacho.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 8) {
    const settles = ease(5.63, 7.82, t)
    camera.position.set(-.43 + .17 * settles, .53 + .12 * settles, 2.27 + .24 * settles)
    camera.lookAt(.02, .40 + .095 * settles, .71 + .08 * settles)
    camera.fov = 56
  } else if (t < 12) {
    const breath = ease(8.28, 11.93, t)
    camera.position.set(-.48 + .025 * breath, .89, .52 + .15 * breath)
    camera.lookAt(fugetsu.add(v(.012, -.14 + .041 * breath, 0)))
    camera.fov = 44
  } else if (t < 14.38) {
    const reached = ease(12, 13.87, t)
    camera.position.set(.35 - .14 * reached, .58, .91 + .04 * reached)
    camera.lookAt(-.21, .48 + .015 * reached, .015)
    camera.fov = 34
  } else if (t < 15) {
    camera.position.set(-.38, .87, .53)
    camera.lookAt(fugetsu.add(v(-.01, -.038, .014)))
    camera.fov = 37
  } else {
    const drawsNear = ease(15.2, 18.74, t)
    camera.position.set(.56 + .25 * drawsNear, .78 + .10 * drawsNear, 2.23 - .53 * drawsNear)
    camera.lookAt(kacho.lerp(fugetsu, .28 + .24 * drawsNear).add(v(.01, -.16 - .095 * drawsNear, -.02)))
    camera.fov = 55 + 6 * drawsNear
  }
  camera.updateProjectionMatrix()
}

export function escapeReunion(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const boat = cabinAtSea(true)
  const tunnel = reunionTunnel()
  const colour = passageColours(tunnel)
  return (t: number, mouthAt: MouthAt) => {
    if (t < 5.5) {
      poseEscapePush(t, boat, mouthAt)
      shotAtSill(t, camera, boat)
      renderer.render(boat.cabin.scene, camera)
    } else {
      colour(t)
      poseTunnelDoor(t, tunnel)
      poseReunion(t, tunnel, mouthAt)
      if (t < 7.75) tunnelFrame(t, camera, tunnel)
      else quietThreshold(t, camera, tunnel)
      renderer.render(tunnel.scene, camera)
    }
  }
}
