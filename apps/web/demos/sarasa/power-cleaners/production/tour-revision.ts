import * as T from 'three'
import {
  basinScrap,
  blockScrap,
  pinkLaps,
  redCableLoad,
  runningSquad,
  sameFrameMorph,
  throwScrap,
} from './tour-revision-action'
import {
  blueJet,
  bridgeMark,
  cityPower,
  courtOrder,
  greenGrip,
  orangeHook,
  purpleRelease,
  releasePink,
  rotorCoupling,
  yellowBody,
} from './tour-revision-effects'

const ease = T.MathUtils.smoothstep
type Motion = (phase: number, time: number) => void
type Staging = { scene: T.Scene; id: string; effects: Motion[] }
type Shot = { scene: T.Scene; id: string; camera: T.PerspectiveCamera; phase: number; time: number }

const actions: Record<string, (scene: T.Scene) => Motion> = {
  'P2-04': basinScrap,
  'P3-05': throwScrap,
  'P3-02': redCableLoad,
  'P1-05': blockScrap,
  'P1-04': pinkLaps,
  'P3-04': blueJet,
  'P1-09': yellowBody,
  'P2-02': greenGrip,
  'P4-01': greenGrip,
  'P1-07': purpleRelease,
  'P2-06': bridgeMark,
  'P1-03': orangeHook,
  'P3-07': runningSquad,
  'P2-08': courtOrder,
  'P3-06': releasePink,
  'P3-09': sameFrameMorph,
  'P4-03': rotorCoupling,
  'P4-04': cityPower,
}

const replaced = new Set([
  'P2-04',
  'P3-05',
  'P3-02',
  'P1-05',
  'P2-02',
  'P4-01',
  'P2-06',
  'P3-04',
  'P4-03',
])

export function revisionActors({ scene, id, effects }: Staging) {
  if (scene.userData.finalCut && replaced.has(id)) return
  const action = actions[id]
  if (action) effects.push(action(scene))
}

function shot(camera: T.PerspectiveCamera, eye: T.Vector3Tuple, target: T.Vector3Tuple) {
  camera.clearViewOffset()
  camera.position.set(...eye)
  camera.lookAt(...target)
}

const cameras: Record<string, (frame: Shot) => void> = {
  'P2-04': ({ camera, time }) => {
    const hit = Math.exp(-((time - 2.167) ** 2) / 0.039)
    camera.position.y -= hit * 0.86
    camera.fov += 4.2 * hit
    camera.rotateX(0.095 * hit)
  },
  'P3-05': ({ camera, phase }) => {
    shot(
      camera,
      [-1.17 + 0.99 * phase, 0.96 + 0.5 * phase, 3.34 - 0.14 * phase],
      [-0.12 + 0.21 * phase, 1.66 + 0.14 * phase, 0.28],
    )
    camera.fov = 49 - 6 * phase
    camera.rotateZ(-0.1 + 0.08 * phase)
  },
  'P1-04': ({ camera, phase }) => {
    shot(
      camera,
      [0.26 - 0.18 * phase, 0.63 + 0.09 * phase, 2.48 - 0.14 * phase],
      [-0.09, 0.49 - 0.07 * phase, 0.4],
    )
    camera.fov = 49
  },
  'P3-03': ({ camera, phase }) => {
    camera.position.x += 0.41 - 0.12 * phase
    camera.position.z += 0.13
    camera.lookAt(-0.02, 1.19, 0.25)
    camera.fov = 46
  },
  'P1-09': ({ camera, phase }) => {
    const exit = ease(phase, 0.39, 1)
    camera.position.x += 0.36 * exit
    camera.position.y += 0.15 * exit
    camera.position.z += 0.26 * exit
    camera.rotateY(0.1 * exit)
    camera.rotateZ(-0.08 * exit)
    camera.fov += 3 * exit
  },
  'P3-07': ({ camera, phase }) => {
    shot(
      camera,
      [0.67 + 1.08 * phase, 0.61 + 0.24 * phase, 4.65 + 0.72 * phase],
      [0.1 + 1.23 * phase, 1.04, 0.35],
    )
    camera.rotateZ(0.07 - 0.11 * phase)
    camera.fov = 53
  },
  'P3-06': ({ camera, time, phase }) => {
    const move = ease(time, 0.11, 0.84)
    camera.position.x -= 0.44 * (1 - move)
    camera.lookAt(-0.43 + 0.65 * move, 1.51 + 0.16 * phase, 0.37)
    camera.fov = 43 - 11 * move
  },
  'P3-09': ({ camera, time }) => {
    const reveal = ease(time, 0.48, 2.11)
    shot(
      camera,
      [0.16 - 0.42 * reveal, 0.98 - 0.3 * reveal, 4.69 + 0.41 * reveal],
      [0, 1.07 + 0.08 * reveal, -0.21],
    )
    camera.fov = 44 - 1.2 * reveal
  },
  'P4-03': ({ camera, time }) => {
    const wide = ease(time, 0.74, 2.18)
    shot(
      camera,
      [0.88 - 0.55 * wide, 3.66 + 0.74 * wide, 5.84 + 4.77 * wide],
      [0, 4.43 + 0.07 * wide, 0.15],
    )
    camera.fov = 39 + 10 * wide
  },
}

export function revisionCamera(frame: Shot) {
  cameras[frame.id]?.(frame)
  frame.camera.updateProjectionMatrix()
}

export function revisionOverlay(ctx: CanvasRenderingContext2D, id: string, time: number) {
  const pulse =
    id === 'P3-09'
      ? Math.exp(-((time - 0.58) ** 2) / 0.01)
      : id === 'P4-05'
        ? 0.7 * Math.exp(-((time - 20 / 24) ** 2) / 0.006)
        : 0
  if (pulse < 0.004) return
  const { width, height } = ctx.canvas
  const shine = ctx.createLinearGradient(0, height, width, 0)
  shine.addColorStop(0, '#ff99771a')
  shine.addColorStop(0.41, '#ffbe7533')
  shine.addColorStop(0.54, '#fff0bdcc')
  shine.addColorStop(0.65, '#d6a5ff44')
  shine.addColorStop(1, '#80e7ff08')
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.globalAlpha = pulse * 0.56
  ctx.fillStyle = shine
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}
