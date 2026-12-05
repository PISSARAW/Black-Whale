import type { VictoryFighter } from './catalogue'

const FILM_FIGHTERS = ['phinks', 'franklin', 'lynch', 'basho'] as const
export type VictoryFilmFighter = (typeof FILM_FIGHTERS)[number]

export function hasVictoryFilmLook(fighter: VictoryFighter): fighter is VictoryFilmFighter {
  return (FILM_FIGHTERS as readonly VictoryFighter[]).includes(fighter)
}
