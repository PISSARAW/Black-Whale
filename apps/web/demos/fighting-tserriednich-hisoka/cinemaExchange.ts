import { ease, eyeTarget, mix, peak } from './actors'
import { exchangeLens } from './cameras'
import type { Prologue } from './prologueMotion'
import { point } from './stage'

export function anatomyLens(s: Prologue, t: number, replay: boolean) {
  const body = replay ? s.image : s.prince
  const eyes = eyeTarget(body, -0.069)
  const move = ease(t, 16.08, 17.49)
  return {
    at: eyes.clone().add(point(-0.38 + 0.2 * move, 0.14, -1.06 - 0.11 * move)),
    to: eyes.clone().add(point(-0.05, -0.04, 0.035)),
    fov: 35 + 3 * move,
  }
}

function footworkLens(t: number, replay: boolean) {
  const opens = replay ? ease(t, 13.99, 14.84) : 0
  const impact = peak(t, [13.97, 14.1, 14.28])
  return {
    at: point(-1.51 + 0.22 * opens, 2.78 - 0.14 * opens + 0.03 * impact, 3.12),
    to: point(-2.84 + 0.38 * opens, 2.22 - 0.16 * opens, 0.49),
    fov: 49 + 3 * opens,
  }
}

function witnessLens(t: number) {
  const settle = ease(t, 18.61, 22.35)
  return {
    at: point(-1.57 + 0.03 * settle, 4.83 - 0.4 * settle, 2.12 + 0.18 * settle),
    to: point(-2.72 + 0.03 * settle, 1.99, 0.46),
    fov: 54,
  }
}

function woundLens(s: Prologue, t: number) {
  const chin = s.wounds[0].getWorldPosition(point())
  const falls = ease(t, 14.35, 15.22)
  return {
    at: chin.clone().add(point(0.17, 0.043 - 0.02 * falls, 0.67)),
    to: chin.clone().add(point(0, -0.018, 0.025)),
    fov: mix(43, 51, falls),
  }
}

export function cinemaExchangeLens(s: Prologue, t: number, replay: boolean) {
  if (t < 12.75) return exchangeLens(t - 11, false)
  if (t < 14.35 || (replay && t < 15.94)) return footworkLens(t, replay)
  if (t < 15.48) return woundLens(s, t)
  if (t >= 16.09 && t < 17.62) return anatomyLens(s, t, replay)
  return witnessLens(t)
}
