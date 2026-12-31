import { moveAdmitted } from './moveAdmission'
import { judgmentActionBreach } from './judgmentAction'
import { attackIntent } from './fightAttackIntent'
import { nenActionAllowed } from './nenActionRules'
import { illumiBodyFree } from './illumiState'
import { maryHeld } from './bloodyMary'
import { canMove, auraAttackBodyFree } from './fightActorState'
import { performPreparedAction } from './preparationActions'
import { preparationCheck } from './preparationRequirements'
import { resolveCrossGameCommand } from './crossGameAction'
import { padailleBoundAction } from './padailleEscape'
import { crossGameBusy } from './crossGame'
import { performMelodyAction } from './melodyAction'
import { thetaFirearmOptions } from './thetaFirearm'
import { fightAcceptsCommands, fightResolutionPending } from './fightOutcome'
import { futureAcceptsMove } from './parallelFutureAbility'
import { performFuturePerceptionAction } from './futurePerception'
import { characterMoveOverride, routedFightMove } from './fightMoveSelection'
import { performDirectionalChain } from './directionalChainCommand'
import { pursuitAttackAllowed } from './airPursuitCommand'
import { resolveMoonlightAction } from './moonlightAction'
import { characterAuraAction } from './characterAuraAction'
import { commitAuraAttack, type AuraAttackOptions } from './auraAttackAction'
import { attackVariant } from './duelMoves'
import { canUseMovesetMove, moveForAction } from './movesets'
import {
  EMPTY_INPUT,
  type AttackKind,
  type FightInput,
  type FightSide,
  type FightState,
  type MoveAction,
} from './types'
import { revealBookSlot } from './chrolloDeck'
import {
  blocksMove,
  performBookShortcut,
  performOnShortcut,
  type PerformMoveOptions,
} from './fightMoveShortcuts'

export function performAttack(state: FightState, side: FightSide, kind: AttackKind): FightState {
  if (kind !== 'ranged') return performMove({ state, side, action: kind })
  return performAuraAttack({ state, side, kind, auraCharged: false })
}

export function performMove(options: PerformMoveOptions): FightState {
  if (fightResolutionPending(options.state)) return options.state
  const perception = performFuturePerceptionAction(options.state, options.side, (state) =>
    performMove({ ...options, state }),
  )
  if (perception) return perception
  if (blocksMove(options.state[options.side])) return options.state
  const book = performBookShortcut(options)
  if (book) return book
  const oath = performOnShortcut(options)
  if (oath) return oath
  const executed = resolveCrossGameCommand(options.state, executeFightMove(options), options.side)
  if (executed === options.state) return executed
  return revealUsedChrolloSlot(executed, options.side, options.action)
}

function revealUsedChrolloSlot(state: FightState, side: FightSide, action: MoveAction): FightState {
  const book = state[side].chrolloBook
  if (!book || (action !== 'special' && action !== 'finisher')) return state
  const slot =
    action === 'finisher'
      ? (book.bookmarkSlot ?? null)
      : book.open
        ? (book.openSlot ?? null)
        : (book.bookmarkSlot ?? null)
  const revealed = revealBookSlot(book, slot)
  return revealed === book ? state : { ...state, [side]: { ...state[side], chrolloBook: revealed } }
}

function executeFightMove(options: PerformMoveOptions): FightState {
  const { state, side, action, input = EMPTY_INPUT } = options
  const selected = moveForAction(state[side], action, input)
  if (!moveAdmitted({ state, side, input, slot: selected?.slot })) return state
  const chain = performDirectionalChain({ state, side, action, input }, performAuraAttack)
  if (chain) return chain
  const override = characterMoveOverride(
    { state, side, action, input },
    selected,
    performAuraAttack,
  )
  if (override) return override
  const move = routedFightMove(state[side], selected)
  if (!move) {
    if (action === 'throw') return performLegacyThrow(state, side, input)
    if (action === 'finisher') return state
    return performAuraAttack({
      state,
      side,
      kind: action,
      auraCharged: input.aura,
    })
  }
  if (!canUseMovesetMove(state, side, move)) return state
  return performAuraAttack({
    state,
    side,
    kind: move.kind,
    variant: move.variant,
    moveId: move.id,
    auraCharged: input.aura,
  })
}

export function performAuraAttack(options: AuraAttackOptions): FightState {
  if (options.state.gumResuscitation) return options.state
  const perception = performFuturePerceptionAction(options.state, options.side, (state) =>
    performAuraAttack({ ...options, state }),
  )
  if (perception) return perception
  if (!pursuitAttackAllowed(options)) return options.state
  if (options.state[options.side].easterEgg) return options.state
  if (!illumiBodyFree(options.state[options.side])) return options.state
  if (maryHeld(options.state[options.side])) return options.state
  const breach = judgmentActionBreach(options)
  if (breach) return breach
  options = thetaFirearmOptions(options)
  return resolveMoonlightAction(
    options.state,
    resolveCrossGameCommand(options.state, executeAuraAttack(options), options.side),
    options.side,
  )
}

function executeAuraAttack(options: AuraAttackOptions): FightState {
  return padailleBoundAction(options, performAuraAttack) ?? executeUnboundAuraAttack(options)
}

function executeUnboundAuraAttack(options: AuraAttackOptions): FightState {
  if (!auraAttackBodyFree(options.state[options.side])) return options.state
  options = thetaFirearmOptions(options)
  const { side, kind } = options
  if (!fightAcceptsCommands(options.state)) return options.state
  if (!nenActionAllowed(options)) return options.state
  const original = options.state[side]
  if (crossGameBusy(original)) return options.state
  const prepared = performPreparedAction(options)
  if (prepared) return prepared
  if (kind === 'special' && !preparationCheck(options.state, side, options.moveId).ready)
    return options.state
  const music = performMelodyAction(options, performAuraAttack)
  if (music) return music
  const character = characterAuraAction(options, performAuraAttack)
  if (character) return character
  const variant = attackVariant({
    fighter: original,
    kind,
    variant: options.variant,
  })
  return commitAuraAttack({ ...options, variant }, attackIntent(original, kind, options.moveId))
}

export function performThrow(
  state: FightState,
  side: FightSide,
  input: FightInput = EMPTY_INPUT,
): FightState {
  const perception = performFuturePerceptionAction(state, side, (current) =>
    performThrow(current, side, input),
  )
  if (perception) return perception
  if (state[side].easterEgg) return state
  if (state[side].cyclotronWindup) return state
  if (!futureAcceptsMove(state, side) || state[side].parallelEyesClosed) return state
  if (state.catsName) return state
  const move = moveForAction(state[side], 'throw', input)
  if (move) return performMove({ state, side, action: 'throw', input })
  return performLegacyThrow(state, side, input)
}

function performLegacyThrow(state: FightState, side: FightSide, input: FightInput): FightState {
  const fighter = state[side]
  if (fighter.y > 0) return state
  if (!canMove(fighter)) return state
  return performAuraAttack({
    state,
    side,
    kind: 'heavy',
    variant: 'throw',
    auraCharged: input.aura,
  })
}
