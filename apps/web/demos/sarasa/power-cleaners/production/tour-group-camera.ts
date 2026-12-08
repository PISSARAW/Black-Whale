import * as T from 'three'
import { orbitExtension } from './prologue-edit'
import type { PrologueCue } from './prologue-edit'

export const groupStartTime = 22.46 + orbitExtension + 0.75

export function groupActionTime(cue: PrologueCue, elapsed: number) {
  if (cue.start < groupStartTime) return elapsed
  if (cue.id === 'P1-05') return elapsed + 0.52
  if (cue.id === 'P3-04') return elapsed + 0.29
  if (cue.id === 'P1-07') return elapsed + 0.12
  return elapsed
}

type CameraContext = {
  id: string
  camera: T.PerspectiveCamera
  scene: T.Scene
  phase: number
  time: number
  panel: boolean
}

export function groupCamera({ id, camera, phase, time }: CameraContext) {
  const arc = T.MathUtils.smoothstep(phase, 0, 1)
  if (id === 'P2-06') {
    camera.position.x -= arc * 0.51
    camera.position.z -= arc * 0.64
    camera.lookAt(0.13, 1.66, -0.42)
    camera.rotateZ(0.055 * (1 - arc))
  } else if (id === 'P2-07') {
    camera.position.x += 3.2 * arc
    camera.position.y += 2.2 * arc
    camera.position.z -= 1.65 * arc
    camera.lookAt(-0.92, 4.22 + 0.18 * arc, -0.18)
    camera.rotateZ(0.085 * (1 - arc))
  } else if (id === 'P2-03') {
    camera.position.z += 0.85 * arc
    camera.position.x -= 0.22 * arc
    camera.lookAt(0.01, 1.19, 0.25 + 0.54 * arc)
    camera.rotateZ(-0.065 * (1 - arc))
  } else if (id === 'P2-04') {
    camera.position.set(6.6 - 2.7 * arc, 11.9 - 2.6 * arc, 6.8 + 1.3 * arc)
    camera.lookAt(0.27, 3.8, 0.11)
    camera.rotateZ(0.22 - 0.4 * arc)
    camera.fov = 43 - 5 * arc
  } else if (id === 'P3-07') {
    camera.position.x += 1.51 * arc
    camera.position.z -= 0.76 * arc
    camera.lookAt(0.29 + 0.53 * arc, 1.2, 0.12 + 0.14 * arc)
    camera.rotateZ(0.068 + Math.sin(time * 8) * 0.025)
  } else if (id === 'P1-03') {
    camera.rotateZ(-0.13 + 0.25 * arc)
  }
  camera.updateProjectionMatrix()
}
