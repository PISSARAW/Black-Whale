import { advanceDolphinLoanClocks } from './dolphinLoanFrame'
import { mapPhysicalBodies } from './physicalBodyMap'
import {
  EMPEROR_BLACKOUT_FRAMES,
  EMPEROR_BLACKOUT_THRESHOLD,
  kurapikaNenActive,
  zetsuFighter,
} from './kurapika'
import type { ArcadeFighter, FightState } from './types'

/** Every simulated frame, including hitstop and unconsciousness; never a render-frame clock. */
export function advanceEmperorClock(state: FightState): FightState {
  return advanceDolphinLoanClocks(mapPhysicalBodies(state, advanceEmperor))
}

function advanceEmperor(fighter: ArcadeFighter): ArcadeFighter {
  const chain = fighter.kurapika
  if (!chain) return fighter
  if (fighter.health <= 0)
    return { ...fighter, kurapika: { ...chain, emperorTime: false, continuousFrames: 0 } }
  const blackoutFrames = Math.max(0, chain.blackoutFrames - 1)
  const running = emperorRunning(fighter)
  const continuousFrames = running && chain.blackoutFrames === 0 ? chain.continuousFrames + 1 : 0
  const blackout = continuousFrames >= EMPEROR_BLACKOUT_THRESHOLD
  const body = blackout || blackoutFrames > 0 ? unconsciousBody(fighter) : fighter
  return {
    ...body,
    kurapika: {
      ...chain,
      emperorTime: running,
      lifespanFrames: chain.lifespanFrames + Number(running),
      continuousFrames: blackout ? 0 : continuousFrames,
      blackoutFrames: blackout ? EMPEROR_BLACKOUT_FRAMES : blackoutFrames,
    },
  }
}

function emperorRunning(fighter: ArcadeFighter): boolean {
  const chain = fighter.kurapika!
  return (
    chain.emperorTime &&
    (kurapikaNenActive(fighter) ||
      Boolean(chain.held?.loaded || chain.dolphinLoans?.length) ||
      chain.blackoutFrames > 0)
  )
}

function unconsciousBody(fighter: ArcadeFighter): ArcadeFighter {
  return {
    ...zetsuFighter(fighter),
    attack: null,
    bufferedAttack: null,
    blocking: false,
    motion: undefined,
  }
}
