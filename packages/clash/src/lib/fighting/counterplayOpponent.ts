import { tacticalFootwork } from './opponentFootwork'
import { hiddenByTerrain } from './terrainSight'
import { bashoWritingNavigation } from './bashoNavigation'
import { paperKitNavigation } from './kallutoMaterialNavigation'
import { deviceNavigation } from './deviceNavigation'
import { approximateTarget } from './opponentAwareness'
import { rememberOpponentHabits, habitGuardInput } from './opponentHabits'
import { aiBackSwayInput } from './movementTechAi'
import { readCounterplay, type CounterplayCue } from './fightCounterplay'
import { styleReactionFrames } from './styleMobility'
import { zetsuStealthDelay } from './advancedMovementTech'
import { steerFighter } from './fighterMovement'
import { canMove, playerCanJump, canGuard } from './fightActorState'
import { moveOpponent } from './opponentMovement'
import { moveHisokaOpponent } from './hisokaFootwork'
import { melodyInput } from './melodyChannel'
import { projectileDefenceResponse } from './projectileDefence'
import { EMPTY_INPUT, type ArcadeFighter, type FightInput, type FightState } from './types'

export interface CounterplayRead {
  key: string
  frames: number
  coveringEars: boolean
}
declare module './types' {
  interface ArcadeFighter {
    counterplayRead?: CounterplayRead
  }
}

/** Ordinary movement and guard; this cannot activate, copy, clear or grant a Hatsu. */
export function moveCounterplayOpponent(options: {
  state: FightState
  fighter: ArcadeFighter
  target: ArcadeFighter
}): ArcadeFighter {
  const { state, target } = options
  let fighter = options.fighter
  if (fighter.counterplayRead?.coveringEars) fighter = melodyInput(fighter, EMPTY_INPUT)
  const view = { ...state, opponent: fighter, player: target }
  fighter = rememberOpponentHabits(view, fighter)
  const cue = readCounterplay(view, 'opponent')
  const projectileResponse = respondToProjectiles(view, fighter, cue)
  if (projectileResponse) return projectileResponse
  if (fighter.projectileDefence) fighter = { ...fighter, projectileDefence: undefined }
  if (!cue) return respondToHabits({ ...view, opponent: fighter })
  return respondToCue(view, fighter, cue)
}

function respondToProjectiles(
  state: FightState,
  fighter: ArcadeFighter,
  cue: CounterplayCue | null,
): ArcadeFighter | null {
  if (cue && cue.kind !== 'projectile') return null
  const response = projectileDefenceResponse(state, fighter, cue)
  if (!response) return null
  return response.input
    ? applyResponse(response.fighter, response.input)
    : moveRememberedOpponent(state, response.fighter)
}

function respondToCue(view: FightState, fighter: ArcadeFighter, cue: CounterplayCue) {
  const target = view.player
  const frames = observedFrames(fighter, cue)
  fighter = { ...fighter, counterplayRead: { key: cue.key, frames, coveringEars: false } }
  if (
    frames <= styleReactionFrames(fighter) + zetsuStealthDelay(fighter, target) ||
    !canRespond(fighter, cue)
  )
    return moveRememberedOpponent(view, fighter)
  // Hisoka's observed retreat-and-return is a body decision, not an automatic
  // dodge. Give it the first opportunity once the same readable cue has met the
  // ordinary reaction delay; interruption, walls and vulnerability still apply.
  const hisoka = moveHisokaOpponent(fighter, target)
  if (hisoka) return hisoka
  const input = responseInput(fighter, cue)
  return applyResponse(
    {
      ...fighter,
      counterplayRead: { key: cue.key, frames, coveringEars: Boolean(input.coverEars) },
    },
    input,
  )
}

function respondToHabits(state: FightState): ArcadeFighter {
  const fighter = { ...state.opponent, counterplayRead: undefined }
  if (hiddenByTerrain(state, 'opponent')) return moveRememberedOpponent(state, fighter)
  const input =
    habitGuardInput(state, fighter) ??
    aiBackSwayInput(fighter, state.player) ??
    tacticalFootwork({ ...state, opponent: fighter })
  return input && canMove(fighter)
    ? applyResponse(fighter, input)
    : (deviceNavigation(state, fighter) ??
        bashoWritingNavigation(state, fighter) ??
        paperKitNavigation(state, fighter) ??
        moveRememberedOpponent(state, fighter))
}

function moveRememberedOpponent(state: FightState, fighter: ArcadeFighter): ArcadeFighter {
  const target = approximateTarget(state, fighter)
  return target ? moveOpponent(fighter, target) : applyResponse(fighter, EMPTY_INPUT)
}

function applyResponse(fighter: ArcadeFighter, input: FightInput): ArcadeFighter {
  const prepared = melodyInput(fighter, input)
  const blocking = input.guard && canGuard(prepared)
  const next = {
    ...prepared,
    blocking,
    crouching: input.down && prepared.y === 0,
    guardFrames: blocking ? (fighter.blocking ? fighter.guardFrames + 1 : 1) : 0,
  }
  return steerFighter(next, { input, mobile: canMove(next), jumpable: playerCanJump(next, input) })
}

function observedFrames(fighter: ArcadeFighter, cue: CounterplayCue): number {
  return fighter.counterplayRead?.key === cue.key ? fighter.counterplayRead.frames + 1 : 1
}

function canRespond(fighter: ArcadeFighter, cue: CounterplayCue): boolean {
  if (fighter.hanzoProjection || fighter.needlePuppet || fighter.attack) return false
  return cue.kind === 'music' || canMove(fighter)
}

function responseInput(fighter: ArcadeFighter, cue: CounterplayCue): FightInput {
  const toward = cue.position.x >= fighter.x ? 1 : -1
  if (cue.kind === 'heat') return heatResponse(fighter, cue)
  if (cue.kind === 'music') return { ...EMPTY_INPUT, coverEars: true }
  return directionInput(toward)
}

function directionInput(direction: number): FightInput {
  return { ...EMPTY_INPUT, left: direction < 0, right: direction > 0 }
}

function escapeDirection(fighter: ArcadeFighter, toward: number): number {
  if (fighter.x <= 9) return 1
  if (fighter.x >= 91) return -1
  return -toward
}

function heatResponse(fighter: ArcadeFighter, cue: CounterplayCue): FightInput {
  if (Math.abs(fighter.x - cue.position.x) > (cue.radius ?? 0) + 6) return { ...EMPTY_INPUT }
  const toward = cue.position.x >= fighter.x ? 1 : -1
  return directionInput(escapeDirection(fighter, toward))
}
