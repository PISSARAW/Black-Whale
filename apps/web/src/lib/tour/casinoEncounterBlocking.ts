import { CASINO_SPACE } from './casinoLayout'
import type { MangaCastStaging } from './mangaViewModel'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

export const CASINO_PERCH = `${CASINO_SPACE}-gaming-table-04`
export const CASINO_PERCH_HEIGHT = 2.2
export const CASINO_ARCADE_SEAT = `${CASINO_SPACE}-armchair-4`

function face(from: Vec2, to: Vec2): number {
  return Math.atan2(to[0] - from[0], to[1] - from[1])
}

const seat: Vec2 = [-49, 32.015]
const approach: Vec2 = [-51.75, 30.65]
const cabinet: Vec2 = [-53.5, 30.15]
const intercept: Vec2 = [-52.42, 30.41]
const sidestep: Vec2 = [-50.38, 29.88]

export const casinoPrince: MangaCastStaging = {
  characterId: 'prince-tserriednich',
  at: approach,
  heading: face(approach, seat),
  pose: 'idle',
}
export const casinoHisokaSeated: MangaCastStaging = {
  characterId: 'hisoka',
  at: seat,
  heading: 0,
  pose: 'seated',
}
export const casinoHisokaPerched: MangaCastStaging = {
  ...casinoHisokaSeated,
  at: cabinet,
  heading: face(cabinet, approach),
  floorOffset: CASINO_PERCH_HEIGHT,
  pose: 'idle',
}
export const casinoHisokaOnFloor: MangaCastStaging = {
  ...casinoHisokaSeated,
  at: intercept,
  heading: face(intercept, approach),
  pose: 'idle',
}
export const casinoPrinceClear: MangaCastStaging = {
  ...casinoPrince,
  at: sidestep,
  heading: face(sidestep, intercept),
  pose: 'kneeling',
}

// Share the camera between the take with Hisoka and its empty plate.
export const casinoSeatCamera = {
  at: [-50.55, 29.82],
  target: [-49.05, 33.12],
  eyeHeight: 1.68,
  pitch: 0.04,
} as const

// The future and its replay use the same lens position, axis and screen direction.
export const casinoImpactCamera = {
  at: [-51.62, 33.48],
  target: [-51.66, 30.56],
  eyeHeight: 1.85,
  pitch: -0.29,
} as const
