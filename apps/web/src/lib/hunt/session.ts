import type { ContractObjective, HuntContractV3 } from './contracts/types'
import { contractProgress } from './contracts/progress'
import type { HuntState } from './state'
import type { HuntTerrainId } from './arena'
import { record } from './telemetry'
import { updateHunt, type HuntWorld } from './loop'
import { TUBEPPA_EXIT } from './hunter/royalTactics'

/** A stable but different seed for each attempt; the replay stores this exact value. */
export function seedForAttempt(base: number, completedAttempts: number): number {
  return (base ^ Math.imul(completedAttempts + 1, 0x9e3779b1)) >>> 0
}

export function contractIsComplete(
  contract: HuntContractV3,
  terrain: HuntTerrainId,
  state: HuntState,
): boolean {
  return readObjectives(contract, terrain, state).complete
}

export function readObjectives(
  contract: HuntContractV3,
  location: HuntTerrainId | { id: HuntTerrainId; stage: number },
  state: HuntState,
) {
  return contractProgress(contract, {
    terrain: typeof location === 'string' ? location : location.id,
    stage: typeof location === 'string' ? undefined : location.stage,
    spaceId: objectiveRoom(contract, state),
    clock: state.clock,
    outcome: state.outcome,
    hunterAura: state.duel?.hunter.pool.available ?? state.hunter.pool.available,
    log: state.log,
    misdirections: state.misdirections?.length ?? 0,
    acquired: state.objectivesAcquired,
    observations: state.observations,
  })
}

function objectiveRoom(contract: HuntContractV3, state: HuntState): string | null {
  const awaitingExfil =
    contract.royalPatrol &&
    state.targetSpaceId === TUBEPPA_EXIT &&
    state.player.spaceId === TUBEPPA_EXIT &&
    state.outcome !== 'reached'
  return awaitingExfil ? null : state.player.spaceId
}

interface ContractTick {
  contract: HuntContractV3
  stage: number
  world: HuntWorld
}

export function advanceContract(state: HuntState, { contract, stage, world }: ContractTick) {
  const ticked = updateHunt(state, {
    ...world,
    contactWarningSeconds: contract.contactWarningSeconds,
    royalPatrol: contract.royalPatrol,
  })
  const next = observeRooms(ticked, { contract, stage, dt: world.dt })
  const terrain = contract.terrainSequence[stage]
  const progress = readObjectives(contract, { id: terrain, stage }, next)
  const objectivesAcquired = progress.objectives.flatMap((objective, index) =>
    objective.complete ? [index] : [],
  )
  const tracked =
    objectivesAcquired.length === (next.objectivesAcquired?.length ?? 0)
      ? next
      : { ...next, objectivesAcquired }
  return settleContractTick(tracked, { contract, stage, progress })
}

function settleContractTick(
  tracked: HuntState,
  {
    contract,
    stage,
    progress,
  }: Omit<ContractTick, 'world'> & { progress: ReturnType<typeof readObjectives> },
) {
  if (tracked.outcome === 'caught') return tracked
  const finalStage = stage === contract.terrainSequence.length - 1
  if (finalStage && progress.complete && canCompleteStage(tracked, contract, stage))
    return completeContract(tracked)
  if (tracked.clock + 1e-8 >= contract.durationSeconds)
    return { ...tracked, outcome: 'timeUp' as const }
  if (tracked.outcome === 'eliminated') return resumeAfterDuel(tracked)
  if (
    tracked.outcome === 'reached' &&
    (finalStage || pendingReachObjective(progress, contract, stage))
  )
    return { ...tracked, outcome: 'playing' as const }
  return tracked
}

function resumeAfterDuel(state: HuntState): HuntState {
  return {
    ...state,
    duel: null,
    outcome: 'playing',
    hunter: { ...state.hunter, neutralized: true },
  }
}

function canCompleteStage(state: HuntState, contract: HuntContractV3, stage: number): boolean {
  const requiresExit =
    contract.royalPatrol ||
    contract.objectives.some(
      (objective) =>
        objective.kind === 'reach' &&
        objective.holdSeconds !== undefined &&
        inStage(objective, contract, stage),
    )
  return !requiresExit || (!!state.targetSpaceId && state.player.spaceId === state.targetSpaceId)
}

function pendingReachObjective(
  progress: ReturnType<typeof readObjectives>,
  contract: HuntContractV3,
  stage: number,
): boolean {
  return progress.objectives.some(
    ({ objective, complete }) =>
      !complete && objective.kind === 'reach' && inStage(objective, contract, stage),
  )
}

function inStage(
  objective: Extract<ContractObjective, { kind: 'reach' }>,
  contract: HuntContractV3,
  stage: number,
): boolean {
  return (objective.stage ?? contract.terrainSequence.indexOf(objective.terrain)) === stage
}

function observeRooms(
  state: HuntState,
  { contract, stage, dt }: { contract: HuntContractV3; stage: number; dt: number },
) {
  let changed = false
  const observations = contract.objectives.map((objective, index) => {
    const previous = state.observations?.[index] ?? 0
    if (
      objective.kind !== 'reach' ||
      objective.holdSeconds === undefined ||
      !inStage(objective, contract, stage) ||
      previous + 1e-8 >= objective.holdSeconds
    )
      return previous
    const current = canObserve(state, objective.spaceId)
      ? Math.min(objective.holdSeconds, previous + dt)
      : previous
    changed ||= current !== previous
    return current
  })
  return changed ? { ...state, observations } : state
}

function canObserve(state: HuntState, room: string | undefined): boolean {
  return (
    (state.outcome === 'playing' ||
      state.outcome === 'reached' ||
      (state.outcome === 'timeUp' && !state.duel)) &&
    state.player.atRest &&
    state.player.nen === 'zetsu' &&
    state.player.spaceId === room
  )
}

export function markedRoom(
  contract: HuntContractV3,
  stage: number,
  state: HuntState,
): string | null {
  const index = contract.objectives.findIndex(
    (objective, index) =>
      objective.kind === 'reach' &&
      (contract.royalPatrol || objective.holdSeconds !== undefined) &&
      inStage(objective, contract, stage) &&
      !state.objectivesAcquired?.includes(index),
  )
  const objective = contract.objectives[index]
  return objective?.kind === 'reach'
    ? (objective.spaceId ?? state.targetSpaceId)
    : state.targetSpaceId
}

/** Ends a compound objective cleanly even when its survival clock matures in a duel. */
export function completeContract(state: HuntState): HuntState {
  if (!state.duel) return { ...state, outcome: 'reached' }
  return {
    ...state,
    outcome: 'reached',
    duel: null,
    ledger: { ...state.ledger, pool: state.duel.player.pool },
    hunter: { ...state.hunter, pool: state.duel.hunter.pool, held: state.duel.hunter.held },
    log: record(state.log, state.clock, {
      actor: 'player',
      kind: 'duelClosed',
      where: state.duel.spaceId,
    }),
  }
}

/** Non-reach contracts are won by their objective evaluator, not by a marked room. */
export function targetForStage(
  contract: HuntContractV3,
  stage: number,
  fallback: string,
): string | null {
  const terrain = contract.terrainSequence[stage]
  const rooms = contract.objectives.flatMap((objective) =>
    objective.kind === 'reach' &&
    objective.terrain === terrain &&
    objective.spaceId &&
    objective.holdSeconds === undefined &&
    (objective.stage ?? contract.terrainSequence.indexOf(terrain)) === stage
      ? [objective.spaceId]
      : [],
  )
  if (contract.royalPatrol && rooms.length) return rooms.at(-1)!
  if (rooms.length === 1) return rooms[0]
  return stage < contract.terrainSequence.length - 1 ? fallback : null
}
