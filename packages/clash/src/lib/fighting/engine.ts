import { performAttack, performAuraAttack } from './fightCommands'
import { beginPreparedAsphyxia } from './gumResuscitationScenario'
import { finishPhysicalFrame } from './physicalFrameClocks'
import { retainSoundContacts } from './audio/impactHistory'
import { nativeRecoveryCounter } from './recoveryCounterAction'
import { historicalSequenceFinished } from './heavensDeathMatch/library'
import { deathMatchAftermath } from './heavensDeathMatch/aftermath'
import { stepDeathMatchFight } from './heavensDeathMatch/fightBridge'
import { movesetFor } from './movesets'
import { nativeNenCombo } from './nativeNenCombo'
import { reservingAura } from './combatIntentPolicy'
import { priorityBusyAi } from './priorityArsenalAi'
import { retrospectiveAiAction, hisokaInterceptionAi } from './retrospectiveAi'
import { perceivedOpponentGap, opponentCanAttemptCall } from './opponentAwareness'
import { nativeArsenalAiAction } from './arsenalAiAction'
import { performOpponentArsenalMove } from './arsenalAiNen'
import { simulateClashFrame } from './fightFrameSimulation'
import { performTrainingAction } from './trainingAction'
import { parallelFutureAiAction } from './parallelFutureAi'
import { advanceEasterEggs } from './easterEggs'
import { performArenaAction, nearestArenaObject } from './arenaActions'
import { readArenaInputs } from './arenaSimulation'
import { poseFighter } from './fightActorPose'
import { maryAiAction } from './bloodyMaryAi'
import { reconcileBattleCantabile } from './battleCantabileFrame'
import { canAct } from './fightActorState'
import { padailleEscapeAi } from './padailleEscape'
import { luiniArsenalAi } from './luiniArsenal'
import { planOpponentNen } from './opponentNenPlan'
import { projectileDefenceHolds } from './projectileDefence'
import { cyclotronAiAction } from './phinksAction'
import { fightSimulationFrame } from './fightSimulationFrame'
import { reconcileMelodySound, stopMelodyMusic } from './melodyChannel'
import { MELODY_MUSIC_RANGE, soundDistance } from './melodyRules'
import { fightStyleSpecialReady } from './fightStyleSpecial'
import { fightAcceptsCommands, fightResolutionPending } from './fightOutcome'
import type { FutureControls } from './parallelFutureTypes'
import { moonlightAiBareHands } from './moonlightAction'
import { moonlightAiResponse, moonlightAiWaiting } from './moonlightContract'
import { callHanzoBody } from './hanzoBodyCall'
import { kurapikaAiActivation } from './kurapikaActions'
import { wakeHanzoBody } from './hanzoProjection'
import { FIGHT_FPS, FIXED_STEP } from './fightClock'
import { chooseStyleAttack, fightingStyle } from './fightStyles'
import { fighterDefinition } from './roster'
import { canUseRangedAttack } from './projectiles'
import { TOWER_WIN_SCORE } from './combatImpact'
import { chooseMovesetAttack } from './movesetAi'
import { createFightState, nextFightRound } from './fightState'
import { applyRivalryRules } from './rivalryRules'
import { capturePositions } from './fightInterpolation'
import { stepActors } from './duelStep/actors'
import { resolveContextInput } from './contextInput'
import { flushDirectMoves } from './directFightBuffer'
import { withCombatPressure } from './combatPressure'
import { resolveContacts, settleBodies } from './duelStep/contacts'
import { closeFrame, openFrame } from './duelStep/frame'
import { resolveKameoFrameContacts, stepKameoFrame } from './kameos/frame'
import type { ArcadeFighter, FightInput, FightState, FighterPose } from './types'

export { TOWER_WIN_SCORE }
export { nextFightRound as nextRound }
export { releaseTsk17, canReleaseTsk17 } from './tsk17'

export function createFight(...args: Parameters<typeof createFightState>): FightState {
  return applyRivalryRules(createFightState(...args))
}

export function beginFight(state: FightState): FightState {
  return state.phase === 'ready' ? beginPreparedAsphyxia({ ...state, phase: 'fighting' }) : state
}

export interface FightTickOptions {
  dt: number
  opponentInput?: FightInput
  ai?: boolean
  /** Observes completed real simulation frames; never speculative future branches. */
  onFrame?: (before: FightState, after: FightState) => void
}

export function tickFight(
  state: FightState,
  input: FightInput,
  options: number | FightTickOptions,
): FightState {
  const settings = typeof options === 'number' ? { dt: options } : options
  const { dt, opponentInput } = settings
  if (state.phase !== 'fighting' || historicalSequenceFinished(state.deathMatch)) return state
  const remainingFrames = Math.min(state.remainingFrames, Math.ceil(state.time * FIGHT_FPS))
  let next = {
    ...state,
    remainingFrames,
    frameAccumulator: state.frameAccumulator + Math.min(dt, 0.1),
  }
  while (
    next.frameAccumulator >= FIXED_STEP &&
    next.phase === 'fighting' &&
    !historicalSequenceFinished(next.deathMatch)
  ) {
    const beforeFrame = next
    const accumulator = next.frameAccumulator - FIXED_STEP
    next = advanceFightFrame(
      next,
      { player: input, opponent: opponentInput, ai: settings.ai ?? false },
      accumulator,
    )
    if (next.phase === 'finished') {
      next = reconcileBattleCantabile(reconcileMelodySound(next))
      next = { ...next, player: wakeHanzoBody(next.player), opponent: wakeHanzoBody(next.opponent) }
    }
    next = retainSoundContacts(beforeFrame, next)
    settings.onFrame?.(beforeFrame, next)
  }
  return advanceEasterEggs(next, false)
}

function advanceFightFrame(
  state: FightState,
  controls: FutureControls,
  accumulator: number,
): FightState {
  const aftermath = deathMatchAftermath(state)
  if (aftermath) return { ...aftermath, frameAccumulator: accumulator }
  // A detached vision pauses simulation; its owner must still be able to open their eyes.
  const prepared = readArenaInputs(state, controls, (current, side) =>
    performArenaAction(current, side, performAuraAttack),
  )
  const next = fightSimulationFrame(prepared, controls, {
    simulate: simulateFightFrame,
    auraAttack: performAuraAttack,
  })
  return stepDeathMatchFight(
    { ...next, frameAccumulator: accumulator, previousPositions: capturePositions(state) },
    performAttack,
    controls,
  )
}

function simulateFightFrame(state: FightState, controls: FutureControls): FightState {
  return finishPhysicalFrame(
    simulateClashFrame(state, controls, {
      step: stepFight,
      decide: opponentAttack,
      attack: (state, action, input) =>
        performTrainingAction({ state, side: 'opponent', action, input }),
    }),
  )
}

/** One frame: shared clocks, per-body step, then contacts between the pair (duelStep/). */
function stepFight(state: FightState, input: FightInput, opponentInput?: FightInput): FightState {
  state = withCombatPressure(flushDirectMoves(state, performTrainingAction))
  const inputs = {
    player: resolveContextInput(state, 'player', input),
    opponent: opponentInput ? resolveContextInput(state, 'opponent', opponentInput) : undefined,
  }
  const opened = openFrame(state, inputs, performAuraAttack)
  if (opened.pending) return opened.state
  const start = opened.state
  const moved = stepActors(start, inputs)
  const settled = settleBodies({ start, moved, inputs }, performAuraAttack)
  if (settled.pending) return settled.state
  const contacts = resolveContacts(start, stepKameoFrame(settled.state, inputs))
  if (contacts.pending) return contacts.state
  const supported = resolveKameoFrameContacts(contacts.state)
  return fightResolutionPending(supported) ? supported : closeFrame(start, supported)
}

export const opponentAttack = (state: FightState): FightState => {
  // The historical hall has its own frame-by-frame plans for Chrollo and CPU Hisoka.
  // Letting the generic duel AI run too makes it spend frames on Ken and blocks the
  // canonical feints, retreats and surprise strikes executed after the duel frame.
  if (state.deathMatch) return state
  return (
    hisokaInterceptionAi(state) ??
    (projectileDefenceHolds(state)
      ? state
      : (priorityBusyAi(state, performAuraAttack) ??
        maryAiAction(state, performAuraAttack) ??
        intentionalOpponentAttack(state)))
  )
}

function intentionalOpponentAttack(state: FightState): FightState {
  const counter = nativeRecoveryCounter(state, performAuraAttack)
  if (counter) return counter
  // Bare strikes cost no aura, so a bare-hands pact keeps the AI fighting even while it recovers.
  const bareHands = fightAcceptsCommands(state) && moonlightAiBareHands(state, aiBareStrike)
  if (bareHands) return bareHands
  return reservingAura(state.opponent) ? planOpponentNen(state) : contextualOpponentAttack(state)
}

function aiBareStrike(state: FightState, kind: 'light' | 'heavy'): FightState {
  return performAttack(state, 'opponent', kind)
}

function contextualOpponentAttack(state: FightState): FightState {
  if (!fightAcceptsCommands(state)) return state
  if (state.opponent.melodyPerformance && fightAcceptsCommands(state))
    return soundDistance(state.opponent, state.player) > MELODY_MUSIC_RANGE
      ? stopMelodyMusic(state, 'opponent')
      : state
  state = moonlightAiResponse(state)
  if (moonlightAiWaiting(state)) return state
  const future = parallelFutureAiAction(state)
  if (future) return future
  const cyclotron = cyclotronAiAction(state)
  if (cyclotron) return cyclotron
  const emperor = kurapikaAiActivation(state)
  if (emperor) return emperor
  if (opponentCanAttemptCall(state)) return callHanzoBody(state, 'opponent')
  return ordinaryOpponentAttack(state)
}

function ordinaryOpponentAttack(state: FightState): FightState {
  return (
    luiniArsenalAi(state, performAuraAttack) ??
    padailleEscapeAi(state, performAuraAttack) ??
    unboundOpponentAttack(state)
  )
}

function unboundOpponentAttack(state: FightState): FightState {
  const planned = planOpponentNen(state)
  if (!canAct(planned.opponent)) return planned
  return nativeNenCombo(planned, performAuraAttack) ?? availableOpponentAttack(planned)
}

function availableOpponentAttack(planned: FightState): FightState {
  const retrospective = retrospectiveAiAction(planned, performAuraAttack)
  if (retrospective) return retrospective
  const native = nativeArsenalAiAction(planned, performAuraAttack)
  if (native) return native
  const terrain = opponentTerrainAction(planned)
  if (terrain) return terrain
  const [rolled, chance] = randomValue(planned)
  const gap = perceivedOpponentGap(rolled)
  if (!Number.isFinite(gap)) return rolled
  const definition = fighterDefinition(rolled.opponent.id)
  const style = fightingStyle(rolled.opponent.id)
  const movesetAttack = chooseMovesetAttack(rolled, chance, gap)
  if (movesetAttack) {
    return performOpponentArsenalMove(
      { state: rolled, move: movesetAttack, roll: chance },
      performAuraAttack,
    )
  }
  if (movesetFor(rolled.opponent.id)) return rolled
  const attack = chooseStyleAttack(rolled.opponent.id, {
    canSpecial: fightStyleSpecialReady(rolled.opponent, gap, definition.specialRange),
    canRanged: canUseRangedAttack(rolled.opponent) && gap > style.preferredRange[1],
    inRange: gap <= definition.reach + 2,
    roll: chance,
  })
  return attack
    ? performAuraAttack({
        state: rolled,
        side: 'opponent',
        kind: attack,
        variant: chance < 0.25 ? 'low' : 'standing',
        auraCharged: false,
      })
    : rolled
}

function opponentTerrainAction(state: FightState): FightState | null {
  if (!state.arena || !nearestArenaObject(state, 'opponent', 14) || state.frame % 90 !== 0)
    return null
  const next = performArenaAction(state, 'opponent', performAuraAttack)
  return next === state ? null : next
}

function randomValue(state: FightState): [FightState, number] {
  const rng = (Math.imul(state.rng, 1664525) + 1013904223) >>> 0
  return [{ ...state, rng }, rng / 0x100000000]
}

export function displayPose(fighter: ArcadeFighter): FighterPose {
  return poseFighter(fighter).pose
}

export { performAttack, performMove, performAuraAttack, performThrow } from './fightCommands'
