import { FIXED_STEP } from '@black-whale/clash/fightClock'
import { beginFight, createFight, performMove, tickFight } from '@black-whale/clash/engine'
import { setTrainingDummy, setTrainingResources } from '@black-whale/clash/trainingSession'
import { trainingCanAct } from '@black-whale/clash/trainingMeasurement'
import { combatRouteAction, combatRouteInput } from '@black-whale/clash/combatRouteFight'
import { otherSide } from '@black-whale/clash/frameData'
import {
  EMPTY_INPUT,
  type FighterId,
  type FightSide,
  type FightState,
  type MoveSlot,
} from '@black-whale/clash/types'

export interface ExchangeProbeOptions {
  fighter: FighterId
  defender: FighterId
  side?: FightSide
  position?: 'center' | 'left' | 'right'
  slot?: MoveSlot
  frames?: number
  stopAtGuard?: boolean
}

/** Real commands and ticks. Infinite HP lengthens observation; aura remains finite. */
function initialProbe(options: ExchangeProbeOptions, side: FightSide) {
  const target = otherSide(side)
  const mirrored = options.position === 'left'
  const facing = mirrored ? -1 : 1
  const x = options.position === 'center' ? 50 : mirrored ? 7 : 93
  let state = beginFight(
    createFight(
      side === 'player' ? options.fighter : options.defender,
      side === 'opponent' ? options.fighter : options.defender,
      {
        mode: 'training',
        formatId: 'knockout',
        environment: { stageId: 'heavens-arena', arenaInteractions: false },
      },
    ),
  )
  state = setTrainingDummy(state, { behavior: 'manual' })
  for (const body of ['player', 'opponent'] as const)
    state = setTrainingResources(state, body, { infiniteHealth: true, infiniteAura: false })
  state = {
    ...state,
    [side]: { ...state[side], x: x - facing * 6, facing },
    [target]: { ...state[target], x, facing: -facing },
  }
  return state
}

interface ProbeContacts {
  hits: number
  maxCombo: number
  guardAt: number | null
}

function observeProbe(
  sample: ProbeContacts,
  options: {
    state: FightState
    side: FightSide
    previous?: number
  },
) {
  const impact = options.state.impact
  if (!impact || impact.sequence === options.previous || impact.attacker !== options.side) return
  if (impact.blocked || impact.parried) sample.guardAt ??= options.state.frame
  else if (!impact.invulnerable && !impact.avoided) sample.hits++
  sample.maxCombo = Math.max(sample.maxCombo, impact.comboHits ?? 0)
}

function lowGuard(slot: MoveSlot, height: number) {
  return slot.startsWith('low') || height > 0
}

export function probeGroundedExchange(options: ExchangeProbeOptions) {
  const side = options.side ?? 'player'
  const target = otherSide(side)
  const slot = options.slot ?? 'standingLight'
  let state = initialProbe(options, side)
  const sample: ProbeContacts = { hits: 0, maxCombo: 0, guardAt: null }
  let actionableFrames = 0
  for (let frame = 0; frame < (options.frames ?? 360); frame++) {
    state = performMove({
      state,
      side,
      action: combatRouteAction(slot),
      input: combatRouteInput(slot, state[side].facing),
    })
    const previous = state.impact?.sequence
    const guard = {
      ...EMPTY_INPUT,
      guard: sample.hits >= 3,
      down: lowGuard(slot, state[target].y),
    }
    state = tickExchange(state, target, guard)
    observeProbe(sample, { state, side, previous })
    if (sample.hits && actionable(state, target)) actionableFrames++
    if (options.stopAtGuard && sample.guardAt !== null) break
  }
  return { ...sample, actionableFrames, frame: state.frame }
}

function actionable(state: FightState, side: FightSide): boolean {
  return state.hitstop === 0 && trainingCanAct(state[side])
}

function tickExchange(state: FightState, target: FightSide, guard: typeof EMPTY_INPUT) {
  return tickFight(state, target === 'player' ? guard : EMPTY_INPUT, {
    dt: FIXED_STEP,
    opponentInput: target === 'opponent' ? guard : EMPTY_INPUT,
    ai: false,
  })
}
