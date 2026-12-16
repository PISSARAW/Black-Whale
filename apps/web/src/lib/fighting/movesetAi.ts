import { declinedOffer } from './missionDecisions'
import { encounterChoices } from './encounterDecisions'
import { probeFollowUp } from './opponentFootwork'
import { behaviorPlan } from './opponentBehavior'
import { aiJudgmentSpeechAllowed } from './judgmentCommunication'
import { habitAttackSlots } from './opponentHabits'
import { counterplayAttackSlots } from './styleCounterAttack'
import { arsenalAttackSlots } from './arsenalAi'
import { canUseMovesetMove, moveForSlot, movesetFor } from './movesets'
import type { FighterMove } from './movesetTypes'
import type { FightState, MoveSlot } from './types'

function plannedSlots(state: FightState, roll: number, gap: number) {
  const personal = encounterChoices(state, gap)
  if (!personal) return null
  const counter = counterplayAttackSlots(state, gap) ?? habitAttackSlots(state) ?? []
  const plan = behaviorPlan(state, roll) ?? { prefer: [] }
  const probe = probeFollowUp(state, gap)
  if (!counter.length && (plan.wait || probe?.length === 0)) return null
  const slots = [
    ...counter,
    ...personal,
    ...(probe ?? []),
    ...plan.prefer,
    ...arsenalAttackSlots({ state, roll, gap }),
  ]
  return {
    slots: respectRefusal(state, slots),
    conserve: plan.conserve,
  }
}

function respectRefusal(state: FightState, slots: MoveSlot[]) {
  // A generic behavior or follow-up can also propose the contract.
  return declinedOffer(state) ? slots.filter((slot) => slot !== 'neutralSpecial') : slots
}

/** Plans propose commands; the same admission rules as human input decide what can run. */
export function chooseMovesetAttack(
  state: FightState,
  roll: number,
  gap: number,
): FighterMove | null {
  const fighter = state.opponent
  if (!movesetFor(fighter.id) || !Number.isFinite(gap)) return null
  const options = plannedSlots(state, roll, gap)
  if (!options) return null
  return (
    options.slots
      .map((slot) => moveForSlot(fighter.id, slot))
      .find(
        (move) =>
          move &&
          (!options.conserve || move.auraCost === 0) &&
          aiMoveInRange(move, gap) &&
          aiJudgmentSpeechAllowed(state, 'opponent', move.id) &&
          canUseMovesetMove(state, 'opponent', move),
      ) ?? null
  )
}

export function aiMoveInRange(move: FighterMove, gap: number): boolean {
  if (move.tuning.damage === 0 || move.tuning.reach === 0) return true
  // These attacks release travelling matter or aura, rather than a melee hitbox.
  if (move.kind === 'special' && /^(franklin|theta|kalluto|leorio):/.test(move.id)) return true
  return gap <= move.tuning.reach + Math.max(0, move.tuning.lunge) + 2
}
