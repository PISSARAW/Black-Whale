import * as T from 'three'
import { part } from './tour-pose'

type CameraContext = {
  id: string
  camera: T.PerspectiveCamera
  scene: T.Scene
  phase: number
  time: number
  panel: boolean
}

export function energizeCard({ id, camera, scene, phase, time, panel }: CameraContext) {
  if (panel) return
  const move = T.MathUtils.smoothstep
  if (id === 'P1-09') {
    const turn = move(time, 0, 0.92)
    camera.position.x -= 0.71 * turn
    camera.position.y -= 0.13 * turn
    camera.position.z -= 0.45 * turn
    camera.lookAt(-0.14 - turn * 0.1, 1.08 + turn * 0.06, 0.24 + 0.92 * turn)
    camera.rotateZ(0.18 - turn * 0.36)
    camera.fov += 8 * turn
  } else if (id === 'P2-02') {
    const throwLever = move(time, 0.18, 0.73)
    const shake = Math.sin(time * 41) * Math.exp(-Math.abs(time - 0.45) * 12) * 0.032
    camera.position.z -= 0.21 * throwLever
    camera.position.x -= 0.26 * throwLever + shake
    camera.lookAt(-0.19 + 0.18 * throwLever, 1.26, 0.19)
    camera.rotateZ(-0.09 * throwLever + shake)
  } else if (id === 'P1-07') {
    const launch = move(time, 0.03, 0.87)
    const hero = part(scene, 'clean-purple-armor')!
    const head = part(hero, 'head')!.getWorldPosition(new T.Vector3())
    camera.position.x += 0.42 * launch
    camera.position.y += 0.22 * launch
    camera.lookAt(head.x + 0.29, head.y - 0.28, 0.12)
    camera.rotateZ(-0.2 * launch)
    camera.fov -= 4 * phase
  }
  camera.updateProjectionMatrix()
}
