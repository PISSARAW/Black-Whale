import { ease, eyeTarget } from './actors'
import { exchangeLens, thetaLens } from './cameras'
import { prologueLens } from './prologueCamera'
import type { Prologue } from './prologueMotion'
import { point } from './stage'

export function surpriseLens(s: Prologue, t: number) {
  if (t < 0.59) return prologueLens(s, 20 + t)
  if (t < 1.58) {
    const eyes = eyeTarget(s.prince, -0.05)
    return {
      at: eyes.clone().add(point(0.96, 0.08, 0.65)),
      to: eyes,
      fov: 36,
    }
  }
  if (t < 4.12) {
    const tilt = ease(t, 1.85, 3.44)
    return {
      at: point(-0.67 - 0.5 * tilt, 2.01 + 0.45 * tilt, -1.91 + 0.22 * tilt),
      to: point(-3.02 - 0.29 * tilt, 3.08 + 0.86 * tilt, 0.29),
      fov: 58 - 8 * tilt,
    }
  }
  const eyes = eyeTarget(s.prince, -0.04)
  const push = ease(t, 4.12, 5.5)
  const head = s.prince.rig.head
  const forward = head
    .localToWorld(point(0, 0, 1))
    .sub(head.getWorldPosition(point()))
    .normalize()
  const side = point(forward.z, 0, -forward.x)
  return {
    at: eyes
      .clone()
      .addScaledVector(forward, 0.93 - 0.12 * push)
      .addScaledVector(side, 0.14),
    to: eyes,
    fov: 38 - 6 * push,
  }
}

export function trainingLens(clock: number) {
  return { ...thetaLens(clock), fov: 50 }
}

export function predictedLens(t: number, clock: number, replay: boolean) {
  if (replay || t < 15.77) return exchangeLens(clock, replay)
  const move = ease(t, 15.77, 19.65)
  const looksUp = ease(t, 17.08, 18.14)
  return {
    at: point(
      -1.98 - 0.3 * move + 0.14 * looksUp,
      2.61 - 0.19 * move + 0.32 * looksUp,
      2.19 + 0.16 * move + 0.52 * looksUp,
    ),
    to: point(-3.54, 2.37 - 0.09 * move + 0.39 * looksUp, 0.74 + 0.2 * move - 0.15 * looksUp),
    fov: 52 - 4 * move + 5 * looksUp,
  }
}
