import { canSee } from '../vision'
import { activeDisguise } from '../hatsu'
import { recognizesDisguise } from '../hatsuSpatial'
import type { InfiltrationWorld } from '../loop'
import type { InfiltrationState, Witness } from '../state'
import type { SuspicionReason } from './state'

export const REPORT_THRESHOLD = 72

export function disguiseFoolsWitness(state: InfiltrationState, witness: Witness): boolean {
  if (!activeDisguise(state)) return false
  const identity = state.hatsu.disguiseIdentity
  const knowsModel =
    identity === 'service' || identity === 'maintenance'
      ? witness.id === 'steward'
      : identity === 'security' && witness.id === 'guard'
  return !recognizesDisguise({
    knowsModel,
    behaviouralMismatch: state.player.spaceId === state.objectiveSpaceId || state.player.speed > 3,
    usesGyo: witness.usesEn,
    active: true,
  })
}

function activeClearance(state: InfiltrationState, witness: Witness) {
  const clearance = state.social?.clearance
  if (
    clearance?.witnessId === witness.id &&
    clearance.spaceId === state.player.spaceId &&
    clearance.until > state.clock
  )
    return clearance
  return undefined
}

function coveredCause(state: InfiltrationState, witness: Witness): SuspicionReason | undefined {
  const clearance = activeClearance(state, witness)
  if (witness.usesEn && state.player.nen !== 'zetsu' && !clearance?.aura) return 'aura'
  if (
    witness.social &&
    state.player.spaceId &&
    !state.cover.allowedSpaces.includes(state.player.spaceId) &&
    !clearance?.trespass
  )
    return 'trespass'
  return undefined
}

function unobserved(witness: Witness, dt: number): Witness {
  const certainty = Math.max(0, witness.belief.certainty - 3 * dt)
  const identity = certainty === 0 ? 'unknown' : witness.belief.identity
  return { ...witness, belief: { ...witness.belief, certainty, identity } }
}

function occupied(state: InfiltrationState, witness: Witness) {
  const distracted = state.diversion?.spaceId === witness.spaceId && state.diversion.left > 0
  return (
    distracted ||
    state.challenge?.witnessId === witness.id ||
    state.social?.restrained?.witnessId === witness.id
  )
}

function visible(state: InfiltrationState, witness: Witness, world: InfiltrationWorld) {
  return canSee(witness, state.player, {
    walls: world.arena.walls,
    environment: world.environment?.get(state.player.spaceId ?? ''),
  })
}

function observationBelief(
  witness: Witness,
  state: InfiltrationState,
  observation: {
    reason?: SuspicionReason
    dt: number
  },
): Witness['belief'] {
  const { reason, dt } = observation
  const identity = reason ? 'intruder' : 'maintenance'
  const rate = reason ? 24 : 7
  const prior = witness.belief.identity === identity ? witness.belief.certainty : 0
  const certainty = Math.min(100, prior + rate * dt)
  return {
    identity,
    certainty,
    lastSpaceId: state.player.spaceId,
    reported: witness.belief.reported || (!!reason && certainty >= REPORT_THRESHOLD),
  }
}

function observe(state: InfiltrationState, witness: Witness, world: InfiltrationWorld) {
  if (state.social?.observations?.[witness.id]?.at === state.clock) return { witness }
  if (occupied(state, witness) || !visible(state, witness, world))
    return { witness: unobserved(witness, world.dt) }
  const reason = disguiseFoolsWitness(state, witness) ? undefined : coveredCause(state, witness)
  if (!reason && witness.belief.identity === 'intruder')
    return { witness: unobserved(witness, world.dt) }
  return {
    reason,
    witness: { ...witness, belief: observationBelief(witness, state, { reason, dt: world.dt }) },
  }
}

export function observeWitnesses(
  state: InfiltrationState,
  world: InfiltrationWorld,
): InfiltrationState {
  const observations = { ...state.social?.observations }
  const journal = [...state.journal]
  const witnesses = state.witnesses.map((previous) => {
    const { witness, reason } = observe(state, previous, world)
    if (!reason) return witness
    const last = observations[witness.id]
    if (previous.belief.identity !== 'intruder' || last?.reason !== reason) {
      journal.push({
        id: `suspicion:${witness.id}:${state.clock.toFixed(3)}`,
        at: state.clock,
        type: 'WITNESS_SUSPICION',
        actor: witness.id,
        payload: reason,
        spaceId: witness.spaceId,
      })
    }
    observations[witness.id] = { at: state.clock, reason }
    return witness
  })
  return { ...state, witnesses, journal, social: { ...state.social, observations } }
}
