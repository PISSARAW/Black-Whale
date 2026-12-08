import type { PerspectiveCamera, Vector3 } from 'three'
import { ease, eyeTarget, mix } from './actors'
import type { Casino } from './casino'
import { hisokaEyes } from './casino'
import { point, type Point } from './stage'

type Lens = { at: Vector3; to: Vector3; fov: number; roll?: number }
const fixed = (at: Point, to: Point, fov: number): Lens => ({
  at: point(...at),
  to: point(...to),
  fov,
})

export function frameCamera(camera: PerspectiveCamera, lens: Lens) {
  camera.position.copy(lens.at)
  camera.up.set(0, 1, 0)
  camera.lookAt(lens.to)
  camera.rotateZ(lens.roll ?? 0)
  camera.fov = lens.fov
  camera.updateProjectionMatrix()
}

export function openingLens(s: Casino, t: number): Lens {
  if (t < 1.45) {
    const ball = s.ball.position
    return {
      at: point(0.89 - 0.31 * t, 3.58 + 0.13 * t, 2.46 - 0.13 * t),
      to: ball.clone(),
      fov: 44,
    }
  }
  if (t < 2.0) {
    const drift = ease(t, 1.45, 2.0)
    return fixed([-0.55, 2.16 + 0.1 * drift, -3.88 + 0.24 * drift], [-1.7, 2.86, 0.59], 50)
  }
  if (t < 4.52) {
    const move = ease(t, 2.0, 4.52)
    return fixed(
      [-1.62 + 0.16 * move, 2.77 + 0.2 * move, 0.63 + 0.58 * move],
      [-0.28, 3.26, 2.42],
      59,
    )
  }
  if (t < 6.48) {
    const raise = ease(t, 4.53, 5.7)
    return fixed(
      [-0.64 - 0.42 * raise, 2.15 + 0.41 * raise, -1.9 + 0.31 * raise],
      [-2.95 - 0.22 * raise, 2.86 + 1.24 * raise, 0.26],
      62 - 11 * raise,
    )
  }
  const eyes = eyeTarget(s.prince, -0.051)
  return { at: eyes.clone().add(point(-0.24, 0.045, 0.88)), to: eyes, fov: 26 }
}

/** Both passes begin on this rail. The second camera only pans after the prince swerves. */
export function exchangeLens(t: number, replay: boolean): Lens {
  const advance = ease(t, 0, 3.94)
  const shift = replay ? ease(t, 1.13, 2.74) : 0
  const settle = ease(t, 1.09, 2.61)
  const height = 3.58 + 1.05 * (1 - ease(t, 0.58, 1.04)) - 0.94 * settle
  return fixed(
    [
      -1.32 - 0.86 * advance + 0.29 * shift,
      3.87 - 0.79 * settle,
      1.52 + 1.19 * advance - 0.4 * shift,
    ],
    [-3.22 + 0.74 * shift, height, 0.5],
    51 + 8 * settle - 2 * shift,
  )
}

export function thetaLens(t: number): Lens {
  const clock = t >= 1.23 ? t - 0.93 : t
  return fixed(
    [1.76 - 0.23 * clock, 1.63 + 0.13 * clock, 1.02 - 0.38 * clock],
    [1.66, 1.06, 3.9],
    60,
  )
}

export function benjaminLens(t: number): Lens {
  const reveal = ease(t, 0.35, 2.8)
  return fixed(
    [mix(0.52, -3.2, reveal), mix(1.71, 1.92, reveal), mix(6.18, 6.06, reveal)],
    [mix(-2.91, -3.24, reveal), mix(1.21, 1.11, reveal), 8.6],
    mix(43, 57, reveal),
  )
}

export function closingLens(s: Casino, t: number): Lens {
  if (t < 2) {
    const eyes = hisokaEyes(s)
    const drift = ease(t, 0, 2)
    const at = eyes.clone().add(point(1.11 - 0.14 * drift, 0.13, 0.49 + 0.3 * drift))
    return { at, to: eyes.add(point(0, -0.052, 0)), fov: 30 }
  }
  if (t < 3.12) return fixed([-1.04, 2.85, 0.82], [-2.85, 2.65, -0.32], 67)
  if (t >= 4.42) return fixed([-2.17, 1.48, 17.4], [-0.91, 1.41, 20.9], 49)
  const follow = ease(t, 3.12, 4.42)
  return fixed(
    [-1.8, 2.77 + 0.19 * follow, -0.76 + 3.13 * follow],
    [-2.25, 2.57, 1.55 + 4.6 * follow],
    61,
  )
}
