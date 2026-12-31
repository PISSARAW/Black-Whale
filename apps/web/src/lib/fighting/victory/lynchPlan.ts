import dialogue from './lynchFilmDialogue.json'
import type { FighterId } from '@black-whale/clash/types'
import { fighterDefinition } from '@black-whale/clash/roster'

type Locale = 'fr' | 'en'
type Clues = Record<Locale, readonly string[]>
interface MatchPlan {
  technique: 'thread' | 'book' | 'chain' | 'cyclotron' | 'dance' | 'distance' | 'rush'
  distance: number
  lift: number
  sidestep: number
  tempo: number
  hand: 'left' | 'right'
  clues: Clues
}

const SIGNATURES: Partial<Record<FighterId, MatchPlan>> = {
  hisoka: {
    technique: 'thread',
    distance: 0.79,
    lift: 0.06,
    sidestep: -0.29,
    tempo: 0.92,
    hand: 'left',
    clues: dialogue.hisoka,
  },
  chrollo: {
    technique: 'book',
    distance: 0.88,
    lift: 0.03,
    sidestep: 0.33,
    tempo: 0.82,
    hand: 'right',
    clues: dialogue.chrollo,
  },
  kurapika: {
    technique: 'chain',
    distance: 0.95,
    lift: 0.13,
    sidestep: 0.24,
    tempo: 0.9,
    hand: 'right',
    clues: dialogue.kurapika,
  },
  phinks: {
    technique: 'cyclotron',
    distance: 0.64,
    lift: -0.06,
    sidestep: -0.18,
    tempo: 0.7,
    hand: 'right',
    clues: dialogue.phinks,
  },
  bonolenov: {
    technique: 'dance',
    distance: 1.03,
    lift: -0.12,
    sidestep: -0.38,
    tempo: 0.77,
    hand: 'left',
    clues: dialogue.bonolenov,
  },
}

export function lynchPlan(id: FighterId): MatchPlan {
  const signature = SIGNATURES[id]
  if (signature) return signature
  const fighter = fighterDefinition(id)
  const atRange = fighter.specialRange >= 22
  return {
    technique: atRange ? 'distance' : 'rush',
    distance: Math.min(1.02, Math.max(0.58, fighter.reach * 0.105)),
    lift: (fighter.power - 1) * 0.36,
    sidestep: (atRange ? 1 : -1) * Math.min(0.38, fighter.speed * 0.26),
    tempo: Math.min(1.06, fighter.speed),
    hand: atRange ? 'left' : 'right',
    clues: dialogue.default,
  }
}
export function lynchSoundProfile(id: FighterId) {
  return SIGNATURES[id] ? id : undefined
}

export type LynchPlan = ReturnType<typeof lynchPlan>
