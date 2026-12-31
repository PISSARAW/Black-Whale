import { CATS_NAME_FRAMES } from './catsNameTrigger'
import { guestProjection, mergeGuestProjection } from './rosterGuests'
import { finishFight } from './combatVerdict'
import type { FightDeathCause } from './fightDeaths'
import type { ArcadeFighter, FightSide, FightState } from './types'

export const CAT_SUMMON_END = 24
export const CAT_CAPTURE_END = 48
export const CAT_ABSORB_END = 84
export type CatsNamePhase = 'summon' | 'capture' | 'absorb' | 'revive'
export interface CatsNameSequence {
  killerBody?: string
  victimBody?: string
  victimSide: FightSide
  killerSide: FightSide
  frame: number
}

export interface CatsNameFatality {
  victimSide: FightSide
  killerSide: FightSide
  cause: FightDeathCause
  zetsu: boolean
  ten?: true
}

export function catsNamePhase(frame: number): CatsNamePhase {
  if (frame < CAT_SUMMON_END) return 'summon'
  if (frame < CAT_CAPTURE_END) return 'capture'
  return frame < CAT_ABSORB_END ? 'absorb' : 'revive'
}

/** Only the deterministic simulation advances the cat. Combat hazards stay frozen;
 * the living Emperor Time clock is advanced by the caller. */
export function advanceCatsName(state: FightState): FightState {
  const cat = state.catsName
  const guest = state.rosterGuests?.find(
    (entry) => entry.id === cat?.killerBody || entry.id === cat?.victimBody,
  )
  if (!guest) return advanceCatsNameBody(state)
  const view = guestProjection(state, guest)
  return mergeGuestProjection(state, advanceCatsNameBody(view), guest)
}

function advanceCatsNameBody(state: FightState): FightState {
  const cat = state.catsName
  if (!cat) return state
  const frame = cat.frame + 1
  const killer = state[cat.killerSide]
  const next = {
    ...state,
    frame: state.frame + 1,
    hitstop: 0,
    catsName: { ...cat, frame },
    catsNameConsumed: frame >= CAT_ABSORB_END ? cat.killerSide : undefined,
    [cat.killerSide]:
      frame >= CAT_CAPTURE_END ? { ...killer, health: 0, pose: 'ko' as const } : killer,
  }
  return frame >= CATS_NAME_FRAMES ? finishCatsName(next) : next
}

function finishCatsName(state: FightState): FightState {
  const cat = state.catsName!
  const restored = {
    ...state,
    catsName: undefined,
    catsNameFatality:
      state.mode !== 'training' && !cat.killerBody && !cat.victimBody
        ? state.catsNameFatality
        : undefined,
    deaths: undefined,
    player: releaseBody(state.player),
    opponent: releaseBody(state.opponent),
    [cat.victimSide]: {
      ...releaseBody(state[cat.victimSide]),
      health: state[cat.victimSide].maxHealth,
      openWounds: 0,
      gumWoundSeals: undefined,
      pluggingWounds: false,
      judgmentChain: undefined,
    },
    [cat.killerSide]: { ...releaseBody(state[cat.killerSide]), health: 0, pose: 'ko' as const },
  }
  // The killer is consumed while Camilla is still dead: there is no living victim for a mirror loop.
  if (state.mode !== 'training') return finishFight(restored, cat.victimSide, 'knockout')
  return {
    ...restored,
    catsNameConsumed: undefined,
    [cat.killerSide]: {
      ...restored[cat.killerSide],
      health: state[cat.killerSide].maxHealth,
      pose: 'idle' as const,
    },
    impact: null,
  }
}

function releaseBody(fighter: ArcadeFighter): ArcadeFighter {
  return {
    ...fighter,
    hitStun: 0,
    blockStun: 0,
    knockdownFrames: 0,
    wakeupInvulnerableFrames: 0,
    reversalWindow: 0,
    pose: 'idle',
  }
}

export { CATS_NAME_FRAMES, beginCatsName } from './catsNameTrigger'
