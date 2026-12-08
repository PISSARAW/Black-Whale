import * as T from 'three'
import { codaTitle } from './tour-coda'
import { revisedCues } from './tour-revision-edit'
import type { PrologueCue } from './prologue-edit'
import { part } from './tour-pose'
import {
  bikeHands,
  blueFlight,
  blueValve,
  carriedCrate,
  drivenLever,
  liftMarkedBeam,
  tetherRed,
} from './tour-v3-contact'
import {
  bridgeBeam,
  connectAxle,
  reopenBridge,
  grafinoShot,
  releaseAxle,
  sameScrap,
  transportBeam,
} from './tour-v3-links'

const insertAt = 214 / 24
const projectileId = 'V3-01'
const reopeningId = 'V3-02'
const projectile: PrologueCue = { id: projectileId, start: insertAt, stop: 222 / 24, move: 'push' }
export const v3Source = new Map([
  [projectileId, 'P3-05'],
  [reopeningId, 'P2-06'],
])
export const v3Cues: PrologueCue[] = revisedCues.flatMap((cue) => {
  if (cue.id === 'P3-01') return [{ ...cue, stop: insertAt }, projectile]
  if (cue.id === 'P2-09') return [{ ...cue, id: reopeningId }]
  return [cue]
})
const ease = T.MathUtils.smoothstep
type Motion = (phase: number, time: number) => void
type Staging = { scene: T.Scene; id: string; effects: Motion[] }
type Shot = { scene: T.Scene; id: string; camera: T.PerspectiveCamera; phase: number; time: number }

function orbitLight(scene: T.Scene) {
  const rim = new T.HemisphereLight(0xbde5ff, 0x7d92ac, 0.94)
  const key = new T.DirectionalLight(0xe0efff, 2.12)
  key.position.set(-5.4, 8.3, 5.5)
  const walkway = part(scene, 'gantry-module')!
  const safe = new T.PointLight(0xffaa52, 4.1, 7)
  walkway.getWorldPosition(safe.position)
  safe.position.y += 1.22
  scene.add(rim, key, safe)
  const thinRails: T.Object3D[] = []
  walkway.traverse((node) => {
    if (node.name.startsWith('guardrail-mid')) thinRails.push(node)
  })
  return (_: number, time: number) => {
    safe.intensity = 4.1 + 4.2 * ease(time, 0.67, 1.27) * (1 - ease(time, 1.65, 2.22))
    for (const rail of thinRails) rail.visible = time < 0.65 || time > 1.48
  }
}

function openBridge(scene: T.Scene) {
  const warm = new T.DirectionalLight(0xffd0a6, 2.35)
  warm.position.set(1.7, 5.5, 6)
  const fill = new T.PointLight(0xb6d9fc, 13, 11)
  fill.position.set(-1.3, 1.46, 3.04)
  scene.add(warm, fill)
  return bridgeBeam(scene)
}

function faceSize(scene: T.Scene) {
  const suits = ['civil', 'armor'].map((state) => part(scene, 'clean-green-' + state)!)
  const scales = suits.map((figure) => figure.scale.clone())
  return () => {
    for (const [i, figure] of suits.entries()) {
      figure.scale.copy(scales[i]).multiply(new T.Vector3(0.94, 0.929, 0.97))
    }
  }
}

function rearFormation(scene: T.Scene) {
  const names = ['blue', 'purple', 'orange', 'red', 'yellow', 'green', 'pink']
  const team = names.map((color, i) => {
    const actor = part(scene, 'clean-' + color + '-armor')!
    const scale = actor.scale.clone()
    return { actor, scale, i }
  })
  const relay = new T.Group()
  const core = new T.Mesh(
    new T.TorusGeometry(0.36, 0.047, 9, 40),
    new T.MeshStandardMaterial({ color: 0xffc463, emissive: 0xff9e36, emissiveIntensity: 0.1 }),
  )
  const column = new T.Mesh(
    new T.BoxGeometry(0.26, 2.0, 0.23),
    new T.MeshStandardMaterial({ color: 0x436258 }),
  )
  column.position.y = -0.81
  relay.add(core, column)
  relay.position.set(-4.11, 1.4, -4.4)
  scene.add(relay)
  const cable = new T.Mesh(
    new T.CylinderGeometry(0.033, 0.033, 11.6, 12),
    new T.MeshBasicMaterial({ color: 0xffd36f, transparent: true, opacity: 0 }),
  )
  cable.position.set(-4.11, 0.18, -9.93)
  cable.rotation.x = Math.PI / 2
  scene.add(cable)
  return (_: number, time: number) => {
    for (const { actor, scale, i } of team) {
      actor.position.set((i - 3) * 0.73, 0.02, 0.03 + Math.abs(i - 3) * 0.22)
      actor.rotation.set(0, Math.PI + (3 - i) * 0.055, 0)
      actor.scale.copy(scale)
      if (i === 5) actor.scale.multiply(new T.Vector3(0.94, 0.929, 0.97))
    }
    const charge = ease(time, 0.09, 0.47)
    core.material.emissiveIntensity = 3.6 * charge
    cable.material.opacity = 0.92 * ease(time, 0.14, 0.63)
    cable.scale.y = Math.max(0.001, ease(time, 0.14, 0.79))
  }
}

const actions: Record<string, (scene: T.Scene) => Motion> = {
  'P2-04': orbitLight,
  'P3-05': (scene) => grafinoShot(scene, false),
  [projectileId]: (scene) => grafinoShot(scene, true),
  'P3-02': tetherRed,
  'P1-05': sameScrap,
  'P3-04': blueFlight,
  'P3-03': blueValve,
  'P1-08': bikeHands,
  'P2-02': drivenLever,
  'P2-01': carriedCrate,
  'P2-06': openBridge,
  'P2-07': transportBeam,
  'P3-08': liftMarkedBeam,
  [reopeningId]: reopenBridge,
  'P3-09': faceSize,
  'P4-01': drivenLever,
  'P4-02': releaseAxle,
  'P4-03': connectAxle,
  'P4-04': rearFormation,
}

export function v3Actors({ scene, id, effects }: Staging) {
  const stage = actions[id]
  if (stage) effects.push(stage(scene))
}

function frame(camera: T.PerspectiveCamera, eye: T.Vector3Tuple, target: T.Vector3Tuple) {
  camera.clearViewOffset()
  camera.position.set(...eye)
  camera.lookAt(...target)
}

const cameras: Record<string, (shot: Shot) => void> = {
  'P2-04': ({ camera, time }) => {
    const guard = ease(time, 0.68, 0.94) * (1 - ease(time, 1.31, 1.66))
    camera.position.y += 1.65 * guard
    camera.rotateX(-0.085 * guard)
  },
  [projectileId]: ({ camera, phase }) => {
    frame(
      camera,
      [-1.76 + 0.35 * phase, 1.49 + 0.13 * phase, 3.24],
      [-1.08 + 0.42 * phase, 1.76, 0.51 + 0.33 * phase],
    )
    camera.fov = 35
    camera.rotateZ(-0.14 + 0.12 * phase)
  },
  'P1-05': ({ camera, time }) => {
    const impact = Math.exp(-((time - 0.58) ** 2) / 0.019)
    frame(
      camera,
      [-0.48 - 0.31 * impact, 1.27 + 0.05 * impact, 4.03],
      [-0.37 - 0.12 * impact, 0.93 + 0.1 * impact, 0.27],
    )
    camera.fov = 48
    camera.rotateZ(0.045 * impact)
  },
  'P3-04': ({ camera, phase }) => {
    frame(
      camera,
      [0.27 + 0.57 * phase, 1.24 + 0.13 * phase, 4.12],
      [-0.18 + 0.48 * phase, 1.46 - 0.2 * phase, 0.25],
    )
    camera.fov = 46
  },
  'P2-06': ({ camera, phase }) => {
    frame(camera, [1.01 - 0.81 * phase, 1.43 + 0.19 * phase, 4.55], [0.22, 2.12, -0.18])
    camera.fov = 52
  },
  'P2-07': ({ camera, phase }) => {
    frame(
      camera,
      [3.58 - 0.56 * phase, 2.2 + 0.19 * phase, 10.96],
      [-0.55 + 0.37 * phase, 3.0 - 0.32 * phase, 0.41],
    )
    camera.fov = 52
  },
  'P3-08': ({ camera, phase }) => {
    frame(camera, [0.78 - 1.16 * phase, 1.01 + 0.15 * phase, 4.6], [0, 0.94 + 0.09 * phase, 0.49])
    camera.fov = 49
  },
  [reopeningId]: ({ camera, phase }) => {
    frame(camera, [0.81 - 1.19 * phase, 3.19 + 0.48 * phase, 2.07], [0, 3.03 + 0.11 * phase, -2.37])
    camera.fov = 50
  },
  'P4-02': ({ scene, camera, phase }) => {
    const follow = ease(phase, 0.58, 1)
    const axle = part(scene, 'module-moteur-orange')!
    const point = axle.getWorldPosition(new T.Vector3())
    const aim = new T.Vector3(-0.88, 0.94, 0.72).lerp(point, follow * 0.79)
    camera.position.x += 0.33 * follow
    camera.position.y += 0.3 * follow
    camera.lookAt(aim)
  },
}

export function v3Camera(view: Shot) {
  cameras[view.id]?.(view)
  view.camera.updateProjectionMatrix()
}

export function v3Title(ctx: CanvasRenderingContext2D, time: number) {
  if (time >= 50.54) codaTitle(ctx, time - 50.54)
}
