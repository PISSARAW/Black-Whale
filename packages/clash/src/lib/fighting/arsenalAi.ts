import { prioritiseCommitmentPunish } from './nenCommitment'
import { feitanArsenalSlots } from './feitanAi'
import { FIRST_ARSENAL_AI } from './arsenalAiFirst'
import { SECOND_ARSENAL_AI } from './arsenalAiSecond'
import { martialSlots, type ArsenalAiContext, type ArsenalAiPlan } from './arsenalAiTypes'
import type { FighterId, MoveSlot } from './types'
import { prioritiseNenSlots } from './nenDoctrineActions'
import { physicalAttackSlots } from './physicalCombatAi'

/** Each playable fighter has a plan. No new power, equipment or consent is granted here. */
export const ARSENAL_AI: Partial<Record<FighterId, ArsenalAiPlan>> = {
  ...FIRST_ARSENAL_AI,
  ...SECOND_ARSENAL_AI,
}

export function arsenalAttackSlots(context: ArsenalAiContext): readonly MoveSlot[] {
  const physical = physicalAttackSlots(context)
  if (context.state.opponent.y > 0) return physical ?? martialSlots(context)
  const feitan = feitanArsenalSlots(context)
  if (feitan) return prioritiseCommitmentPunish(context, feitan)

  return prioritiseCommitmentPunish(
    context,
    prioritiseNenSlots(context, [
      ...new Set([...currentSlots(context), ...(physical ?? []), ...martialSlots(context)]),
    ]),
  )
}

const RECHECK_AT_CONTACT: ReadonlySet<FighterId> = new Set([
  'franklin',
  'saiyu',
  'shizuku',
  'gel',
  'leorio',
  'hisoka',
  'chrollo',
  'benjamin',
  'biscuit',
  'bonolenov',
  'kalluto',
  'hanzo',
  'kurapika',
  'luini',
  'melody',
  'halkenburg',
])
// A mark, a passage or the range can change between two tactical updates.
// Keep the reserve decision, but recheck the selected application before acting.
function currentSlots(context: ArsenalAiContext): readonly MoveSlot[] {
  const f = context.state.opponent
  const plan = ARSENAL_AI[f.id]
  if (f.nenTactics?.goal === 'recover') return f.nenTactics.slots
  if (plan && RECHECK_AT_CONTACT.has(f.id)) return plan(context)
  return f.nenTactics?.slots ?? plan?.(context) ?? []
}
