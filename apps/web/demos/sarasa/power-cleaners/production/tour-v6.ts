import * as T from 'three'
import { ease } from './tour-v4-rig'
import { elasticOrange, runningWater } from './tour-v5-solo'
import { crateInFront, orangeAtBench } from './tour-v6-arms'
import { sharedCleanup } from './tour-v6-cleanup'

type Motion = (phase: number, time: number) => void
const takes: Record<string, (scene: T.Scene) => Motion> = {
  'P3-04': (scene) => runningWater(scene, true),
  'P1-03': (scene) => elasticOrange(scene, true),
  'P3-10': sharedCleanup,
}
const portraits: Record<string, (scene: T.Scene) => Motion> = {
  'P1-02': orangeAtBench,
  'P2-01': crateInFront,
}
export const isV6Take = (id: string) => Object.hasOwn(takes, id)
export const skipOldPortrait = (id: string) => id === 'P3-03' || Object.hasOwn(portraits, id)

export function v6Actors(scene: T.Scene, id: string, effects: Motion[]) {
  effects.push(takes[id](scene))
}

export function v6Portrait(scene: T.Scene, id: string, effects: Motion[]) {
  const update = portraits[id]
  if (update) effects.push(update(scene))
}

export function v6Camera({
  camera,
  id,
  phase,
}: {
  camera: T.PerspectiveCamera
  id: string
  phase: number
}) {
  if (id !== 'P3-10') return
  const p = ease(phase, 0, 1)
  camera.clearViewOffset()
  camera.position.set(-1.27 + 2.21 * p, 2.03 + 0.34 * p, 5.94 + 0.19 * p)
  camera.lookAt(-0.08 + 0.32 * p, 0.81 - 0.06 * p, 0.29)
  camera.fov = 49 - 1.5 * p
  camera.updateProjectionMatrix()
}
