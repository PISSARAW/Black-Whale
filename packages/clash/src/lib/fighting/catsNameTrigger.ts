import { wakeHanzoBody } from './hanzoProjection'
import type { FightDeathCause } from './fightDeaths'
import type { ArcadeFighter, FightSide, FightState } from './types'

export const CATS_NAME_FRAMES = 120

/** Post-mortem Nen works without live aura or a mandatory Zetsu condition (ch. 373). */
function ordinaryTen(victim: FightState['player']): boolean {
  const { nen } = victim
  return (
    nen.mode === 'ten' &&
    !nen.ken &&
    !nen.ko &&
    !nen.on &&
    !nen.in &&
    !victim.auraExhausted &&
    victim.aura > 0
  )
}

export function beginCatsName(
  state: FightState,
  {
    victimSide,
    killerSide,
    cause = state.deaths?.find(
      (death) => death.victimSide === victimSide && death.killerSide === killerSide,
    )?.cause,
  }: { victimSide: FightSide; killerSide: FightSide; cause?: FightDeathCause },
): FightState {
  if (state.catsName || state[victimSide].health > 0) return state
  if (victimSide === killerSide || state[killerSide].health <= 0) return state
  const victim = state[victimSide]
  return {
    ...state,
    catsName: { victimSide, killerSide, frame: 0 },
    catsNameConsumed: undefined,
    catsNameFatality: cause
      ? {
          victimSide,
          killerSide,
          cause,
          zetsu: victim.nen.mode === 'zetsu',
          ...(ordinaryTen(victim) ? { ten: true } : {}),
        }
      : undefined,
    deaths: undefined,
    hitstop: 0,
    player: freezeBody(state.player),
    opponent: freezeBody(state.opponent),
    projectiles: [],
    bungeeGum: null,
    gumNetwork: undefined,
    lsdf: undefined,
  }
}

function freezeBody(fighter: ArcadeFighter): ArcadeFighter {
  const body = wakeHanzoBody(fighter)
  return {
    ...body,
    attack: null,
    bufferedAttack: null,
    blocking: false,
    guardFrames: 0,
    hitStun: CATS_NAME_FRAMES,
    blockStun: 0,
    velocityY: 0,
    motion: undefined,
    pose: body.health <= 0 ? 'ko' : 'hit',
  }
}
