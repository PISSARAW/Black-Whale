import { ease, eyeTarget } from './actors'
import type { Prologue } from './prologueMotion'
import { point } from './stage'

function bootLevel(s: Prologue, t: number) {
  const drift = ease(t, 0, 3.28)
  const wrist = s.hand.clone()
  return {
    at: wrist.clone().add(point(-1.31 + 0.12 * drift, 0.36 + 0.12 * drift, 0.83 + 0.1 * drift)),
    to: wrist.add(point(-0.24, 0.13, -0.07 - 0.1 * drift)),
    fov: 46,
  }
}

function clearCarpet(t: number) {
  const drift = ease(t, 3.28, 6.45)
  return {
    at: point(-1.58 + 0.49 * drift, 2.42 - 0.14 * drift, -11.6 + 0.59 * drift),
    to: point(-0.55 + 0.53 * drift, 1.46 - 0.13 * drift, -7.99 + 0.91 * drift),
    fov: 57,
  }
}

function hear(s: Prologue, t: number) {
  const eyes = eyeTarget(s.prince, -0.05)
  const lean = ease(t, 6.45, 8)
  return {
    at: eyes.clone().add(point(0.8 - 0.21 * lean, 0.09, 1.18 - 0.21 * lean)),
    to: eyes.add(point(0, -0.09, 0)),
    fov: 29,
  }
}

function climb(s: Prologue, t: number) {
  const prince = s.prince.root.position
  const approach = ease(t, 8, 11.88)
  return {
    at: prince
      .clone()
      .add(point(-0.89 + 0.47 * approach, 1.18 + 0.26 * approach, -1.83 - 0.13 * approach)),
    to: prince.clone().add(point(0.22, 1.27 + 0.26 * approach, 2.0 + 1.32 * approach)),
    fov: 55 - 6 * approach,
  }
}

function ballLens(s: Prologue, t: number) {
  const ball = s.ball.position
  const rim = point(ball.x, 0, ball.z - 3.68).normalize()
  const float = ease(t, 11.88, 13.45)
  return {
    at: ball
      .clone()
      .addScaledVector(rim, 0.53 - 0.12 * float)
      .add(point(0, 0.22 + 0.06 * float, 0)),
    to: ball.clone().add(point(0, -0.01, 0)),
    fov: 45,
  }
}

function canInsert(s: Prologue, t: number) {
  const close = ease(t, 13.45, 14.26)
  const can = s.player.root.getObjectByName('hisoka-drink-can')!.getWorldPosition(point())
  const eyes = eyeTarget(s.player, -0.085)
  return {
    at: can.clone().add(point(-0.78 + 0.05 * close, 0.27, -0.53)),
    to: can.clone().lerp(eyes, 0.26 + 0.25 * close),
    fov: 40,
  }
}

function lookAtHisoka(s: Prologue, t: number) {
  const drift = ease(t, 13.45, 15.4)
  const eyes = eyeTarget(s.player, -0.13)
  return {
    at: point(-1.47 - 0.18 * drift, 3.31 + 0.02 * drift, 2.8 - 0.05 * drift),
    to: eyes,
    fov: 28,
  }
}

export function prologueLens(s: Prologue, t: number) {
  if (t < 3.28) return bootLevel(s, t)
  if (t < 6.45) return clearCarpet(t)
  if (t < 8) return hear(s, t)
  if (t < 11.88) return climb(s, t)
  if (t < 13.45) return ballLens(s, t)
  if (t < 14.32) return canInsert(s, t)
  if (t < 15.4) return lookAtHisoka(s, t)
  if (t < 16.29) {
    const eyes = eyeTarget(s.prince, -0.04)
    return {
      at: eyes.clone().add(point(0.83, 0.06, 0.56)),
      to: eyes,
      fov: 34,
    }
  }
  // A single placement spans the occupied seat and the empty seat.
  return { at: point(-1.96, 3.13, 0.72), to: point(-0.34, 3.36, 2.9), fov: 52 }
}
