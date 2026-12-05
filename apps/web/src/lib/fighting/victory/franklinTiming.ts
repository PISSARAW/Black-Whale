import type { VictoryShot } from './types'

export const FRANKLIN_FALL = 350
export const FRANKLIN_PORTRAIT = 420

export const FRANKLIN_SHOTS: VictoryShot[] = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  emission: 156 + i * 4.45,
  impact: i === 39 ? FRANKLIN_FALL : 174 + i * 4.45,
  nativeFrame: 0,
}))

export const FRANKLIN_ACCENTS = [0, 9, 19, 29, 39].map((i) => FRANKLIN_SHOTS[i].impact!)

export function franklinAccent(age: number) {
  return FRANKLIN_ACCENTS.reduce((latest, impact) => (age >= impact - 11 ? impact : latest))
}
