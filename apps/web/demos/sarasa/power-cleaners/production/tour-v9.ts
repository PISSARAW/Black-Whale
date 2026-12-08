import * as T from 'three'
import { v3Cues } from './tour-v3'
import { brushTransfer, rotorTitleLamps, rotorTransfer } from './tour-v9-machines'
import { pinkBreaksSpell, windowWitnesses } from './tour-v9-story'
import { ease, v } from './tour-v4-rig'
import { part } from './tour-pose'
import { relayCloseup } from './tour-v8-relay-camera'
import type { PrologueCue } from './prologue-edit'
import type { PrologueMotion } from './tour-prologue'

export const witnessId = 'V9-01'
const cityCue = v3Cues.find((cue) => cue.id === 'P4-04')!
const windowStart = 1197 / 24
const windowStop = 1213 / 24

export const v9Cues = v3Cues.flatMap((cue): PrologueCue[] =>
  cue !== cityCue
    ? [cue]
    : [
        { ...cue, stop: windowStart },
        { id: witnessId, start: windowStart, stop: windowStop, move: 'push' },
        { ...cue, start: windowStop },
      ],
)

export function v9Reference(cue: PrologueCue) {
  return cue.id === cityCue.id ? cityCue : cue
}

function ring(scene: T.Scene, radius: number, x: number) {
  const mesh = new T.Mesh(
    new T.TorusGeometry(radius, 0.024, 8, 64),
    new T.MeshBasicMaterial({
      color: 0xffc087,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  mesh.position.x = x
  mesh.rotation.x = -Math.PI / 2
  scene.add(mesh)
  return mesh
}

function cleanupRings(scene: T.Scene) {
  const arrival = ring(scene, 0.94, 0)
  arrival.position.set(0, 0.058, 0.44)
  const leave = ring(scene, 0.26, 0.32)
  leave.position.set(0.32, 0.83, 1.48)
  return (_: number, time: number) => {
    const fade = ease(time, 0, 0.34)
    arrival.scale.setScalar(1.05 + 3.4 * fade)
    arrival.visible = fade < 1
    arrival.material.opacity = 0.88 * (1 - fade)
    const clean = ease(time, 2.57, 2.82)
    leave.scale.setScalar(0.64 + 2.48 * clean)
    leave.visible = clean > 0
    leave.material.opacity = 0.92 * ease(time, 2.57, 2.68) * (1 - clean * 0.33)
  }
}

function morphRing(scene: T.Scene) {
  const wave = ring(scene, 0.84, 0)
  wave.position.set(0, 0.1, 0.29)
  return (_: number, time: number) => {
    const spread = ease(time, 0, 0.31)
    wave.scale.setScalar(0.84 + 2.23 * spread)
    wave.visible = spread < 1
    wave.material.opacity = 0.79 * (1 - spread)
  }
}

const actions: Record<string, (scene: T.Scene) => PrologueMotion> = {
  [witnessId]: windowWitnesses,
  'P3-06': pinkBreaksSpell,
  'P3-10': cleanupRings,
  'P3-09': morphRing,
  'P4-02': brushTransfer,
  'P4-03': rotorTransfer,
}

export function v9Actors(scene: T.Scene, id: string, effects: PrologueMotion[]) {
  const setup = actions[id]
  if (setup) effects.push(setup(scene))
  if (id === 'P4-05') rotorTitleLamps(scene)
}

type Shot = { id: string; scene: T.Scene; camera: T.PerspectiveCamera; phase: number; time: number }

const cameras: Record<string, (view: Shot) => void> = {
  [witnessId]: ({ camera, phase }) => {
    camera.position.set(0.67 - 0.34 * phase, 1.45, 3.22 - 0.21 * phase)
    camera.lookAt(-0.15, 1.33, 0.05)
    camera.fov = 34
  },
  'V3-02': ({ scene, camera, phase }) => {
    const bridge = part(scene, 'pont-fissure-ferraillage')!.localToWorld(v(0, 2.92, 0))
    camera.position
      .copy(bridge)
      .add(v(0.06 + 0.62 * phase, 2.46 - 0.41 * phase, 2.76 - 0.24 * phase))
    camera.lookAt(bridge.clone().add(v(-0.32 + 0.77 * phase, 0.84, 0.25)))
    camera.fov = 56
  },
  'P3-06': ({ camera, phase }) => {
    const unbind = ease(phase, 0.7, 1)
    camera.position.z += 0.4 * unbind
    camera.lookAt(0.18 + 0.13 * unbind, 1.53, 0.38)
  },
  'P3-10': ({ camera, phase, time }) => {
    relayCloseup(camera, phase)
    if (time >= 1.124 && time < 1.999) return
    const reveal = ease(phase, 0.72, 1)
    camera.position.set(-0.7 + 0.41 * phase, 1.85 + 0.28 * reveal, 5.61 - 0.7 * phase)
    camera.lookAt(0.37 + 0.13 * phase, 0.84 + 0.06 * reveal, 0.47)
    camera.fov = 47 - 2 * reveal
  },
}

export function v9Camera(shot: Shot) {
  const frame = cameras[shot.id]
  if (!frame) return
  shot.camera.clearViewOffset()
  frame(shot)
  shot.camera.updateProjectionMatrix()
}
