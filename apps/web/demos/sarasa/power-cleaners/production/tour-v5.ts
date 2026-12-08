import * as T from 'three'
import { ease } from './tour-v4-rig'
import { elasticOrange, runningWater } from './tour-v5-solo'
import { cleanupRelay } from './tour-v5-squad'

type Motion = (phase: number, time: number) => void

const setup: Record<string, (scene: T.Scene) => Motion> = {
  'P3-04': runningWater,
  'P1-03': elasticOrange,
  'P3-10': cleanupRelay,
}

export const isV5Take = (id: string) => Object.hasOwn(setup, id)

export function v5Actors(scene: T.Scene, id: string, effects: Motion[]) {
  effects.push(setup[id](scene))
}

type Frame = [eye: T.Vector3Tuple, target: T.Vector3Tuple, fov: number]
const paths: Record<string, (p: number, panel: boolean) => Frame> = {
  'P3-04': (p, panel) => [
    [0.18 + 1.35 * p - (panel ? 0.39 : 0), 0.96 + 0.12 * p, 3.43 + 0.15 * p],
    [-0.39 + 0.69 * p - (panel ? 0.32 : 0), 0.94, 0.52],
    43 + 3 * p,
  ],
  'P1-03': (p) => [
    [-0.26 + 1.51 * p, 0.94 + 0.19 * p, 3.68 + 0.14 * p],
    [-0.68 + 1.2 * p, 0.95 - 0.13 * p, 0.71],
    48 - 3 * p,
  ],
  'P3-10': (p) => [
    [-1.23 + 1.31 * p, 1.32 + 0.51 * p, 5.94 + 0.44 * p],
    [0.0, 0.91 + 0.22 * p, 0.42 - 0.16 * p],
    47 - 4 * p,
  ],
}

export function v5Camera({
  camera,
  id,
  phase,
  panel,
}: {
  camera: T.PerspectiveCamera
  id: string
  phase: number
  panel: boolean
}) {
  const path = paths[id]
  if (!path) return
  const p = panel ? 0.95 : ease(phase, 0, 1)
  const [eye, target, fov] = path(p, panel)
  camera.clearViewOffset()
  camera.position.set(...eye)
  camera.lookAt(...target)
  camera.fov = fov
  camera.updateProjectionMatrix()
}
