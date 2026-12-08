import * as T from 'three'
import { blueWater, orangeJump } from './tour-v4-solo'
import { civilianCleanup, purpleTerminal } from './tour-v4-civils'
import { ease } from './tour-v4-rig'

type Motion = (phase: number, time: number) => void
const actions: Record<string, (scene: T.Scene) => Motion> = {
  'P3-04': blueWater,
  'P1-06': purpleTerminal,
  'P3-10': civilianCleanup,
  'P1-03': orangeJump,
}
export const isV4Take = (id: string) => Object.hasOwn(actions, id)

export function v4Actors(scene: T.Scene, id: string, effects: Motion[]) {
  effects.push(actions[id](scene))
}

type Frame = [eye: T.Vector3Tuple, target: T.Vector3Tuple, fov: number]
const framing: Record<string, (p: number) => Frame> = {
  'P3-04': (p) => [
    [0.39 + 0.81 * p, 1.22 + 0.15 * p, 3.57 + 0.09 * p],
    [0.10 + 0.13 * p, 0.89, 0.40],
    43 + 2 * p,
  ],
  'P1-06': (p) => [
    [-1.60 + 0.46 * p, 1.73 - 0.025 * p, 2.43 - 0.31 * p],
    [-0.19, 1.31, 0.47],
    36,
  ],
  'P3-10': (p) => [
    [1.23 - 1.05 * p, 1.48 + 0.24 * p, 6.40 - 0.37 * p],
    [0, 0.88, 0.26],
    43,
  ],
  'P1-03': (p) => [
    [0.08 + 1.14 * p, 0.92 + 0.23 * p, 3.66 + 0.09 * p],
    [-0.58 + 1.09 * p, 0.99 - 0.11 * p, 0.69],
    48 - 3 * p,
  ],
}

export function v4Camera({ camera, id, phase, panel }: {
  camera: T.PerspectiveCamera
  id: string
  phase: number
  panel: boolean
}) {
  const shot = framing[id]
  if (!shot) return
  const p = panel ? 0.97 : ease(phase, 0, 1)
  const [eye, target, fov] = shot(p)
  camera.clearViewOffset()
  camera.position.set(...eye)
  if (panel && id === 'P3-04') {
    eye[0] -= 0.45
    target[0] -= 0.46
    target[1] += 0.14
    camera.position.set(...eye)
  }
  camera.lookAt(...target)
  camera.fov = panel && id === 'P3-04' ? 42 : fov
  camera.updateProjectionMatrix()
}
