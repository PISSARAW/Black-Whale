import { get, writable } from 'svelte/store'
import {
  arcadeFight,
  initialArcade,
  nextArcade,
  observeArcade,
  readableEncounters,
  type ArcadeProgress,
} from './clashArcade'
import {
  createChallengeFight,
  CHALLENGE_FIGHTERS,
  FIGHT_CHALLENGES,
  initialChallengeProgress,
  observeChallenge,
  type ChallengeId,
  type ChallengeProgress,
} from './fightChallenges'
import {
  EMPTY_INPUT,
  type FightInput,
  type FightState,
  type FighterId,
} from '@black-whale/clash/types'

import { admitsFighters, fullFightReading } from './readingLimit'

export function createClashPractice(reading = fullFightReading) {
  const challenges = FIGHT_CHALLENGES.filter(
    ({ id }) =>
      admitsFighters(reading.fighters, CHALLENGE_FIGHTERS[id]) &&
      (id !== 'protect-body' || reading.chapter === null || reading.chapter >= 390),
  )
  const encounters = readableEncounters(reading)
  const session = writable<{ challenge: ChallengeProgress | null; arcade: ArcadeProgress | null }>({
    challenge: null,
    arcade: null,
  })
  return {
    subscribe: session.subscribe,
    challenges,
    encounters,
    get active() {
      const current = get(session)
      return Boolean(current.challenge || current.arcade)
    },
    opponentInput(input: FightInput): FightInput {
      return get(session).challenge ? EMPTY_INPUT : input
    },
    observe(state: FightState | null) {
      const current = get(session)
      if (!state || (!current.challenge && !current.arcade)) return
      const challenge = current.challenge ? observeChallenge(current.challenge, state) : null
      const arcade = current.arcade ? observeArcade(current.arcade, state) : null
      if (challenge !== current.challenge || arcade !== current.arcade)
        session.set({ challenge, arcade })
    },
    challenge(id: ChallengeId): FightState {
      if (!challenges.some((entry) => entry.id === id)) throw Error('reading-limit')
      const state = createChallengeFight(id)
      session.set({ challenge: initialChallengeProgress(id, state), arcade: null })
      return state
    },
    arcade(fighter: FighterId): FightState {
      if (!encounters.length || !admitsFighters(reading.fighters, [fighter]))
        throw Error('reading-limit')
      const arcade = initialArcade(fighter, undefined, reading)
      session.set({ challenge: null, arcade })
      return arcadeFight(arcade)
    },
    next(state: FightState): FightState {
      const current = get(session).arcade
      if (!current) return state
      const arcade = nextArcade(current, state)
      if (arcade === current) return state
      session.set({ challenge: null, arcade })
      return arcadeFight(arcade)
    },
    retry(): FightState | null {
      const current = get(session).arcade
      if (!current || current.complete) return null
      const arcade = { ...current, failed: false }
      session.set({ challenge: null, arcade })
      return arcadeFight(arcade)
    },
    exit() {
      session.set({ challenge: null, arcade: null })
    },
  }
}
export type ClashPractice = ReturnType<typeof createClashPractice>
